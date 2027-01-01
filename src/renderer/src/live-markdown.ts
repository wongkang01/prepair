// The note editor's formatting: Markdown stays the document, and decorations make it look like
// the read view. Symbols (#, **, `, the address of a link) are hidden, and show faintly on the
// lines the selection is on, or for the whole element when it spans lines. Built from the syntax
// tree for the lines on screen only, so a key costs the same in a long note as in a short one.
// The styles are beside the read view's in app.css, under .noteedit.

import { markdownLanguage } from "@codemirror/lang-markdown";
import { syntaxTree } from "@codemirror/language";
import {
  type EditorState,
  type Extension,
  Prec,
  type Range,
  StateEffect,
  StateField,
} from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  EditorView,
  keymap,
  ViewPlugin,
  type ViewUpdate,
  WidgetType,
} from "@codemirror/view";
import { IterMode, type SyntaxNode, type Tree } from "@lezer/common";
import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { CodeHead } from "./components/CodeBlock";
import { noteExists, noteTarget } from "./notes";

interface Span {
  from: number;
  to: number;
}

const touches = (spans: readonly Span[], from: number, to: number) =>
  spans.some((s) => s.from <= to && s.to >= from);

// Which lines show their symbols

const hold = StateEffect.define<boolean>();

/**
 * The lines the selection is on. Kept as they were while the mouse button is down: showing
 * symbols moves the text, and text moving under a press would select some of it.
 */
const activeLines = StateField.define<{ held: boolean; lines: readonly Span[] }>({
  create: ({ doc, selection }) => ({
    held: false,
    lines: selection.ranges.map((r) => ({
      from: doc.lineAt(r.from).from,
      to: doc.lineAt(r.to).to,
    })),
  }),
  update(value, tr) {
    let { held } = value;
    for (const effect of tr.effects) if (effect.is(hold)) held = effect.value;
    if (!tr.docChanged && (held || (!tr.selection && held === value.held))) {
      return held === value.held ? value : { held, lines: value.lines };
    }
    const doc = tr.newDoc;
    const lines = tr.newSelection.ranges.map((r) => ({
      from: doc.lineAt(r.from).from,
      to: doc.lineAt(r.to).to,
    }));
    return { held, lines };
  },
});

const holdWhilePressed = EditorView.domEventObservers({
  mousedown(event, view) {
    if (event.button !== 0) return;
    view.dispatch({ effects: hold.of(true) });
    const release = () => {
      if (view.dom.isConnected) view.dispatch({ effects: hold.of(false) });
    };
    window.addEventListener("mouseup", release, { once: true });
  },
});

// Links

/** How a link shows, as in the read view, or null for one that leads nowhere. */
function linkAttributes(href: string, base: string): Record<string, string> | null {
  const target = noteTarget(href, base);
  if (target) {
    const exists = noteExists(target.path);
    return {
      class: exists ? "md-link" : "md-link missing",
      title: exists ? target.path : `No note at ${target.path}`,
      "data-href": href,
    };
  }
  return href.startsWith("https://") ? { class: "md-link", "data-href": href } : null;
}

/** The address as written in the Markdown, without the <> it may be wrapped in. */
const address = (text: string) => text.replace(/^<(.*)>$/, "$1");

// Widgets

class Bullet extends WidgetType {
  constructor(readonly nested: boolean) {
    super();
  }
  override eq(other: Bullet) {
    return other.nested === this.nested;
  }
  toDOM() {
    const lead = document.createElement("span");
    lead.className = "md-lead md-bullet";
    lead.textContent = this.nested ? "◦" : "•";
    return lead;
  }
}

class TaskBox extends WidgetType {
  constructor(readonly done: boolean) {
    super();
  }
  override eq(other: TaskBox) {
    return other.done === this.done;
  }
  toDOM(view: EditorView) {
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = this.done;
    box.ariaLabel = "Done";
    // The editor keeps the focus and the cursor.
    box.onmousedown = (event) => event.preventDefault();
    box.onchange = () => {
      const { from, text } = view.state.doc.lineAt(view.posAtDOM(box));
      const at = from + text.search(/\[[ xX]\]/) + 1;
      view.dispatch({
        changes: { from: at, to: at + 1, insert: box.checked ? "x" : " " },
        userEvent: "input",
      });
    };
    return box;
  }
  override updateDOM(dom: HTMLElement) {
    if (!(dom instanceof HTMLInputElement)) return false;
    dom.checked = this.done;
    return true;
  }
}

