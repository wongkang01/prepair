// The player's notes bundle on disk: generated on start where files are missing, then owned by
// the player. Main is the only process that touches it. Every path from the renderer or the
// assistant is resolved against the root and rejected if it leaves it, symlinks included.
import { createHash, randomUUID } from "node:crypto";
import { type FSWatcher, watch } from "node:fs";
import {
  link,
  lstat,
  mkdir,
  readdir,
  readFile,
  realpath,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { basename, dirname, isAbsolute, join, posix, relative, resolve, sep } from "node:path";
import { app, BrowserWindow, ipcMain } from "electron";
import { z } from "zod";
import { CURRICULUM_MAP } from "../content/map";
import type { Subconcept } from "../content/schema";
import { hasContent, subconceptContent } from "../shared/content";
import {
  type IpcHandlers,
  type NotesChangedEvent,
  SAVE_NOTE_NOW,
  type WriteNoteResult,
} from "../shared/ipc";
import {
  kebabCase,
  type NoteEntry,
  type NoteTree,
  notePathFor,
  playerText,
  playerWords,
  splitFrontmatter,
} from "../shared/notes";

/** The bundle's folder: ~/Documents/prepair, or PREPAIR_NOTES_DIR when set (the tests set it). */
export function notesRoot(): string {
  return resolve(process.env.PREPAIR_NOTES_DIR || join(app.getPath("documents"), "prepair"));
}

export interface DiskNoteStat {
  path: string;
  mtimeNs: bigint;
  size: bigint;
}

export type BeforeLocalWriteHook = (
  relPath: string,
  content: string,
  expectedBase: string,
) => Promise<{ conflictPath: string } | null>;

export interface NotesBundle {
  /** Resolves once missing starter notes have been written on start. */
  readonly ready: Promise<void>;
  readonly root: string;
  readonly realRoot: string;
  list(): Promise<NoteTree>;
  /** Every note's path, for the assistant's list tool. */
  paths(): Promise<string[]>;
  read(path: string): Promise<string | null>;
  write(path: string, content: string, expectedBase?: string): Promise<WriteNoteResult>;
  create(folder: string, name: string): Promise<{ path: string }>;
  /** The subconcept note's body for the examiner, or "" when the player has written nothing. */
  matchNotes(subconceptId: string): Promise<string>;
  /** True when relPath still matches the file metadata of a recent write by this app. */
  isOwnWrite(relPath: string): Promise<boolean>;
  /** True when relPath was recently deleted by sync and is still absent on disk. */
  isOwnDelete(relPath: string): Promise<boolean>;
  /** True when relPath is one of the 136 generated curriculum or index files. */
  isGeneratedPath(relPath: string): boolean;
  /** The subconcept id for a curriculum note path, or null for custom/index files. */
  subconceptIdFor(relPath: string): string | null;
  /** True when relPath is a generated path whose content still matches its blank starter. */
  isUntouchedStarter(relPath: string, content: string): Promise<boolean>;
  /** Stat metadata for one note path, or null when missing. */
  statNote(relPath: string): Promise<{ mtimeNs: bigint; size: bigint; ino: bigint } | null>;
  /** Stat-only walk of every visible .md file in the bundle, normalized to POSIX paths. */
  walkFiles(): Promise<DiskNoteStat[]>;
  /** Returns an existing path in the same folder differing only by letter case, or null. */
  findCaseCollision(relPath: string): Promise<string | null>;
  /**
   * Writes a pulled or conflict-copy note atomically, suppresses watcher echoes (even for new
   * files), broadcasts a narrowed `notesChanged` event, and does not trigger `onLocalWrite`.
   */
  writeFromSync(relPath: string, content: string): Promise<{ mtimeNs: bigint; size: bigint }>;
  /** Removes a synced note on disk, suppresses watcher echoes, and broadcasts `notesChanged`. */
  deleteFromSync(relPath: string): Promise<void>;
  /** Resets a deleted curriculum note to its blank starter and broadcasts `notesChanged`. */
  restoreStarter(
    relPath: string,
  ): Promise<{ mtimeNs: bigint; size: bigint; content: string } | null>;
  /** Checks whether external changes altered structure or word counts compared to wordCache. */
  didTreeChange(externalPaths: readonly string[]): Promise<boolean>;
  /** Registers a hook invoked when `write` carries `expectedBase` (active-session conflict guard). */
  setBeforeLocalWrite(hook: BeforeLocalWriteHook | null): void;
  /** Called after local `write` or `create` writes a file (never for sync pulls). */
  onLocalWrite(listener: (relPath: string) => void): () => void;
}

function isInside(base: string, path: string): boolean {
  const rel = relative(base, path);
  return rel === "" || (rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel));
}

