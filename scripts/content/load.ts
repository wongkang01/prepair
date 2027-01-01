// Finds and loads content files for the checker and the step drafter.
import { existsSync } from "node:fs";
import { relative, resolve } from "node:path";
import type { z } from "zod";
import { type Subconcept, SubconceptSchema } from "../../src/content/schema";

export const ROOT = resolve(import.meta.dir, "../..");
export const CONTENT_GLOB = "src/content/subconcepts/**/*.ts";

/**
 * Content files named on the command line, or every content file. Repo-relative paths, with the
 * forward slashes of contentPath (src/content/schema.ts) on Windows too.
 */
export async function contentFiles(args: readonly string[]): Promise<string[]> {
  const found = args.map((a) => relative(ROOT, resolve(a)));
  if (args.length === 0) {
    for await (const file of new Bun.Glob(CONTENT_GLOB).scan({ cwd: ROOT })) found.push(file);
    found.sort();
  }
  return found.map((file) => file.replaceAll("\\", "/"));
}

export type Loaded =
  | { file: string; ok: true; raw: unknown; subconcept: Subconcept }
  | { file: string; ok: false; raw: unknown; problems: { field: string; message: string }[] };

/** A path like drills[first-repeat].checkpoints[1]: array items with an id are named by it. */
export function fieldPath(raw: unknown, path: readonly PropertyKey[]): string {
  let out = "";
  let node: unknown = raw;
  for (const key of path) {
    const next: unknown =
      node !== null && typeof node === "object" ? Reflect.get(node, key) : undefined;
    if (typeof key === "number") {
      const id = next !== null && typeof next === "object" ? Reflect.get(next, "id") : undefined;
      out += `[${typeof id === "string" ? id : key}]`;
    } else out += out ? `.${String(key)}` : String(key);
    node = next;
  }
  return out || "(file)";
}

function issues(raw: unknown, error: z.ZodError): { field: string; message: string }[] {
  return error.issues.map((issue) => ({
    field: fieldPath(raw, issue.path),
    message: issue.message,
  }));
}

/** Imports a content file and parses its default export. */
export async function loadContent(file: string): Promise<Loaded> {
  const path = resolve(ROOT, file);
  if (!existsSync(path)) {
    return {
      file,
      ok: false,
      raw: undefined,
      problems: [{ field: "(file)", message: "no such file" }],
    };
  }
  let raw: unknown;
  try {
    const module: unknown = await import(path);
    raw =
      module !== null && typeof module === "object" ? Reflect.get(module, "default") : undefined;
  } catch (e) {
    const message = `cannot be imported: ${e instanceof Error ? e.message : String(e)}`;
    return { file, ok: false, raw: undefined, problems: [{ field: "(file)", message }] };
  }
  if (raw === undefined) {
    return {
      file,
      ok: false,
      raw,
      problems: [{ field: "(file)", message: "has no default export" }],
    };
  }
  const parsed = SubconceptSchema.safeParse(raw);
  return parsed.success
    ? { file, ok: true, raw, subconcept: parsed.data }
    : { file, ok: false, raw, problems: issues(raw, parsed.error) };
}
