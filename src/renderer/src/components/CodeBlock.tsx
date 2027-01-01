// A fenced code block: its language and a copy button, then the code in syntax colours.
import { memo, useEffect, useMemo, useReducer } from "react";
import { colourCode, loadParser, parserFor } from "../highlight";
import { CopyButton } from "./CopyButton";

/** The row above the code. The note editor shows the same one. */
export function CodeHead({ lang, code }: { lang: string; code: string }) {
  return (
    <>
      <span>{lang}</span>
      <CopyButton text={code} label="Copy code" />
    </>
  );
}

/**
 * Memoised, so in a reply that is still growing only its last block is coloured again. The code
 * shows plain until its grammar has loaded; colours change no sizes, so nothing moves.
 */
export const CodeBlock = memo(function CodeBlock({
  code,
  lang,
  line,
}: {
  code: string;
  lang: string;
  /** The block's first line in its file. */
  line: number | undefined;
}) {
  const [, loaded] = useReducer((n: number) => n + 1, 0);
  const parser = parserFor(lang);
  useEffect(() => {
    if (parser !== undefined) return;
    let live = true;
    void loadParser(lang).then(() => live && loaded());
    return () => {
      live = false;
    };
  }, [lang, parser]);
  const spans = useMemo(() => (parser ? colourCode(code, parser) : null), [code, parser]);
  return (
    <div className="codeblock" data-line={line}>
      <div className="codehead">
        <CodeHead lang={lang} code={code} />
      </div>
      <pre>
        <code>
          {spans?.map((s) =>
            s.className ? (
              <span key={s.from} className={s.className}>
                {s.text}
              </span>
            ) : (
              s.text
            ),
          ) ?? code}
        </code>
      </pre>
    </div>
  );
});