function errorCode(error: unknown): string | undefined {
  return error instanceof Error && "code" in error && typeof error.code === "string"
    ? error.code
    : undefined;
}

/** A local timestamp with its UTC offset, such as 2026-12-14T09:30:00+01:00. */
function timestamp(date = new Date()): string {
  const pad = (n: number) => String(Math.abs(n)).padStart(2, "0");
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}${sign}${pad(Math.trunc(offset / 60))}:${pad(offset % 60)}`;
}

/** A YAML scalar: plain where that is safe (timestamps included), else double-quoted. */
function scalar(value: string): string {
  const plain = /^[A-Za-z0-9][A-Za-z0-9 ,.()'?:+-]*$/.test(value) && !/:( |$)/.test(value);
  return plain ? value : JSON.stringify(value);
}

function frontmatter(fields: [string, string | number | string[]][]): string {
  const lines = fields.map(([key, value]) =>
    Array.isArray(value)
      ? `${key}: [${value.map(scalar).join(", ")}]`
      : `${key}: ${typeof value === "number" ? value : value === "" ? '""' : scalar(value)}`,
  );
  return `---\n${lines.join("\n")}\n---\n`;
}

/** A relative Markdown link from one note to another. */
function linkTo(from: string, to: string, title: string): string {
  return `[${title}](${posix.relative(posix.dirname(from), to)})`;
}

const TRACK_TITLES: Record<string, string> = { dsa: "DSA", "system-design": "System design" };

interface LayoutConcept {
  track: string;
  slug: string;
  name: string;
  subconcepts: { id: string; name: string; path: string }[];
}

/** The v1 subconcepts that have a content file, in curriculum order, each with its pattern's name. */
function seeded(): { id: string; name: string; pattern: string }[] {
  return Object.values(CURRICULUM_MAP).flatMap((tiers) =>
    tiers.flatMap(({ patterns }) =>
      patterns.flatMap((pattern) =>
        pattern.subconcepts
          .filter(({ id }) => hasContent(id))
          .map(({ id, name }) => ({ id, name, pattern: pattern.name })),
      ),
    ),
  );
}

/** A subconcept's track and concept folder, from its id. */
function folders(id: string): { track: string; slug: string } {
  const [track = "", slug = ""] = id.split(".");
  return { track, slug };
}

/** Curriculum folder layout derived purely from CURRICULUM_MAP (loads zero content files). */
function buildLayout(): {
  tracks: Map<string, LayoutConcept[]>;
  generatedSet: Set<string>;
  subconceptByPath: Map<string, { id: string; pattern: string; track: string; slug: string }>;
  titleByPath: Map<string, string>;
} {
  const tracks = new Map<string, LayoutConcept[]>();
  const generatedSet = new Set<string>(["index.md"]);
  const subconceptByPath = new Map<
    string,
    { id: string; pattern: string; track: string; slug: string }
  >();
  const titleByPath = new Map<string, string>();
  for (const { id, name, pattern } of seeded()) {
    const { track, slug } = folders(id);
    const path = notePathFor(id);
    generatedSet.add(`${track}/index.md`).add(`${track}/${slug}/index.md`).add(path);
    subconceptByPath.set(path, { id, pattern, track, slug });
    titleByPath.set(path, name);
    const concepts = tracks.get(track) ?? [];
    tracks.set(track, concepts);
    let concept = concepts.find((c) => c.slug === slug);
    if (!concept) {
      concept = { track, slug, name: pattern, subconcepts: [] };
      concepts.push(concept);
    }
    concept.subconcepts.push({ id, name, path });
  }
  return { tracks, generatedSet, subconceptByPath, titleByPath };
}

const LAYOUT = buildLayout();

/**
 * The path of every generated file, from the curriculum map alone, so a complete bundle is
 * recognised on start without loading any content.
 */
function generatedPaths(): string[] {
  return [...LAYOUT.generatedSet];
}

function indexHeader(title: string, tags: string[], now: string, extra: [string, string][] = []) {
  return frontmatter([
    ["type", "Index"],
    ["title", title],
    ["description", ""],
    ["tags", tags],
    ["timestamp", now],
    ...extra,
  ]);
}

function renderIndexStarter(relPath: string, now: string): string | null {
  if (relPath === "index.md") {
    return `${indexHeader("prepair", ["prepair"], now)}\n# prepair\n\n${[...LAYOUT.tracks.keys()]
      .map((t) => `- ${linkTo("index.md", `${t}/index.md`, TRACK_TITLES[t] ?? t)}`)
      .join("\n")}\n`;
  }
  for (const [track, concepts] of LAYOUT.tracks) {
    const trackTitle = TRACK_TITLES[track] ?? track;
    const trackIndex = `${track}/index.md`;
    if (relPath === trackIndex) {
      return `${indexHeader(trackTitle, ["prepair", track], now, [["track", track]])}\n# ${trackTitle}\n\nPart of ${linkTo(trackIndex, "index.md", "prepair")}.\n\n${concepts
        .map((c) => `- ${linkTo(trackIndex, `${track}/${c.slug}/index.md`, c.name)}`)
        .join("\n")}\n`;
    }
    for (const concept of concepts) {
      const conceptIndex = `${track}/${concept.slug}/index.md`;
      if (relPath === conceptIndex) {
        return `${indexHeader(concept.name, ["prepair", track, concept.slug], now, [["track", track]])}\n# ${concept.name}\n\nPart of ${linkTo(conceptIndex, trackIndex, trackTitle)}.\n\n${concept.subconcepts
          .map((s) => `- ${linkTo(conceptIndex, s.path, s.name)}`)
          .join("\n")}\n`;
      }
    }
  }
  return null;
}

function renderSubconceptStarter(
  s: Subconcept,
  track: string,
  slug: string,
  conceptName: string,
  now: string,
): string {
  const path = notePathFor(s.id);
  const conceptIndex = `${track}/${slug}/index.md`;
  const links = (ids: readonly string[]) =>
    ids.flatMap((id) => {
      const to = notePathFor(id);
      const title = LAYOUT.titleByPath.get(to);
      return title ? [linkTo(path, to, title)] : [];
    });
  const relationships = [
    ["Part of", [linkTo(path, conceptIndex, conceptName)]],
    ["Builds on", links(s.buildsOn)],
    ["Leads to", links(s.followedBy)],
  ] as const;
  const head = frontmatter([
    ["type", "Concept"],
    ["title", s.name],
    ["description", ""],
    ["tags", ["prepair", track, s.tier, slug]],
    ["timestamp", now],
    ["track", track],
    ["tier", s.tier],
    ["subtier", s.subtier],
    ["prepair_id", s.code],
  ]);
  return `${head}\n# ${s.name}\n\n\n## Relationships\n\n${relationships
    .filter(([, found]) => found.length > 0)
    .map(([label, found]) => `- ${label}: ${found.join(", ")}`)
    .join("\n")}\n`;
}

/** Renders the starter template for a single generated path, loading at most one content file. */
async function renderStarterFor(relPath: string, now: string): Promise<string | null> {
  if (!LAYOUT.generatedSet.has(relPath)) return null;
  const index = renderIndexStarter(relPath, now);
  if (index !== null) return index;
  const info = LAYOUT.subconceptByPath.get(relPath);
  if (!info) return null;
  const s = await subconceptContent(info.id);
  if (!s) return null;
  return renderSubconceptStarter(s, info.track, info.slug, info.pattern, now);
}

/** Strips the generated `timestamp:` frontmatter line and normalizes CRLF for starter comparison. */
function canonicalStarterText(text: string): string {
  const { frontmatter: fm, body } = splitFrontmatter(text);
  const cleanFm = fm.replace(/\r\n/g, "\n").replace(/^timestamp:[^\n]*\n?/m, "");
  return cleanFm + body.replace(/\r\n/g, "\n");
}

function sha256(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

/** Every generated file, by path. The body of a subconcept note is left for the player. */
async function generatedFiles(now: string): Promise<Map<string, string>> {
  const files = new Map<string, string>();
  const rootIndex = renderIndexStarter("index.md", now);
  if (rootIndex !== null) files.set("index.md", rootIndex);
  const subconceptEntries = [...LAYOUT.subconceptByPath.entries()];
  const contents = await Promise.all(
    subconceptEntries.map(([, info]) => subconceptContent(info.id)),
  );
  for (const [track, concepts] of LAYOUT.tracks) {
    const trackIndex = `${track}/index.md`;
    const renderedTrack = renderIndexStarter(trackIndex, now);
    if (renderedTrack !== null) files.set(trackIndex, renderedTrack);
    for (const concept of concepts) {
      const conceptIndex = `${track}/${concept.slug}/index.md`;
      const renderedConcept = renderIndexStarter(conceptIndex, now);
      if (renderedConcept !== null) files.set(conceptIndex, renderedConcept);
    }
  }
  subconceptEntries.forEach(([path, info], i) => {
    const s = contents[i];
    if (!s) return;
    files.set(path, renderSubconceptStarter(s, info.track, info.slug, info.pattern, now));
  });
  return files;
}

const NotePath = z
  .string()
  .min(1)
  .max(1024)
  .refine((p) => p.toLowerCase().endsWith(".md"), "only .md notes");
const FolderPath = z.string().max(1024);
const NoteName = z.string().min(1).max(200);
const NoteContent = z.string().max(5_000_000);

/**
 * Opens the bundle at root: creates the folder and begins writing any missing generated files in
 * the background (never touching one that exists). Every bundle operation waits for seeding to
 * finish so the sidebar and assistant always see a complete folder.
 */
export async function openNotesBundle(root: string): Promise<NotesBundle> {
  await mkdir(root, { recursive: true });
  const realRoot = await realpath(root);

  /** The absolute path of a bundle path. Throws when it would leave the bundle. */
  async function resolvePath(path: string): Promise<string> {
    if (path.includes("\0") || isAbsolute(path) || /^[A-Za-z]:/.test(path)) {
      throw new Error(`Not a path inside the notes folder: ${path}`);
    }
    const full = resolve(root, path);
    if (!isInside(root, full)) throw new Error(`Not a path inside the notes folder: ${path}`);
    // The nearest part that exists must resolve inside the real root, so no symlink leads out.
    let probe = full;
    for (;;) {
      try {
        if (!isInside(realRoot, await realpath(probe))) {
          throw new Error(`Not a path inside the notes folder: ${path}`);
        }
        return full;
      } catch (error) {
        if (errorCode(error) !== "ENOENT" || probe === root) throw error;
        probe = dirname(probe);
      }
    }
  }

  async function notePath(path: string): Promise<string> {
    return resolvePath(NotePath.parse(path));
  }

  /** True when something is at the path, a link included. */
  async function exists(full: string): Promise<boolean> {
    try {
      await lstat(full);
      return true;
    } catch (error) {
      if (errorCode(error) !== "ENOENT") throw error;
      return false;
    }
  }

  /** Writes a file only if nothing is at its path: a temp file linked into place. */
  async function writeNew(full: string, content: string): Promise<boolean> {
    if (await exists(full)) return false;
    await mkdir(dirname(full), { recursive: true });
    const temp = join(dirname(full), `.${basename(full)}.${randomUUID()}.tmp`);
    await writeFile(temp, content);
    try {
      await link(temp, full);
      return true;
    } catch (error) {
      if (errorCode(error) === "EEXIST") return false;
      throw error;
    } finally {
      await rm(temp, { force: true });
    }
  }

  const OWN_WRITE_TTL_MS = 5_000;
  const wordCache = new Map<string, { mtimeNs: bigint; size: bigint; words: number }>();
  const ownWrites = new Map<string, { ino: bigint; size: bigint; mtimeNs: bigint; at: number }>();
  const ownDeletes = new Map<string, number>();
  const starterHashCache = new Map<string, string>();
  const localWriteListeners = new Set<(relPath: string) => void>();
  let beforeLocalWrite: BeforeLocalWriteHook | null = null;

  function broadcastNotesChanged(event: NotesChangedEvent): void {
    for (const window of BrowserWindow.getAllWindows()) {
      window.webContents.send("notesChanged", event);
    }
  }

  // index.md first, then folders, then notes, each by name.
  const entryRank = (name: string, isFolder: boolean) =>
    name === "index.md" ? 0 : isFolder ? 1 : 2;

  async function walk(dir: string, rel: string, seen: Set<string>): Promise<NoteEntry[]> {
    const entries = await readdir(dir, { withFileTypes: true });
    const built = await Promise.all(
      entries.map(async (entry): Promise<NoteEntry | null> => {
        // Hidden files (.obsidian, temp files) and links are not part of the bundle.
        if (entry.name.startsWith(".") || entry.isSymbolicLink()) return null;
        const path = rel ? `${rel}/${entry.name}` : entry.name;
        const full = join(dir, entry.name);
        if (entry.isDirectory()) {
          const children = await walk(full, path, seen);
          // An index.md is the folder's own page, not one of its notes.
          const notes = children.reduce(
            (n, c) => n + (c.kind === "folder" ? c.notes : c.name === "index.md" ? 0 : 1),
            0,
          );
          return { kind: "folder", name: entry.name, path, notes, children };
        }
        if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
          try {
            const info = await stat(full, { bigint: true });
            seen.add(path);
            const cached = wordCache.get(path);
            let words: number;
            if (cached && cached.mtimeNs === info.mtimeNs && cached.size === info.size) {
              words = cached.words;
            } else {
              const text = await readFile(full, "utf8");
              words = playerWords(splitFrontmatter(text).body);
              wordCache.set(path, { mtimeNs: info.mtimeNs, size: info.size, words });
            }
            return { kind: "note", name: entry.name, path, words };
          } catch (error) {
            if (errorCode(error) === "ENOENT") return null;
            throw error;
          }
        }
        return null;
      }),
    );
    const out = built.filter((e): e is NoteEntry => e !== null);
    return out.sort(
      (a, b) =>
        entryRank(a.name, a.kind === "folder") - entryRank(b.name, b.kind === "folder") ||
        a.name.localeCompare(b.name),
    );
  }

  /** Collects every note path without reading or stating files. */
  async function walkPaths(dir: string, rel: string): Promise<string[]> {
    const entries = await readdir(dir, { withFileTypes: true });
    const visible = entries
      .filter(
        (e) =>
          !e.name.startsWith(".") &&
          !e.isSymbolicLink() &&
          (e.isDirectory() || (e.isFile() && e.name.toLowerCase().endsWith(".md"))),
      )
      .sort(
        (a, b) =>
          entryRank(a.name, a.isDirectory()) - entryRank(b.name, b.isDirectory()) ||
          a.name.localeCompare(b.name),
      );
    const nested = await Promise.all(
      visible.map((entry) => {
        const path = rel ? `${rel}/${entry.name}` : entry.name;
        return entry.isDirectory()
          ? walkPaths(join(dir, entry.name), path)
          : Promise.resolve([path]);
      }),
    );
    return nested.flat();
  }

  /** Collects (path, mtimeNs, size) for every visible .md file without reading file contents. */
  async function walkStats(dir: string, rel: string): Promise<DiskNoteStat[]> {
    const entries = await readdir(dir, { withFileTypes: true });
    const nested = await Promise.all(
      entries.map(async (entry): Promise<DiskNoteStat[]> => {
        if (entry.name.startsWith(".") || entry.isSymbolicLink()) return [];
        const path = rel ? `${rel}/${entry.name}` : entry.name;
        const full = join(dir, entry.name);
        if (entry.isDirectory()) return walkStats(full, path);
        if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
          try {
            const info = await stat(full, { bigint: true });
            return [{ path, mtimeNs: info.mtimeNs, size: info.size }];
          } catch (error) {
            if (errorCode(error) === "ENOENT") return [];
            throw error;
          }
        }
        return [];
      }),
    );
    return nested.flat();
  }

  /** Writes a file atomically via a hidden sibling temp file and returns its post-write stat. */
  async function writeAtomicNote(
    full: string,
    text: string,
  ): Promise<{ ino: bigint; size: bigint; mtimeNs: bigint } | null> {
    await mkdir(dirname(full), { recursive: true });
    const temp = join(dirname(full), `.${basename(full)}.${randomUUID()}.tmp`);
    try {
      await writeFile(temp, text);
      await rename(temp, full);
    } finally {
      await rm(temp, { force: true });
    }
    try {
      const info = await stat(full, { bigint: true });
      return { ino: info.ino, size: info.size, mtimeNs: info.mtimeNs };
    } catch {
      return null;
    }
  }

  /** Writes the generated files that are missing. A complete bundle costs one lstat per file. */
  async function seedMissing(): Promise<void> {
    const present = await Promise.all(
      generatedPaths().map(async (path) => exists(await resolvePath(path))),
    );
    if (present.every(Boolean)) return;
    const files = [...(await generatedFiles(timestamp())).entries()];
    const dirs = new Set(
      files.map(([path]) => posix.dirname(path)).filter((dir) => dir !== "." && dir !== ""),
    );
    await Promise.all(
      [...dirs].map(async (dir) => {
        await mkdir(await resolvePath(dir), { recursive: true });
      }),
    );
    await Promise.all(
      files.map(async ([path, content]) => {
        await writeNew(await resolvePath(path), content);
      }),
    );
  }

  const ready = seedMissing();
  // Prevent an unhandled rejection if seeding fails before any caller reads the bundle.
  ready.catch(() => {});

  const bundle: NotesBundle = {
    ready,
    root,
    realRoot,
    async list() {
      await ready;
      const seen = new Set<string>();
      const children = await walk(root, "", seen);
      for (const path of wordCache.keys()) {
        if (!seen.has(path)) wordCache.delete(path);
      }
      return { name: basename(root), children };
    },
    async paths() {
      await ready;
      return walkPaths(root, "");
    },
    async read(path) {
      await ready;
      const full = await notePath(path);
      try {
        return await readFile(full, "utf8");
      } catch (error) {
        if (errorCode(error) === "ENOENT") return null;
        throw error;
      }
    },
    async write(path, content, expectedBase) {
      await ready;
      const full = await notePath(path);
      const text = NoteContent.parse(content);
      const rel = relative(root, full).split(sep).join("/");
      if (expectedBase !== undefined && beforeLocalWrite) {
        const guarded = await beforeLocalWrite(rel, text, NoteContent.parse(expectedBase));
        if (guarded) return { conflictPath: guarded.conflictPath };
      }
      const existed = await exists(full);
      const info = await writeAtomicNote(full, text);
      ownDeletes.delete(rel);
      if (info) {
        wordCache.set(rel, {
          mtimeNs: info.mtimeNs,
          size: info.size,
          words: playerWords(splitFrontmatter(text).body),
        });
        // Only suppress watcher echoes for updates to existing files; new files still refresh the tree.
        if (existed) {
          ownWrites.set(rel, {
            ino: info.ino,
            size: info.size,
            mtimeNs: info.mtimeNs,
            at: Date.now(),
          });
        }
      } else {
        wordCache.delete(rel);
      }
      for (const listener of localWriteListeners) listener(rel);
      return { conflictPath: null };
    },
    async create(folder, name) {
      await ready;
      const title = NoteName.parse(name).trim();
      const stem = kebabCase(title);
      if (!stem) throw new Error("The note name needs a letter or a digit");
      const dir = FolderPath.parse(folder).replace(/^\/+|\/+$/g, "");
      const path = dir ? `${dir}/${stem}.md` : `${stem}.md`;
      const head = frontmatter([
        ["type", "Concept"],
        ["title", title],
        ["tags", ["prepair"]],
        ["timestamp", timestamp()],
      ]);
      const created = await writeNew(await notePath(path), `${head}\n# ${title}\n\n`);
      if (created) {
        ownDeletes.delete(path);
        for (const listener of localWriteListeners) listener(path);
      }
      return { path };
    },
    async matchNotes(subconceptId) {
      const text = await bundle.read(notePathFor(subconceptId));
      if (text === null) return "";
      const { body } = splitFrontmatter(text);
      return playerText(body) ? body.trim() : "";
    },
    async isOwnWrite(relPath) {
      const recorded = ownWrites.get(relPath);
      if (!recorded) return false;
      if (Date.now() - recorded.at > OWN_WRITE_TTL_MS) {
        ownWrites.delete(relPath);
        return false;
      }
      try {
        const full = await resolvePath(relPath);
        const info = await stat(full, { bigint: true });
        if (
          info.ino === recorded.ino &&
          info.size === recorded.size &&
          info.mtimeNs === recorded.mtimeNs
        ) {
          return true;
        }
      } catch {
        // File vanished or moved; treat as external change.
      }
      ownWrites.delete(relPath);
      return false;
    },
    async isOwnDelete(relPath) {
      const at = ownDeletes.get(relPath);
      if (at === undefined) return false;
      if (Date.now() - at > OWN_WRITE_TTL_MS) {
        ownDeletes.delete(relPath);
        return false;
      }
      try {
        const full = await resolvePath(relPath);
        if (!(await exists(full))) return true;
      } catch {
        // Invalid path or error; fall through.
      }
      ownDeletes.delete(relPath);
      return false;
    },
    isGeneratedPath(relPath) {
      return LAYOUT.generatedSet.has(relPath);
    },
    subconceptIdFor(relPath) {
      return LAYOUT.subconceptByPath.get(relPath)?.id ?? null;
    },
    async isUntouchedStarter(relPath, content) {
      if (!LAYOUT.generatedSet.has(relPath)) return false;
      let expected = starterHashCache.get(relPath);
      if (!expected) {
        const template = await renderStarterFor(relPath, "0");
        if (template === null) return false;
        expected = sha256(canonicalStarterText(template));
        starterHashCache.set(relPath, expected);
      }
      return sha256(canonicalStarterText(content)) === expected;
    },
    async statNote(relPath) {
      await ready;
      const full = await notePath(relPath);
      try {
        const info = await stat(full, { bigint: true });
        return { mtimeNs: info.mtimeNs, size: info.size, ino: info.ino };
      } catch (error) {
        if (errorCode(error) === "ENOENT") return null;
        throw error;
      }
    },
    async walkFiles() {
      await ready;
      return walkStats(root, "");
    },
    async findCaseCollision(relPath) {
      await ready;
      const full = await notePath(relPath);
      const dir = dirname(full);
      const targetName = basename(relPath);
      const targetLower = targetName.toLowerCase();
      try {
        const entries = await readdir(dir);
        const match = entries.find(
          (entry) => entry.toLowerCase() === targetLower && entry !== targetName,
        );
        if (!match) return null;
        const parent = posix.dirname(relPath);
        return parent === "." ? match : `${parent}/${match}`;
      } catch (error) {
        if (errorCode(error) === "ENOENT") return null;
        throw error;
      }
    },
    async writeFromSync(relPath, content) {
      await ready;
      const full = await notePath(relPath);
      const text = NoteContent.parse(content);
      const rel = relative(root, full).split(sep).join("/");
      const existed = await exists(full);
      const prevWords = wordCache.get(rel)?.words;
      const nextWords = playerWords(splitFrontmatter(text).body);
      const info = await writeAtomicNote(full, text);
      ownDeletes.delete(rel);
      if (info) {
        wordCache.set(rel, { mtimeNs: info.mtimeNs, size: info.size, words: nextWords });
        // Always suppress watcher echoes for sync writes (including new files) to prevent upload loops.
        ownWrites.set(rel, {
          ino: info.ino,
          size: info.size,
          mtimeNs: info.mtimeNs,
          at: Date.now(),
        });
      } else {
        wordCache.delete(rel);
      }
      const treeChanged = !existed || prevWords === undefined || prevWords !== nextWords;
      broadcastNotesChanged({ paths: [rel], treeChanged });
      return { mtimeNs: info?.mtimeNs ?? 0n, size: info?.size ?? 0n };
    },
    async deleteFromSync(relPath) {
      await ready;
      const full = await notePath(relPath);
      const rel = relative(root, full).split(sep).join("/");
      const existed = await exists(full);
      ownWrites.delete(rel);
      ownDeletes.set(rel, Date.now());
      wordCache.delete(rel);
      if (existed) {
        await rm(full, { force: true });
        broadcastNotesChanged({ paths: [rel], treeChanged: true });
      }
    },
    async restoreStarter(relPath) {
      await ready;
      const content = await renderStarterFor(relPath, timestamp());
      if (content === null) return null;
      const { mtimeNs, size } = await bundle.writeFromSync(relPath, content);
      return { mtimeNs, size, content };
    },
    async didTreeChange(externalPaths) {
      for (const rel of externalPaths) {
        try {
          const full = await resolvePath(rel);
          const info = await stat(full, { bigint: true });
          const cached = wordCache.get(rel);
          if (!cached) return true;
          if (cached.mtimeNs !== info.mtimeNs || cached.size !== info.size) {
            const text = await readFile(full, "utf8");
            const words = playerWords(splitFrontmatter(text).body);
            wordCache.set(rel, { mtimeNs: info.mtimeNs, size: info.size, words });
            if (words !== cached.words) return true;
          }
        } catch {
          // File disappeared or could not be read: tree structure changed.
          wordCache.delete(rel);
          return true;
        }
      }
      return false;
    },
    setBeforeLocalWrite(hook) {
      beforeLocalWrite = hook;
    },
    onLocalWrite(listener) {
      localWriteListeners.add(listener);
      return () => localWriteListeners.delete(listener);
    },
  };

  return bundle;
}

