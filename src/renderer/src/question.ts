// The assistant's input box as text: the skill at its start ("/trace"), the notes mentioned in it
// ("@dsa/arrays/hash-tracking.md"), and what its menus offer at the cursor.
import { SKILL_NAMES, type SkillName, SkillNameSchema } from "../../ai-host/skills";
import type { AssistantQuestion } from "../../shared/ipc";
import type { NoteTree } from "../../shared/notes";
import { baseName } from "./notes";

/** A skill or a mentioned note in the text, from start up to end. */
export type Token = { start: number; end: number } & (
  | { kind: "skill"; skill: SkillName }
  | { kind: "note"; path: string }
);

/** Every note that can be mentioned: all but the generated index pages. */
export function mentionable(tree: NoteTree | null): string[] {
  const paths: string[] = [];
  const walk = (entries: NoteTree["children"]) => {
    for (const entry of entries) {
      if (entry.kind === "folder") walk(entry.children);
      else if (entry.name !== "index.md") paths.push(entry.path);
    }
  };
  walk(tree?.children ?? []);
  return paths;
}

/** The notes in `text` that are written as @path, out of the given paths, in order. */
export function mentionsIn(text: string, notes: readonly string[]): Token[] {
  const tokens: Token[] = [];
  for (const match of text.matchAll(/(?<![^\s(])@/g)) {
    const from = match.index + 1;
    // Names can hold spaces, so the longest path that fits is the one meant.
    const path = notes
      .filter(
        (note) => text.startsWith(note, from) && !/^[\w/-]/.test(text.slice(from + note.length)),
      )
      .reduce((best, note) => (note.length > best.length ? note : best), "");
    if (path) tokens.push({ kind: "note", path, start: match.index, end: from + path.length });
  }
  return tokens;
}

export function tokensIn(text: string, notes: readonly string[]): Token[] {
  const name = SkillNameSchema.safeParse(/^\/(\S+)/.exec(text)?.[1]);
  const skill: Token[] = name.success
    ? [{ kind: "skill", skill: name.data, start: 0, end: name.data.length + 1 }]
    : [];
  return [...skill, ...mentionsIn(text, notes)];
}

export function parseQuestion(text: string, notes: readonly string[]): AssistantQuestion {
  const tokens = tokensIn(text, notes);
  const skill = tokens.find((t) => t.kind === "skill");
  const paths = tokens.flatMap((t) => (t.kind === "note" ? [t.path] : []));
  return {
    text: text.slice(skill?.end ?? 0).trim(),
    skill: skill?.skill ?? null,
    notes: [...new Set(paths)],
  };
}

/** A question as it was typed: what copying it gives, and what goes back in the box. */
export function questionText({ skill, text }: AssistantQuestion): string {
  return skill ? `/${skill} ${text}`.trim() : text;
}

/** What the player is completing at the cursor: the text from start to the cursor, less its sign. */
export interface Completion {
  kind: "skill" | "note";
  start: number;
  query: string;
}

/** The menu to open at the cursor, or null. A finished skill or mention opens none. */
export function completionAt(
  text: string,
  caret: number,
  notes: readonly string[],
): Completion | null {
  const before = text.slice(0, caret);
  const skill = /^\/(\S*)$/.exec(before)?.[1];
  const note = /(?<![^\s(])@([^\s@]*)$/.exec(before);
  const found: Completion | null =
    skill !== undefined
      ? { kind: "skill", start: 0, query: skill }
      : note
        ? { kind: "note", start: note.index, query: note[1] ?? "" }
        : null;
  const done = tokensIn(text, notes).some((t) => t.start === found?.start && t.end === caret);
  return done ? null : found;
}

export function matchingSkills(query: string): SkillName[] {
  const q = query.toLowerCase();
  const rank = (name: string) => (name.startsWith(q) ? 0 : name.includes(q) ? 1 : 2);
  return SKILL_NAMES.filter((name) => rank(name) < 2).sort((a, b) => rank(a) - rank(b));
}

const MAX_NOTES = 50;

/** Notes for what was typed after "@", best first: name, then path. The page's own note wins ties. */
export function matchingNotes(notes: readonly string[], query: string, own?: string): string[] {
  const q = query.toLowerCase();
  const rank = (path: string): number => {
    const name = baseName(path).toLowerCase();
    if (name.startsWith(q)) return 0;
    // At the start of a later word of the name, then anywhere in it.
    if (name.split(/[^a-z0-9]+/).some((word) => word.startsWith(q))) return 1;
    if (name.includes(q)) return 2;
    if (path.toLowerCase().startsWith(q)) return 3;
    return path.toLowerCase().includes(q) ? 4 : 5;
  };
  return notes
    .map((path) => ({ path, rank: rank(path) }))
    .filter((note) => note.rank < 5)
    .sort((a, b) => a.rank - b.rank || Number(b.path === own) - Number(a.path === own))
    .slice(0, MAX_NOTES)
    .map((note) => note.path);
}