/** A code block's language and copy button, in place of its opening fence. */
class FenceHead extends WidgetType {
  private root: Root | undefined;
  constructor(
    readonly lang: string,
    readonly code: string,
  ) {
    super();
  }
  override eq(other: FenceHead) {
    return other.lang === this.lang && other.code === this.code;
  }
  toDOM() {
    const head = document.createElement("span");
    head.className = "codehead";
    this.root = createRoot(head);
    this.root.render(createElement(CodeHead, { lang: this.lang, code: this.code }));
    return head;
  }
  override destroy() {
    // Not at once: React may be the one closing the editor, and cannot unmount a root meanwhile.
    const { root } = this;
    queueMicrotask(() => root?.unmount());
  }
}

const INLINE_TAGS: Record<string, string> = {
  StrongEmphasis: "strong",
  Emphasis: "em",
  Strikethrough: "del",
  Subscript: "del",
  InlineCode: "code",
};

/** Renders a table cell's inline Markdown into an element. */
function renderInline(text: string, node: SyntaxNode, into: HTMLElement, base: string): void {
  let at = node.from;
  for (let child = node.firstChild; child; child = child.nextSibling) {
    into.append(text.slice(at, child.from));
    at = child.to;
    const tag = INLINE_TAGS[child.name];
    const url = child.name === "URL" ? child : child.getChild("URL");
    if (tag) {
      const el = document.createElement(tag);
      renderInline(text, child, el, base);
      into.append(el);
    } else if (url && node.name !== "Link" && node.name !== "Image") {
      const href = address(text.slice(url.from, url.to));
      const link = document.createElement("span");
      for (const [name, value] of Object.entries(linkAttributes(href, base) ?? {})) {
        link.setAttribute(name, value);
      }
      if (child.name === "Link" || child.name === "Image") renderInline(text, child, link, base);
      else link.append(href);
      into.append(link);
    } else if (child.name === "Escape") into.append(text.slice(child.from + 1, child.to));
    else if (!/Mark$|^URL$|^LinkTitle$/.test(child.name))
      into.append(text.slice(child.from, child.to));
  }
  into.append(text.slice(at, node.to));
}

/** The cells of a table row, null where a cell is empty. */
function cellsOf(row: SyntaxNode): (SyntaxNode | null)[] {
  const cells: (SyntaxNode | null)[] = [];
  let cell: SyntaxNode | null = null;
  for (let child = row.firstChild; child; child = child.nextSibling) {
    if (child.name === "TableCell") cell = child;
    else if (child.from > row.from) {
      cells.push(cell);
      cell = null;
    }
  }
  if (cell) cells.push(cell);
  return cells;
}

/** A whole table, rendered. A click in a cell puts the cursor at that cell in the Markdown. */
class TableWidget extends WidgetType {
  constructor(
    readonly text: string,
    readonly base: string,
  ) {
    super();
  }
  override eq(other: TableWidget) {
    return other.text === this.text;
  }
  toDOM() {
    const wrap = document.createElement("div");
    wrap.className = "md-table";
    const table = document.createElement("table");
    wrap.append(table);
    const node = markdownLanguage.parser.parse(this.text).topNode.getChild("Table");
    const header = node?.getChild("TableHeader");
    if (!node || !header) return wrap;
    const ruler = node.getChild("TableDelimiter");
    const columns = cellsOf(header);
    const align = this.text
      .slice(ruler?.from, ruler?.to)
      .replace(/^\s*\||\|\s*$/g, "")
      .split("|")
      .map((c) => (/:\s*$/.test(c) ? (/^\s*:/.test(c) ? "center" : "right") : ""));
    for (const row of [header, ...node.getChildren("TableRow")]) {
      const tr = table.insertRow();
      const cells = cellsOf(row);
      for (const i of columns.keys()) {
        const cell = cells[i];
        const el = document.createElement(row === header ? "th" : "td");
        el.style.textAlign = align[i] ?? "";
        el.dataset.at = String(cell?.from ?? row.to);
        if (cell) renderInline(this.text, cell, el, this.base);
        tr.append(el);
      }
    }
    return wrap;
  }
  override ignoreEvent() {
    return false;
  }
}

// Tables. They replace whole lines, which only a state field may do.

interface Tables {
  tree: Tree;
  /** Every top-level table, in whole lines. */
  found: readonly Range<Decoration>[];
  lines: readonly Span[];
  shown: DecorationSet;
}

