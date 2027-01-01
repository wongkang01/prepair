// Markdown for notes and assistant replies: GFM (tables, task lists), with links that never
// navigate the window. A relative .md link opens that note in the sidebar; an https link opens
// in the default browser; any other link is shown as plain text. Code blocks are CodeBlock.tsx.
import { type MouseEvent, memo, type ReactNode, useMemo } from "react";
import ReactMarkdown, { type Components, type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";
import { baseName, findEntry, type NoteTarget, noteTarget, useNotesTree } from "../notes";
import { CodeBlock } from "./CodeBlock";
import { Icon } from "./Icon";

const REMARK_PLUGINS = [remarkGfm];

/** The shape of a hast node that lineNumbers reads; a structural subset of hast's own types. */
interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  position?: { start: { line: number } };
  children?: HastNode[];
}

const BLOCKS = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "li", "pre", "blockquote", "tr"]);

/** A rehype plugin: marks each block with data-line, its first line in the whole file. */
function lineNumbers(offset: number) {
  return () => (tree: HastNode) => {
    const mark = (node: HastNode) => {
      if (node.type === "element" && node.tagName && BLOCKS.has(node.tagName) && node.position) {
        node.properties = { ...node.properties, dataLine: node.position.start.line + offset };
      }
      for (const child of node.children ?? []) mark(child);
    };
    mark(tree);
  };
}

interface MarkdownProps {
  text: string;
  /** The folder relative links start from: the note's folder, or "" for replies. */
  base: string;
  /** Lines before the text in its file (the frontmatter), so data-line counts file lines. */
  lineOffset?: number;
  /** Show note links as chips with a document icon, the file name and the line. */
  chips?: boolean;
  onOpenNote(target: NoteTarget): void;
}

export const Markdown = memo(function Markdown({
  text,
  base,
  lineOffset = 0,
  chips = false,
  onOpenNote,
}: MarkdownProps) {
  const components = useMemo<Components>(
    () => ({
      a: ({ href, children }) => (
        <Link href={href ?? ""} base={base} chips={chips} onOpenNote={onOpenNote}>
          {children}
        </Link>
      ),
      pre: Pre,
    }),
    [base, chips, onOpenNote],
  );
  const rehype = useMemo(() => [lineNumbers(lineOffset)], [lineOffset]);
  return (
    <ReactMarkdown remarkPlugins={REMARK_PLUGINS} rehypePlugins={rehype} components={components}>
      {text}
    </ReactMarkdown>
  );
});

/** A code block, read from the syntax tree: one code element holding its text. */
function Pre({ node }: ExtraProps) {
  const code = node?.children[0];
  if (code?.type !== "element") return null;
  const text = code.children.map((c) => (c.type === "text" ? c.value : "")).join("");
  const classes = code.properties.className;
  const language = Array.isArray(classes) ? String(classes[0] ?? "") : "";
  const line = node?.properties.dataLine;
  return (
    <CodeBlock
      code={text.replace(/\n$/, "")}
      lang={language.replace(/^language-/, "")}
      line={typeof line === "number" ? line : undefined}
    />
  );
}

function Link({
  href,
  base,
  chips,
  onOpenNote,
  children,
}: {
  href: string;
  base: string;
  chips: boolean;
  onOpenNote(target: NoteTarget): void;
  children: ReactNode;
}) {
  const tree = useNotesTree();
  const target = noteTarget(href, base);
  if (target) {
    const exists = tree ? findEntry(tree.children, target.path)?.kind === "note" : false;
    const open = (event: MouseEvent) => {
      event.preventDefault();
      if (exists) onOpenNote(target);
    };
    if (chips) {
      return (
        <button
          type="button"
          className="chip"
          disabled={!exists}
          title={exists ? target.path : `No note at ${target.path}`}
          onClick={open}
        >
          <Icon name="note" />
          <span className="name">{baseName(target.path)}</span>
          {target.line && <span className="line">L{target.line}</span>}
        </button>
      );
    }
    return (
      <a
        href={href}
        className="notelink"
        data-missing={exists ? undefined : ""}
        title={exists ? target.path : `No note at ${target.path}`}
        onClick={open}
      >
        {children}
      </a>
    );
  }
  if (href.startsWith("https://")) {
    return (
      <a href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }
  return <span className="deadlink">{children}</span>;
}
