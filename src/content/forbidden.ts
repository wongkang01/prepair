// What a code task may forbid, and what the player reads after using it. Pure, with no imports,
// so the renderer can use it too.

/**
 * Keywords a code task may forbid. A forbidden word is one of these or a Python name: a built-in,
 * a function, a method or a module, such as `len`, `sort` or `Counter`.
 */
export const FORBIDDEN_KEYWORDS = ["if", "for", "while", "import"] as const;

/**
 * The sentence for the forbidden words a solution used. It says "built-in or method" because a
 * variable of the player's own may have the same name.
 */
export function forbiddenMessage(words: readonly string[]): string {
  const isKeyword = (word: string) => FORBIDDEN_KEYWORDS.some((k) => k === word);
  const quoted = (list: readonly string[]) => list.map((w) => `\`${w}\``).join(", ");
  const names = words.filter((w) => !isKeyword(w));
  const keywords = words.filter(isKeyword);
  const used = [
    ...(names.length > 0 ? [`the built-in or method ${quoted(names)}`] : []),
    ...(keywords.length > 0 ? [`the keyword ${quoted(keywords)}`] : []),
  ];
  return `Uses ${used.join(" and ")}, which the task forbids.`;
}