function tables(base: string): Extension {
  const find = (state: EditorState, tree: Tree) => {
    const found: Range<Decoration>[] = [];
    tree.iterate({
      mode: IterMode.IgnoreMounts,
      enter(node) {
        if (node.name === "Document") return true;
        if (node.name === "Table") {
          const from = state.doc.lineAt(node.from).from;
          const to = state.doc.lineAt(node.to).to;
          const widget = new TableWidget(state.doc.sliceString(from, to), base);
          found.push(Decoration.replace({ widget, block: true }).range(from, to));
        }
        return false;
      },
    });
    return found;
  };
  const build = (state: EditorState, old?: Tables): Tables => {
    const tree = syntaxTree(state);
    const { lines } = state.field(activeLines);
    if (old && old.tree === tree && old.lines === lines) return old;
    const found = old?.tree === tree ? old.found : find(state, tree);
    const shown = Decoration.set(found.filter((t) => !touches(lines, t.from, t.to)));
    return { tree, found, lines, shown };
  };
  const field = StateField.define<Tables>({
    create: (state) => build(state),
    update: (value, tr) => build(tr.state, value),
    provide: (self) => EditorView.decorations.from(self, (value) => value.shown),
  });
  /** An arrow key that would step over a rendered table steps into it. */
  const enter = (forward: boolean) => (view: EditorView) => {
    const { main } = view.state.selection;
    if (!main.empty) return false;
    const target = view.moveVertically(main, forward).head;
    const [low, high] = forward ? [main.head, target] : [target, main.head];
    const crossed = view.state.field(field).found.filter((t) => t.from > low && t.to < high);
    const table = crossed.at(forward ? 0 : -1);
    if (!table) return false;
    const anchor = forward ? table.from : view.state.doc.lineAt(table.to).from;
    view.dispatch({ selection: { anchor }, scrollIntoView: true, userEvent: "select" });
    return true;
  };
  const keys = [
    { key: "ArrowDown", run: enter(true) },
    { key: "ArrowUp", run: enter(false) },
  ];
  return [field, Prec.high(keymap.of(keys))];
}

// Everything else, for the lines on screen

const HIDE = Decoration.replace({});
const FAINT = Decoration.mark({ class: "md-symbol" });
const line = (className: string, style?: string) =>
  Decoration.line({ class: `md-${className}`, ...(style && { attributes: { style } }) });
const BLANK = line("blank");
const QUOTE = line("quote");
const RULE = line("rule");
const RAW_TABLE = line("rawtable");
const INLINE = Object.fromEntries(
  Object.entries(INLINE_TAGS).map(([name, tag]) => [name, Decoration.mark({ class: `md-${tag}` })]),
);
/** Symbols at the edges of an inline element, which show with the whole element. */
const EDGES = new Set(["EmphasisMark", "StrikethroughMark", "SubscriptMark", "CodeMark"]);

