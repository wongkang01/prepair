// Syntax colours for code in Markdown. The read view (components/CodeBlock.tsx) and the note
// editor use the same grammars and the same classes, whose colours are in tokens.css.
import type { Parser } from "@lezer/common";
import { highlightCode, tags as t, tagHighlighter } from "@lezer/highlight";

export const codeHighlighter = tagHighlighter([
  { tag: [t.keyword, t.tagName], class: "hl-k" },
  {
    tag: [
      t.function(t.variableName),
      t.function(t.propertyName),
      t.definition(t.className),
      t.attributeName,
    ],
    class: "hl-f",
  },
  { tag: [t.string, t.regexp, t.escape], class: "hl-s" },
  { tag: [t.number, t.bool, t.null, t.atom], class: "hl-n" },
  { tag: t.comment, class: "hl-c" },
]);

/** Parsers by language name as written. Null for a name that is no language or failed to load. */
const parsers = new Map<string, Parser | null>();

/** The parser for a language if it is known already; undefined when loadParser has to be asked. */
export function parserFor(name: string): Parser | null | undefined {
  return name ? parsers.get(name) : null;
}

export async function loadParser(name: string): Promise<void> {
  try {
    const { languageNamed } = await import("./languages");
    const support = await languageNamed(name)?.load();
    parsers.set(name, support?.language.parser ?? null);
  } catch {
    parsers.set(name, null);
  }
}

export interface CodeSpan {
  /** Where the span starts in the code. */
  from: number;
  text: string;
  /** Its colour class, or "" for plain text. */
  className: string;
}

/** The code cut into coloured and plain spans. */
export function colourCode(code: string, parser: Parser): CodeSpan[] {
  const spans: CodeSpan[] = [];
  let from = 0;
  const put = (text: string, className: string) => {
    spans.push({ from, text, className });
    from += text.length;
  };
  highlightCode(code, parser.parse(code), codeHighlighter, put, () => put("\n", ""));
  return spans;
}