/**
 * Sends narrowed `notesChanged` events to every window at most once per quiet period of changes
 * on disk, and notifies `onExternalChange` for notes sync. Ignores hidden temp files and
 * suppresses echoes of the app's own writes and sync deletes.
 */
export function watchNotes(
  root: string,
  bundle?: Pick<NotesBundle, "isOwnWrite" | "isOwnDelete" | "didTreeChange">,
  onExternalChange?: (paths: string[] | null) => void,
): FSWatcher {
  let timer: NodeJS.Timeout | undefined;
  const changedMd = new Set<string>();
  const changedOther = new Set<string>();
  let sawUnknown = false;

  const flush = async () => {
    const mdPaths = [...changedMd];
    const otherPaths = [...changedOther];
    let unknown = sawUnknown;
    changedMd.clear();
    changedOther.clear();
    sawUnknown = false;

    // A non-.md event with no accompanying .md path may be a folder rename or delete.
    if (!unknown && mdPaths.length === 0 && otherPaths.length > 0) {
      for (const rel of otherPaths) {
        try {
          const info = await lstat(join(root, rel));
          if (info.isDirectory()) {
            unknown = true;
            break;
          }
        } catch {
          // Directory vanished or renamed away.
          unknown = true;
          break;
        }
      }
    }

    let externalMd: string[] = mdPaths;
    if (bundle && mdPaths.length > 0) {
      const checks = await Promise.all(
        mdPaths.map(async (p) => (await bundle.isOwnWrite(p)) || (await bundle.isOwnDelete(p))),
      );
      externalMd = mdPaths.filter((_, i) => !checks[i]);
    }
    if (!unknown && externalMd.length === 0) return;

    const eventPaths = unknown ? null : externalMd;
    const treeChanged = unknown || (bundle ? await bundle.didTreeChange(externalMd) : true);
    onExternalChange?.(eventPaths);
    const payload: NotesChangedEvent = { paths: eventPaths, treeChanged };
    for (const window of BrowserWindow.getAllWindows()) {
      window.webContents.send("notesChanged", payload);
    }
  };

  const watcher = watch(root, { recursive: true }, (_event, filename) => {
    if (!filename) {
      sawUnknown = true;
    } else {
      const rel = String(filename).split(sep).join("/");
      if (rel.split("/").some((part) => part.startsWith("."))) return;
      if (rel.toLowerCase().endsWith(".md")) changedMd.add(rel);
      else changedOther.add(rel);
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      void flush();
    }, 120);
  });
  watcher.on("close", () => clearTimeout(timer));
  watcher.on("error", (error) => console.error("Notes watcher failed:", error));
  return watcher;
}