function decorate(view: EditorView, base: string): DecorationSet {
  const { state } = view;
  const { doc } = state;
  const active = state.field(activeLines).lines;
  const out: Range<Decoration>[] = [];
  const text = (from: number, to: number) => doc.sliceString(from, to);

  /** Hides symbols, or shows them faintly while the element they belong to has the selection. */
  const symbol = (from: number, to: number, scope: Span) => {
    const show = touches(active, scope.from, scope.to);
    // A view plugin may not replace a line break.
    for (let at = from; at < to; ) {
      const end = Math.min(to, doc.lineAt(at).to);
      if (end > at) out.push((show ? FAINT : HIDE).range(at, end));
      at = end + 1;
    }
  };

  for (const visible of view.visibleRanges) {
    const eachLine = (
      span: Span,
      add: (line: { from: number; to: number; text: string }) => void,
    ) => {
      const end = Math.min(span.to, visible.to);
      for (let at = Math.max(span.from, visible.from); at <= end; ) {
        const l = doc.lineAt(at);
        add(l);
        at = l.to + 1;
      }
    };
    eachLine(visible, (l) => {
      if (!l.text.trim()) out.push(BLANK.range(l.from));
    });

    /** Lists around the node, and where the quote symbols of the current line end. */
    let depth = 0;
    let quoteEnd = 0;
    /** A line of a list item, indented as deep as its lists. */
    const indented = () => line("item", `--depth:${depth}`);

    syntaxTree(state).iterate({
      from: visible.from,
      to: visible.to,
      mode: IterMode.IgnoreMounts,
      leave(node) {
        if (node.name === "BulletList" || node.name === "OrderedList") depth--;
      },
      enter(node) {
        const { name, from, to } = node;
        const heading = /^(ATX|Setext)Heading(\d)$/.exec(name);
        if (heading) {
          eachLine(node, (l) => out.push(line(`h${heading[2]}`).range(l.from)));
          return true;
        }
        const inline = INLINE[name];
        if (inline) {
          const start = node.node.firstChild?.to ?? from;
          const end = node.node.lastChild?.from ?? to;
          if (start < end) out.push(inline.range(start, end));
          return true;
        }
        const parent = () => node.node.parent ?? node.node;
        switch (name) {
          case "BulletList":
          case "OrderedList":
            depth++;
            return true;

          case "HeaderMark": {
            const owner = parent();
            const before = /\s*$/.exec(text(owner.from, from))?.[0].length ?? 0;
            const after = /^\s*/.exec(text(to, owner.to))?.[0].length ?? 0;
            if (owner.name.startsWith("Setext")) symbol(from, to, owner);
            else symbol(from - before, to + after, owner);
            return false;
          }

          case "Blockquote":
            eachLine(node, (l) => out.push(QUOTE.range(l.from)));
            return true;
          case "QuoteMark":
            quoteEnd = text(to, to + 1) === " " ? to + 1 : to;
            symbol(from, quoteEnd, node);
            return false;

          case "ListMark": {
            const l = doc.lineAt(from);
            const indent = /\s*$/.exec(text(Math.max(l.from, quoteEnd), from))?.[0].length ?? 0;
            const start = from - indent;
            const task = parent().getChild("Task")?.getChild("TaskMarker");
            out.push(indented().range(l.from));
            if (task && doc.lineAt(task.from).from === l.from) {
              // "- [ ]" is one symbol: a box, unless the cursor is right at it.
              const edited =
                touches(state.selection.ranges, start, task.to) && touches(active, from, to);
              const box = new TaskBox(text(task.from, task.to) !== "[ ]");
              out.push(
                (edited
                  ? Decoration.mark({ class: "md-lead md-symbol" })
                  : Decoration.replace({ widget: box })
                ).range(start, task.to),
              );
              return false;
            }
            const end = text(to, to + 1) === " " ? to + 1 : to;
            const bullet = parent().parent?.name === "BulletList";
            if (bullet && !touches(active, from, to)) {
              out.push(Decoration.replace({ widget: new Bullet(depth > 1) }).range(start, end));
              return false;
            }
            // After a quote's ">" there is no indent left to hang in.
            const hangs = start === l.from || !touches(active, from, to);
            const className = `${hangs ? "md-lead" : ""}${bullet ? " md-symbol" : ""}`.trim();
            if (className) out.push(Decoration.mark({ class: className }).range(start, end));
            return false;
          }
          case "TaskMarker":
            return false;

          case "Paragraph":
          case "Task":
            // Lines of a list item below its first line up with its text.
            if (depth > 0) {
              eachLine(node, (l) => {
                const lead = /^\s*/.exec(l.text)?.[0].length ?? 0;
                if (l.from + lead < from) return;
                out.push(indented().range(l.from));
                if (lead) symbol(l.from, l.from + lead, l);
              });
            }
            return true;

          case "FencedCode": {
            const first = doc.lineAt(from);
            const last = doc.lineAt(to);
            const marks = node.node.getChildren("CodeMark");
            const close = marks[1];
            const shown = touches(active, from, to);
            // In a list item the whole block is indented, which is not part of the code.
            const before = text(first.from, from);
            const inset = before.trim() ? 0 : before.length;
            eachLine(node, (l) => {
              const lead = /^\s*/.exec(l.text)?.[0].length ?? 0;
              symbol(l.from, l.from + Math.min(lead, inset), node);
              const open = l.from === first.from;
              const closing = close !== undefined && l.from === last.from;
              const edge = `${open ? " open" : ""}${closing ? " close" : ""}${l.from === last.from ? " last" : ""}`;
              out.push(line(`codeline${edge}`).range(l.from));
            });
            if (shown) out.push(FAINT.range(from, first.to));
            else if (first.to >= visible.from) {
              const info = node.node.getChild("CodeInfo");
              const code = node.node.getChildren("CodeText").map((c) => text(c.from, c.to));
              const lang = info ? (/^\S*/.exec(text(info.from, info.to))?.[0] ?? "") : "";
              const widget = new FenceHead(lang, code.join(""));
              out.push(Decoration.replace({ widget }).range(from, first.to));
            }
            if (close) symbol(close.from, close.to, node);
            return true;
          }
          case "CodeBlock":
            eachLine(node, (l) => {
              const edge = `${l.from <= from ? " first" : ""}${l.to >= to ? " last" : ""}`;
              out.push(line(`codeline${edge}`).range(l.from));
            });
            return false;

          case "Table": {
            const raw = touches(active, from, to) || parent().name !== "Document";
            if (raw) eachLine(node, (l) => out.push(RAW_TABLE.range(l.from)));
            return raw;
          }
          case "TableDelimiter":
            out.push(FAINT.range(from, to));
            return false;

          case "HorizontalRule":
            if (!touches(active, from, to)) out.push(RULE.range(doc.lineAt(from).from));
            symbol(from, to, node);
            return false;

          case "Link":
          case "Image": {
            // Without an address it is most likely plain text, such as nums[i].
            const url = node.node.getChild("URL");
            const [open, close] = node.node.getChildren("LinkMark");
            if (!url || !open || !close) return true;
            const attributes =
              name === "Link" && linkAttributes(address(text(url.from, url.to)), base);
            if (attributes && open.to < close.from) {
              out.push(Decoration.mark({ attributes }).range(open.to, close.from));
            }
            symbol(open.from, open.to, node);
            symbol(close.from, to, node);
            return true;
          }
          case "URL": {
            const owner = parent();
            if (owner.name === "Link" || owner.name === "Image") return false;
            const attributes = linkAttributes(text(from, to), base);
            if (attributes) out.push(Decoration.mark({ attributes }).range(from, to));
            if (owner.name === "Autolink") {
              symbol(owner.from, from, owner);
              symbol(to, owner.to, owner);
            }
            return false;
          }
          case "LinkReference":
            out.push(FAINT.range(from, to));
            return false;
          case "Escape":
            symbol(from, from + 1, node);
            return false;
        }
        if (EDGES.has(name)) {
          const owner = parent();
          if (owner.name !== "FencedCode") symbol(from, to, owner);
        }
        return true;
      },
    });
  }
  return Decoration.set(out, true);
}

