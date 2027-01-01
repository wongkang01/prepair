// The note editor: CodeMirror over a note's Markdown, formatted as it is typed
// (live-markdown.ts). Loaded with the first note that is edited. React mounts it and then stays
// out of the way: a key never renders a component, and the text is read only when it is saved.
import { history, historyKeymap, redo, standardKeymap } from "@codemirror/commands";
import {
  deleteMarkupBackward,
  insertNewlineContinueMarkupCommand,
  markdown,
  markdownLanguage,
} from "@codemirror/lang-markdown";
import {
  indentUnit,
  LanguageSupport,
  languageDataProp,
  StreamLanguage,
  syntaxHighlighting,
  syntaxTree,
} from "@codemirror/language";
import { Annotation, EditorState, Transaction } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { memo, useLayoutEffect, useRef } from "react";
import { codeHighlighter } from "../highlight";
import { languageNamed } from "../languages";
import { liveMarkdown } from "../live-markdown";
import { type NoteTarget, noteExists, noteTarget } from "../notes";
import { shortcutKey } from "../platform";

/** Marks text that came from the disk, which is not an edit to save. */
const fromDisk = Annotation.define<boolean>();

/**
 * True for a file whose every line ends in "\r\n". The editor holds it with "\n", and it is read
 * back with "\r\n". A file that mixes the two keeps each "\r" as a character of its line, so
 * either way what is saved is the file byte for byte, but for the edits.
 */
function usesCrlf(file: string): boolean {
  return file.includes("\r\n") && !/(^|[^\r])\n/.test(file);
}

/** A body of one line has no ending of its own to go by, so its frontmatter's are used. */
const bodyUsesCrlf = (body: string, frontmatter: string) =>
  usesCrlf(body.includes("\n") ? body : frontmatter);

const withLf = (file: string) => (usesCrlf(file) ? file.replaceAll("\r\n", "\n") : file);

/** HTML in a note shows as it is written, as in the read view. */
const plainHtml = new LanguageSupport(
  StreamLanguage.define({
    token(stream) {
      stream.skipToEnd();
      return null;
    },
  }),
);

/** A closing fence typed after indented code goes to the start of its line, where it closes. */
function closeFence(view: EditorView, from: number, to: number, text: string): boolean {
  const line = view.state.doc.lineAt(from);
  if (text !== "`" || from !== to || from !== line.to || !/^ +``$/.test(line.text)) return false;
  if (syntaxTree(view.state).resolveInner(line.from, -1).name === "Document") return false;
  view.dispatch({
    changes: { from: line.from, to, insert: "```" },
    selection: { anchor: line.from + 3 },
    userEvent: "input.type",
  });
  return true;
}

const shared = [
  history(),
  keymap.of([
    { key: "Enter", run: insertNewlineContinueMarkupCommand({ nonTightLists: false }) },
    { key: "Backspace", run: deleteMarkupBackward },
    ...historyKeymap,
    // CodeMirror gives Windows Ctrl Y alone.
    { key: "Mod-Shift-z", run: redo, preventDefault: true },
    ...standardKeymap,
  ]),
  markdown({
    base: markdownLanguage,
    codeLanguages: languageNamed,
    htmlTagLanguage: plainHtml,
    completeHTMLTags: false,
    addKeymap: false,
  }),
  syntaxHighlighting({
    ...codeHighlighter,
    // Only the code in fences: the Markdown around it is live-markdown.ts's.
    scope: (top) => top.prop(languageDataProp) !== markdownLanguage.data,
  }),
  indentUnit.of("    "),
  EditorView.inputHandler.of(closeFence),
  EditorView.lineWrapping,
  EditorView.contentAttributes.of({ "aria-label": "Note editor" }),
  EditorState.lineSeparator.of("\n"),
  EditorView.clipboardInputFilter.of((text) => text.replace(/\r\n?/g, "\n")),
];

/**
 * Puts the file's new text in the editor by changing only what differs, so the cursor and the
 * scroll position stay. It is not in the undo history: undo takes back the player's own edits.
 */
function showFile(view: EditorView, file: string): void {
  const before = view.state.doc.toString();
  const after = withLf(file);
  const limit = Math.min(before.length, after.length);
  let start = 0;
  while (start < limit && before[start] === after[start]) start++;
  let end = 0;
  while (end < limit - start && before.at(-1 - end) === after.at(-1 - end)) end++;
  view.dispatch({
    changes: {
      from: start,
      to: before.length - end,
      insert: after.slice(start, after.length - end),
    },
    annotations: [fromDisk.of(true), Transaction.addToHistory.of(false)],
  });
}

interface NoteEditorProps {
  /** The text to open with: what the player has, saved or not. */
  text(): string;
  /** The body last read from the disk; a new object each time it was, which the editor shows. */
  loaded: { text: string };
  frontmatter: string;
  base: string;
  /** Where the cursor goes when the editor opens with the focus, or null to open without it. */
  focus: "start" | "end" | null;
  /** Called on each edit, with a way to read the text after it. */
  onEdit(read: () => string): void;
  onOpenNote(target: NoteTarget): void;
}

export const NoteEditor = memo(function NoteEditor(props: NoteEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const latest = useRef(props);
  latest.current = props;
  const shown = useRef(props.loaded);
  const crlf = useRef(false);

  useLayoutEffect(() => {
    if (!host.current) return;
    const { text, frontmatter, base, focus } = latest.current;
    const opened = text();
    crlf.current = bodyUsesCrlf(opened, frontmatter);
    const openLink = (href: string) => {
      const target = noteTarget(href, base);
      if (!target) window.open(href, "_blank", "noreferrer");
      else if (noteExists(target.path)) latest.current.onOpenNote(target);
    };
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: withLf(opened),
        extensions: [
          shared,
          liveMarkdown({ base, opensLink: shortcutKey, openLink }),
          EditorView.updateListener.of(({ docChanged, transactions, state }) => {
            if (docChanged && !transactions.some((tr) => tr.annotation(fromDisk))) {
              const windows = crlf.current;
              latest.current.onEdit(() => {
                const text = state.doc.toString();
                return windows ? text.replaceAll("\n", "\r\n") : text;
              });
            }
          }),
        ],
      }),
    });
    view.current = editor;
    shown.current = latest.current.loaded;
    if (focus === "end") editor.dispatch({ selection: { anchor: editor.state.doc.length } });
    if (focus) editor.focus();
    return () => {
      view.current = null;
      editor.destroy();
    };
  }, []);

  useLayoutEffect(() => {
    if (shown.current === props.loaded) return;
    shown.current = props.loaded;
    crlf.current = bodyUsesCrlf(props.loaded.text, props.frontmatter);
    if (view.current) showFile(view.current, props.loaded.text);
  }, [props.loaded, props.frontmatter]);

  return <div className="noteedit" ref={host} />;
});
