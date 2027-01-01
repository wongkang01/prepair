// The notes bundle as the renderer sees it: the tree, kept fresh on notesChanged; note paths and
// links; and saves, which run one at a time per note and are flushed if the page unloads.
import { useSyncExternalStore } from "react";
import type { WriteNoteResult } from "../../shared/ipc";
import { type NoteEntry, type NoteTree, playerWords, splitFrontmatter } from "../../shared/notes";

let tree: NoteTree | null = null;
const listeners = new Set<() => void>();
let watching = false;

async function refresh(): Promise<void> {
  tree = await window.prepair.listNotes();
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!watching) {
    watching = true;
    window.prepair.on("notesChanged", ({ treeChanged }) => {
      if (treeChanged) void refresh();
    });
    void refresh();
  }
  return () => listeners.delete(listener);
}

/** The bundle tree, or null until it has loaded. Re-renders when anything on disk changes. */
export function useNotesTree(): NoteTree | null {
  return useSyncExternalStore(subscribe, () => tree);
}

/** The entry at a path, or null. "" is not an entry: it is the root. */
export function findEntry(entries: NoteEntry[], path: string): NoteEntry | null {
  for (const entry of entries) {
    if (entry.path === path) return entry;
    if (entry.kind === "folder" && path.startsWith(`${entry.path}/`)) {
      return findEntry(entry.children, path);
    }
  }
  return null;
}

/** The folder part of a path: "dsa/arrays" for "dsa/arrays/hash-tracking.md", "" at the root. */
export function dirOf(path: string): string {
  const i = path.lastIndexOf("/");
  return i < 0 ? "" : path.slice(0, i);
}

export function baseName(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1);
}

/** Joins a relative path onto a folder. Null when the result would leave the bundle. */
export function joinPath(dir: string, rel: string): string | null {
  const parts = dir ? dir.split("/") : [];
  for (const part of rel.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (parts.length === 0) return null;
      parts.pop();
    } else parts.push(part);
  }
  return parts.join("/");
}

/** Where a link points when it is a note link: a relative .md path, with an optional #L line. */
export interface NoteTarget {
  path: string;
  line: number | null;
}

/**
 * Reads an href as a link to a note, relative to the folder it appears in ("" for replies,
 * whose links start at the bundle root). Null for anything else: other schemes, absolute
 * paths, non-.md files, or a path that leaves the bundle.
 */
export function noteTarget(href: string, fromDir: string): NoteTarget | null {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("/") || href.startsWith("#")) {
    return null;
  }
  const [rawPath = "", hash = ""] = href.split("#", 2);
  let decoded: string;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return null;
  }
  if (!decoded.toLowerCase().endsWith(".md")) return null;
  const path = joinPath(fromDir, decoded);
  if (!path) return null;
  const line = /^L(\d+)/i.exec(hash);
  return { path, line: line?.[1] ? Number(line[1]) : null };
}

/** True when the tree has a note at the path. */
export function noteExists(path: string): boolean {
  return tree !== null && findEntry(tree.children, path)?.kind === "note";
}

/** A note's text to write, and what the disk held when the player edited it. */
interface PendingNote {
  content: string;
  expectedBase: string;
}

/** Content not yet on disk, by note path. Written synchronously if the page unloads. */
const unsaved = new Map<string, () => PendingNote>();
/** The last save or load of each note, so they run in order. */
const queues = new Map<string, Promise<unknown>>();

function enqueue<T>(path: string, task: () => Promise<T>): Promise<T> {
  const run = (queues.get(path) ?? Promise.resolve()).then(task, task);
  queues.set(
    path,
    run.catch(() => undefined),
  );
  return run;
}

/**
 * Records an edit that a debounced save will write, so an unload in between still writes it.
 * The content is read only then, as this runs on every key. Null: nothing is pending any more.
 */
export function markUnsaved(path: string, pending: (() => PendingNote) | null): void {
  if (pending) unsaved.set(path, pending);
  else unsaved.delete(path);
}

function replaceWords(entries: NoteEntry[], path: string, words: number): NoteEntry[] {
  let changed = false;
  const next = entries.map((entry) => {
    if (entry.kind === "note") {
      if (entry.path !== path || entry.words === words) return entry;
      changed = true;
      return { ...entry, words };
    }
    if (!path.startsWith(`${entry.path}/`)) return entry;
    const children = replaceWords(entry.children, path, words);
    if (children === entry.children) return entry;
    changed = true;
    return { ...entry, children };
  });
  return changed ? next : entries;
}

/** Writes a note after any earlier save of it. */
export function saveNote(
  path: string,
  content: string,
  expectedBase: string,
): Promise<WriteNoteResult> {
  const pending = () => ({ content, expectedBase });
  unsaved.set(path, pending);
  return enqueue(path, async () => {
    const result = await window.prepair.writeNote(path, content, expectedBase);
    if (unsaved.get(path) === pending) unsaved.delete(path);
    if (!result.conflictPath && tree) {
      const words = playerWords(splitFrontmatter(content).body);
      const children = replaceWords(tree.children, path, words);
      if (children !== tree.children) {
        tree = { ...tree, children };
        for (const listener of listeners) listener();
      }
    }
    return result;
  });
}

/** Reads a note once every save of it already sent has landed. */
export function loadNote(path: string): Promise<string | null> {
  return enqueue(path, () => window.prepair.readNote(path));
}

window.addEventListener("beforeunload", () => {
  for (const [path, pending] of unsaved) {
    const { content, expectedBase } = pending();
    window.prepair.saveNoteNow(path, content, expectedBase);
  }
  unsaved.clear();
});
