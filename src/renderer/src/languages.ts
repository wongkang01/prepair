// The languages a fenced code block can be in. Loaded with the first block that names one
// (highlight.ts) or with the note editor; each grammar then loads on its own.
import type { LanguageDescription } from "@codemirror/language";
import { languages } from "@codemirror/language-data";

/** The language a fence names ("python", "py", "python3"), or null. Partial names match nothing. */
export function languageNamed(name: string): LanguageDescription | null {
  const key = name.toLowerCase().replace(/^python\d.*/, "python");
  // A fence's usual name for plain text, which is also a file extension of LaTeX.
  if (key === "text") return null;
  return languages.find((l) => l.alias.includes(key) || l.extensions.includes(key)) ?? null;
}
