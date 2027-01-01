// A note tab of the sidebar: the note's path as a breadcrumb, its properties, and its body, to
// read or to edit (NoteEditor.tsx, loaded with the first edit). A folder crumb turns the same tab into a folder view, which
// searches and browses the bundle and creates new notes. Conflict copies and notes too large to
// sync are marked in the tree and say so at the top of the note.
import {
  type FormEvent,
  Fragment,
  lazy,
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import {
  isConflictCopy,
  type NoteEntry,
  type NoteTree,
  originalOf,
  parseProperties,
  splitFrontmatter,
} from "../../../shared/notes";
import { kb, oversizedOf } from "../account";
import { useNotesSyncStatus } from "../data";
import {
  baseName,
  dirOf,
  loadNote,
  markUnsaved,
  type NoteTarget,
  saveNote,
  useNotesTree,
} from "../notes";
import { type NoteTab, showNoteIn, updateNoteTab } from "../sidebar";
import { Icon } from "./Icon";
import { Markdown } from "./Markdown";

const loadEditor = () => import("./NoteEditor");
const NoteEditor = lazy(() => loadEditor().then((m) => ({ default: m.NoteEditor })));

const SAVE_DELAY_MS = 500;

type FileState =
  | { status: "loading" }
  | { status: "missing" }
  | {
      status: "ready";
      frontmatter: string;
      /** The body last read from the disk. A new object each time, which the editor then shows. */
      loaded: { text: string };
      /** The body as it is on disk, as far as this tab knows. */
      saved: string;
      unsaved: boolean;
      error: string | null;
    };

function message(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/**
 * One note's file: loaded, re-read when it changes on disk unless it has unsaved edits, and
 * saved 500 ms after the last edit with its frontmatter untouched. Pending edits are saved
 * when the tab unmounts, and by notes.ts if the page unloads first. An edit is kept as a way to
 * read the text, so a key renders nothing (but the first after a save, which shows "Unsaved")
 * and copies nothing.
 */
function useNoteFile(path: string) {
  const [file, setFile] = useState<FileState>({ status: "loading" });
  /** The state last set, which is ahead of the one rendered until React renders it. */
  const latest = useRef(file);
  /** Reads the player's text while it is not saved. */
  const draft = useRef<(() => string) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** Saves sent and not finished. Until they are, the disk may hold another text than `saved`. */
  const saving = useRef(0);
  const liveRef = useRef(true);

  const update = useCallback((next: FileState) => {
    latest.current = next;
    setFile(next);
  }, []);

  const load = useCallback(async () => {
    const text = await loadNote(path).catch(() => null);
    // Unsaved edits win over what is on the disk.
    if (!liveRef.current || draft.current) return;
    const current = latest.current;
    if (text === null) {
      update({ status: "missing" });
      return;
    }
    const { frontmatter, body } = splitFrontmatter(text);
    if (
      current.status === "ready" &&
      !current.unsaved &&
      current.frontmatter === frontmatter &&
      current.saved === body
    ) {
      // The echo of this tab's own save: nothing changed.
      return;
    }
    // At once, so no key can land between this and the editor showing the new text.
    flushSync(() =>
      update({
        status: "ready",
        frontmatter,
        loaded: { text: body },
        saved: body,
        unsaved: false,
        error: null,
      }),
    );
  }, [path, update]);

  useEffect(() => {
    liveRef.current = true;
    void load();
    const off = window.prepair.on("notesChanged", ({ paths }) => {
      if (paths !== null && !paths.includes(path)) return;
      if (!draft.current) void load();
    });
    return () => {
      liveRef.current = false;
      off();
    };
  }, [path, load]);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    const current = latest.current;
    const read = draft.current;
    if (current.status !== "ready" || !read) return;
    const body = read();
    if (body === current.saved && saving.current === 0) {
      // Edited and then undone.
      draft.current = null;
      markUnsaved(path, null);
      update({ ...current, unsaved: false, error: null });
      return;
    }
    const expectedBase = current.frontmatter + current.saved;
    saving.current += 1;
    saveNote(path, current.frontmatter + body, expectedBase).then(
      (result) => {
        saving.current -= 1;
        const now = latest.current;
        if (now.status !== "ready") return;
        // Edits made during the save are still unsaved, and have their own save coming.
        const settled = draft.current === read;
        if (settled) draft.current = null;
        if (!result.conflictPath) {
          update({ ...now, saved: body, unsaved: !settled, error: null });
        } else if (settled) {
          // A newer remote revision won the canonical path; reload it (draft is in conflictPath).
          void load();
        }
      },
      (e: unknown) => {
        saving.current -= 1;
        const now = latest.current;
        if (now.status === "ready") update({ ...now, error: message(e) });
      },
    );
  }, [path, load, update]);

  // Leaving the tab saves what is pending.
  useEffect(() => flush, [flush]);

  const edit = useCallback(
    (read: () => string) => {
      const current = latest.current;
      if (current.status !== "ready") return;
      draft.current = read;
      markUnsaved(path, () => {
        const now = latest.current;
        const saved = now.status === "ready" ? now.saved : current.saved;
        return {
          content: current.frontmatter + read(),
          expectedBase: current.frontmatter + saved,
        };
      });
      if (!current.unsaved) update({ ...current, unsaved: true });
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, SAVE_DELAY_MS);
    },
    [path, flush, update],
  );

  /** The body as the player has it, saved or not. */
  const text = useCallback(() => {
    const current = latest.current;
    return draft.current?.() ?? (current.status === "ready" ? current.saved : "");
  }, []);

  return { file, text, edit };
}

