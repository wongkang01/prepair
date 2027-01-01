// A predict follow-up's change to a program, as the engine runs it and the drill pane shows it.
// Pure, with no imports, so the renderer can use it too.

/**
 * Whether a replacement prints only constants, such as `print(4, 8)`, where the recorded change
 * does not: that types the wanted output in, and says nothing about the program.
 */
export function printsConstants(replacement: string, recorded: string): boolean {
  const constant = (code: string) =>
    [...code.matchAll(/\bprint\((.*)\)/g)].some(
      ([, args = ""]) =>
        !/[A-Za-z_]/.test(
          args
            .replace(/"[^"{]*"|'[^'{]*'/g, "")
            .replace(/\b(?:sep|end)\s*=|\b(?:True|False|None)\b|\\n/g, ""),
        ),
    );
  return constant(replacement) && !constant(recorded);
}

/**
 * `code` with line `line` (from 1) replaced by `replacement`, which may hold several lines. The
 * replacement's lines lose the indentation they share, then take the old line's, so a line typed
 * as the listing shows it (indented) and one typed bare mean the same; lines indented further
 * than the first keep their extra indentation. Null when the code has no such line.
 */
export function replaceLine(code: string, line: number, replacement: string): string | null {
  const lines = code.split("\n");
  const count = code.replace(/\n$/, "").split("\n").length;
  if (line < 1 || line > count) return null;
  const old = lines[line - 1] ?? "";
  const indent = old.slice(0, old.length - old.trimStart().length);
  const added = replacement.replace(/\n+$/, "").split("\n");
  const shared = Math.min(
    ...added.filter((l) => l.trim() !== "").map((l) => l.length - l.trimStart().length),
  );
  const cut = Number.isFinite(shared) ? shared : 0;
  lines.splice(line - 1, 1, ...added.map((l) => (l.trim() === "" ? "" : indent + l.slice(cut))));
  return lines.join("\n");
}