/** Cmd click (Ctrl on Windows) opens a link, a double click selects a word, a click opens a table. */
function clicks(
  opensLink: (event: MouseEvent) => boolean,
  open: (href: string) => void,
): Extension {
  return EditorView.domEventHandlers({
    mousedown(event, view) {
      if (event.button !== 0 || !(event.target instanceof Element)) return false;
      const href = event.target.closest<HTMLElement>("[data-href]")?.dataset.href;
      if (href && opensLink(event)) {
        open(href);
        return true;
      }
      if (event.detail === 2) {
        // The first click may have moved the text by showing symbols, so the word is the one the
        // cursor went to, not the one now under the pointer.
        const word = view.state.wordAt(view.state.selection.main.head);
        if (word) view.dispatch({ selection: word });
        return word !== null;
      }
      const cell = event.target.closest<HTMLElement>("[data-at]");
      const wrap = cell?.closest<HTMLElement>(".md-table");
      if (!cell || !wrap) return false;
      view.dispatch({ selection: { anchor: view.posAtDOM(wrap) + Number(cell.dataset.at) } });
      view.focus();
      return true;
    },
  });
}

export interface LiveMarkdownOptions {
  /** The note's folder, which relative links start from. */
  base: string;
  opensLink(event: MouseEvent): boolean;
  openLink(href: string): void;
}

export function liveMarkdown({ base, opensLink, openLink }: LiveMarkdownOptions): Extension {
  return [
    activeLines,
    holdWhilePressed,
    clicks(opensLink, openLink),
    tables(base),
    ViewPlugin.fromClass(
      class {
        decorations: DecorationSet;
        constructor(view: EditorView) {
          this.decorations = decorate(view, base);
        }
        update({ view, state, startState, docChanged, viewportChanged, selectionSet }: ViewUpdate) {
          if (
            docChanged ||
            viewportChanged ||
            selectionSet ||
            state.field(activeLines) !== startState.field(activeLines) ||
            syntaxTree(state) !== syntaxTree(startState)
          ) {
            this.decorations = decorate(view, base);
          }
        }
      },
      { decorations: (plugin) => plugin.decorations },
    ),
  ];
}