/** The lines a frontmatter block takes, so body line 1 is file line count + 1. */
function lineCount(frontmatter: string): number {
  return frontmatter ? frontmatter.split("\n").length - 1 : 0;
}

/** The path as crumbs from the bundle root: folders are buttons, the deepest is current. */
export function Crumbs({
  bundle,
  path,
  current,
  onFolder,
  onNote,
}: {
  bundle: string;
  /** The note shown, or the folder when no note sits below it. */
  path: string;
  /** How many segments of path are not dimmed: all but those below the folder in view. */
  current: number;
  onFolder(path: string): void;
  onNote?: (() => void) | undefined;
}) {
  const parts = path ? path.split("/") : [];
  const crumbs = [
    { label: bundle, target: "" },
    ...parts.map((label, i) => ({ label, target: parts.slice(0, i + 1).join("/") })),
  ];
  return (
    <nav className="crumbs" aria-label="Path">
      {crumbs.map((crumb, i) => {
        const state = i === current ? "current" : i > current ? "dim" : undefined;
        const isNote = crumb.label.toLowerCase().endsWith(".md") && i === crumbs.length - 1;
        const click = isNote ? onNote : () => onFolder(crumb.target);
        return (
          <span key={crumb.target} className="crumb">
            {i > 0 && <Icon name="right" className="sep" />}
            {click && state !== "current" ? (
              <button type="button" data-state={state} onClick={click}>
                {crumb.label}
              </button>
            ) : (
              <span data-state={state} aria-current={state === "current" ? "page" : undefined}>
                {crumb.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export function Properties({ frontmatter }: { frontmatter: string }) {
  const [open, setOpen] = useState(false);
  const props = parseProperties(frontmatter);
  if (props.length === 0) return null;
  const value = (key: string) => props.find((p) => p.key === key)?.value;
  const tags = value("tags")?.split(", ").filter(Boolean).length ?? 0;
  const summary = [value("type"), value("tier"), tags ? `${tags} tags` : ""]
    .filter(Boolean)
    .join(", ");
  return (
    <div className="props">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name={open ? "down" : "right"} />
        <b>Properties</b>
        {!open && <span className="muted">{summary}</span>}
      </button>
      {open && (
        <dl>
          {props.map((p) => (
            <div key={p.key}>
              <dt>{p.key}</dt>
              <dd>{p.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/** The note just created from the folder view, whose editor opens with the focus. */
let created: string | null = null;

/** The note itself: crumbs, saved state and mode in the header row, then the body. */
function NoteView({ pageKey, tab, path, bundle }: NoteViewProps & { path: string }) {
  const { file, text, edit } = useNoteFile(path);
  // The editor takes the focus when the player asked to edit, not when its tab is shown again.
  const [focus, setFocus] = useState<"start" | "end" | null>(created === path ? "end" : null);
  useEffect(() => {
    created = null;
  }, []);
  const body = useRef<HTMLDivElement>(null);
  const folder = dirOf(path);
  const showFolder = (to: string) =>
    updateNoteTab(pageKey, tab.id, { folder: { path: to, naming: false } });
  const openLink = useCallback(
    (target: NoteTarget) =>
      showNoteIn(pageKey, tab.id, target.path, { line: target.line, mode: "read" }),
    [pageKey, tab.id],
  );
  const ready = file.status === "ready";
  const oversized = oversizedOf(useNotesSyncStatus()).get(path);
  const conflict = isConflictCopy(path);

  // A cited line: scroll its block into view and mark it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs for each reveal of a line
  useEffect(() => {
    const root = body.current;
    if (!root || !ready || tab.mode !== "read") return;
    for (const old of root.querySelectorAll("[data-cited]")) old.removeAttribute("data-cited");
    if (!tab.line) return;
    let best: Element | null = null;
    for (const el of root.querySelectorAll("[data-line]")) {
      if (Number(el.getAttribute("data-line")) <= tab.line) best = el;
    }
    best?.setAttribute("data-cited", "");
    best?.scrollIntoView({ block: "center" });
  }, [tab.line, tab.reveal, tab.mode, ready]);

  const saved =
    file.status !== "ready" ? "" : file.error ? "Not saved" : file.unsaved ? "Unsaved" : "Saved";

  function setMode(mode: NoteTab["mode"]) {
    if (mode === tab.mode) return;
    setFocus("start");
    updateNoteTab(pageKey, tab.id, { mode, line: null });
  }

  return (
    <>
      <div className="srow">
        <Crumbs
          bundle={bundle}
          path={path}
          current={path.split("/").length}
          onFolder={showFolder}
        />
        <span className="end">
          <span
            className="muted"
            data-testid="note-saved"
            title={file.status === "ready" ? (file.error ?? undefined) : undefined}
          >
            {saved}
          </span>
          <span className="modes">
            <button
              type="button"
              aria-label="Read"
              title="Read"
              aria-pressed={tab.mode === "read"}
              disabled={!ready}
              onClick={() => setMode("read")}
            >
              <Icon name="eye" />
            </button>
            <button
              type="button"
              aria-label="Edit"
              title="Edit"
              aria-pressed={tab.mode === "edit"}
              disabled={!ready}
              onPointerEnter={() => void loadEditor()}
              onFocus={() => void loadEditor()}
              onClick={() => setMode("edit")}
            >
              <Icon name="pencil" />
            </button>
          </span>
        </span>
      </div>
      {conflict && (
        <div className="notice" data-testid="conflict-notice">
          Conflict copy of {baseName(originalOf(path))}
          <button
            type="button"
            className="btn xs"
            onClick={() => showNoteIn(pageKey, tab.id, originalOf(path), { mode: "read" })}
          >
            Open original
          </button>
        </div>
      )}
      {oversized && (
        <div className="notice" data-testid="oversized-notice">
          {kb(oversized.bytes)}, over the {kb(oversized.limitBytes)} sync limit: it stays on this
          computer.
        </div>
      )}
      <div className="sbody note" ref={body}>
        {file.status === "loading" && null}
        {file.status === "missing" && <p className="muted">No note at {path}.</p>}
        {file.status === "ready" && (
          <>
            <Properties frontmatter={file.frontmatter} />
            {tab.mode === "edit" ? (
              <Suspense fallback={null}>
                <NoteEditor
                  text={text}
                  loaded={file.loaded}
                  frontmatter={file.frontmatter}
                  base={folder}
                  focus={focus}
                  onEdit={edit}
                  onOpenNote={openLink}
                />
              </Suspense>
            ) : (
              <div className="md" data-testid="note-rendered">
                <Markdown
                  text={text()}
                  base={folder}
                  lineOffset={lineCount(file.frontmatter)}
                  onOpenNote={openLink}
                />
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

/** Ancestor folders of a path, nearest last: "a/b/c.md" gives "a" and "a/b". */
function ancestors(path: string): string[] {
  const parts = path.split("/");
  return parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join("/"));
}

/** Entries whose file name matches, with the folders that hold them. */
function filterTree(entries: NoteEntry[], query: string): NoteEntry[] {
  return entries.flatMap((entry): NoteEntry[] => {
    if (entry.kind === "note") return entry.name.toLowerCase().includes(query) ? [entry] : [];
    const children = filterTree(entry.children, query);
    return children.length ? [{ ...entry, children }] : [];
  });
}

/** The bundle as a tree, with the tab's folder open and highlighted and its note revealed. */
function FolderView({ pageKey, tab, bundle, tree }: NoteViewProps & { tree: NoteTree }) {
  const folder = tab.folder?.path ?? "";
  const naming = tab.folder?.naming ?? false;
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(
    () =>
      new Set([...(folder ? [...ancestors(folder), folder] : []), ...ancestors(tab.path ?? "")]),
  );
  // A folder chosen from the crumbs opens, with every folder above it.
  useEffect(() => {
    if (folder) setExpanded((set) => new Set([...set, ...ancestors(folder), folder]));
  }, [folder]);

  const setFolder = (path: string) => updateNoteTab(pageKey, tab.id, { folder: { path, naming } });
  const searching = query.trim().toLowerCase();
  const shown = searching ? filterTree(tree.children, searching) : tree.children;

  // The crumbs show the folder in view, then, dimmed, the way back down to the tab's note.
  const below = tab.path && (folder === "" || tab.path.startsWith(`${folder}/`));
  const crumbPath = below && tab.path ? tab.path : folder;
  const current = folder ? folder.split("/").length : 0;

  async function create(event: FormEvent) {
    event.preventDefault();
    try {
      const { path } = await window.prepair.createNote(folder, name);
      created = path;
      showNoteIn(pageKey, tab.id, path, { mode: "edit" });
    } catch (e) {
      setError(message(e));
    }
  }

  const oversized = oversizedOf(useNotesSyncStatus());
  const toggle = (entry: Extract<NoteEntry, { kind: "folder" }>) => {
    setExpanded((set) => {
      const next = new Set(set);
      if (next.has(entry.path) && entry.path === folder) next.delete(entry.path);
      else next.add(entry.path);
      return next;
    });
    setFolder(entry.path);
  };
  const meta = (entry: Extract<NoteEntry, { kind: "note" }>) => {
    const big = oversized.get(entry.path);
    if (big) return { text: `${kb(big.bytes)}, not synced`, warn: true };
    if (isConflictCopy(entry.path)) return { text: "conflict copy", warn: true };
    return null;
  };

  return (
    <>
      <div className="srow">
        <Crumbs
          bundle={bundle}
          path={crumbPath}
          current={current}
          onFolder={setFolder}
          onNote={tab.path ? () => updateNoteTab(pageKey, tab.id, { folder: null }) : undefined}
        />
      </div>
      <div className="sbody folder">
        {naming && (
          <form className="newnote" onSubmit={create}>
            <input
              aria-label="New note name"
              placeholder={`New note in ${folder ? baseName(folder) : bundle}`}
              value={name}
              // biome-ignore lint/a11y/noAutofocus: the field is why the tab opened
              autoFocus
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
            />
            <button type="submit" className="btn primary" disabled={!name.trim()}>
              Create
            </button>
            {error && <p className="error">{error}</p>}
          </form>
        )}
        <label className="search">
          <Icon name="search" />
          <input
            aria-label="Search notes"
            placeholder="Search notes"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="tree">
          <TreeRows
            entries={shown}
            open={(path) => searching !== "" || expanded.has(path)}
            folder={folder}
            current={tab.path}
            onFolder={toggle}
            onNote={(path) => showNoteIn(pageKey, tab.id, path, { mode: "read" })}
            meta={meta}
          />
          {searching && shown.length === 0 && <p className="muted">No note matches.</p>}
        </div>
      </div>
    </>
  );
}

type NoteRow = Extract<NoteEntry, { kind: "note" }>;
type FolderRow = Extract<NoteEntry, { kind: "folder" }>;

/** Rows of a notes tree: folders open and close, notes open. Shared with the partner's notes. */
export function TreeRows({
  entries,
  open,
  folder,
  current,
  onFolder,
  onNote,
  meta,
  depth = 0,
}: {
  entries: NoteEntry[];
  open(path: string): boolean;
  /** The folder in view, highlighted. */
  folder: string;
  /** The note in view. */
  current: string | null;
  onFolder(entry: FolderRow): void;
  onNote(path: string): void;
  /** A row's own meta text in place of its word count, marked as a warning when it is one. */
  meta?: ((entry: NoteRow) => { text: string; warn: boolean } | null) | undefined;
  depth?: number;
}): ReactNode {
  return entries.map((entry) => {
    const pad = { paddingLeft: `${8 + depth * 16}px` };
    if (entry.kind === "note") {
      const own = meta?.(entry) ?? null;
      const words = entry.name === "index.md" ? "" : entry.words ? `${entry.words} words` : "empty";
      return (
        <button
          key={entry.path}
          type="button"
          className="trow"
          style={pad}
          aria-current={entry.path === current ? "true" : undefined}
          onClick={() => onNote(entry.path)}
        >
          <Icon name="note" className="ic doc" />
          <span className="name">{entry.name}</span>
          <span className={own?.warn ? "meta warn" : "meta"}>{own?.text ?? words}</span>
        </button>
      );
    }
    const shown = open(entry.path);
    return (
      <Fragment key={entry.path}>
        <button
          type="button"
          className="trow"
          style={pad}
          aria-expanded={shown}
          data-here={entry.path === folder ? "" : undefined}
          onClick={() => onFolder(entry)}
        >
          <Icon name={shown ? "down" : "right"} className="ic chev" />
          <span className="name">{entry.name}</span>
          <span className="meta">{entry.notes === 1 ? "1 note" : `${entry.notes} notes`}</span>
        </button>
        {shown && (
          <TreeRows
            entries={entry.children}
            open={open}
            folder={folder}
            current={current}
            onFolder={onFolder}
            onNote={onNote}
            meta={meta}
            depth={depth + 1}
          />
        )}
      </Fragment>
    );
  });
}

interface NoteViewProps {
  pageKey: string;
  tab: NoteTab;
  /** The bundle folder's name, the first crumb. */
  bundle: string;
}

/** A note tab's header row and body: the note, or a folder of the bundle in its place. */
export function NoteTabView({ pageKey, tab }: { pageKey: string; tab: NoteTab }) {
  const tree = useNotesTree();
  // The crumbs start at the bundle's name, so nothing shows until the tree has loaded once.
  if (!tree) return null;
  if (tab.folder || !tab.path) {
    return <FolderView pageKey={pageKey} tab={tab} bundle={tree.name} tree={tree} />;
  }
  return <NoteView key={tab.path} pageKey={pageKey} tab={tab} path={tab.path} bundle={tree.name} />;
}
