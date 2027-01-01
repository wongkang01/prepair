import { Fragment, type ReactNode } from "react";

/** Text with `backtick` spans drawn as code. */
export function Prose({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, i) =>
        i % 2 === 1 ? (
          // Segments never reorder, so the index is a stable key.
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed split of static text
          <code key={i}>{withBreaks(part)}</code>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** Inline code that may wrap after a slash, so a URL or a path does not break inside a word. */
function withBreaks(code: string): ReactNode {
  return code.split(/(?<=\w\/)(?=\w)/).map((piece, i) =>
    i === 0 ? (
      piece
    ) : (
      // biome-ignore lint/suspicious/noArrayIndexKey: fixed split of static text
      <Fragment key={i}>
        <wbr />
        {piece}
      </Fragment>
    ),
  );
}

/** A run of plain text, or a fenced block: three backticks, a language, the lines, three backticks. */
export type Block = { text: string } | { language: string; lines: string[] };

const FENCE = /\s*```(\w*)\n([\s\S]*?)\n?```\s*/g;

/** The runs of text and fenced blocks of a prompt or table row, in order. */
export function blocksOf(text: string): Block[] {
  const blocks: Block[] = [];
  let at = 0;
  for (const match of text.matchAll(FENCE)) {
    if (match.index > at) blocks.push({ text: text.slice(at, match.index) });
    blocks.push({ language: match[1] ?? "", lines: (match[2] ?? "").split("\n") });
    at = match.index + match[0].length;
  }
  if (at < text.length) blocks.push({ text: text.slice(at) });
  return blocks;
}