export interface NotesWriteGuard {
  assertCanWrite(): void;
  assertCanWriteNote(): void;
}

/** The notes channels of the IPC contract. Arguments are checked here, not trusted. */
export function notesHandlers(
  bundle: NotesBundle,
  guard?: NotesWriteGuard,
): Pick<IpcHandlers, "listNotes" | "readNote" | "writeNote" | "createNote"> {
  const write = async (path: unknown, content: unknown, expectedBase: unknown) => {
    guard?.assertCanWriteNote();
    return bundle.write(
      NotePath.parse(path),
      NoteContent.parse(content),
      expectedBase === undefined ? undefined : NoteContent.parse(expectedBase),
    );
  };
  // A save sent while the page unloads: synchronous, so it lands before the window goes. It always
  // answers, as the page waits for it.
  ipcMain.on(SAVE_NOTE_NOW, (event, path: unknown, content: unknown, expectedBase: unknown) => {
    write(path, content, expectedBase).then(
      () => {
        event.returnValue = true;
      },
      (error: unknown) => {
        console.error("Saving a note on unload failed:", error);
        event.returnValue = false;
      },
    );
  });
  return {
    listNotes: () => bundle.list(),
    readNote: (path) => bundle.read(NotePath.parse(path)),
    writeNote: write,
    createNote: (folder, name) => {
      guard?.assertCanWrite();
      return bundle.create(FolderPath.parse(folder), NoteName.parse(name));
    },
  };
}
