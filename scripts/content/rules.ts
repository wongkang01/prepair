// Checks that need more than the schema: agreement with src/content/map.ts and CURRICULUM.md,
// references to other subconcepts, the links a content file may use, and authoring rules such as
// no em dashes, which the app does not need checked at runtime.
import { CURRICULUM_MAP } from "../../src/content/map";
import {
  contentPath,
  normaliseExact,
  type Subconcept,
  TIERS,
  type Tier,
  type Track,
} from "../../src/content/schema";
import { itemSeconds } from "../../src/drill-host/game";
import { contentItems } from "../../src/drill-host/items";
import type { Outline } from "./curriculum";
import type { Failure } from "./execution";
import { fieldPath } from "./load";
import { show } from "./views";

export interface MapEntry {
  id: string;
  name: string;
  track: Track;
  tier: Tier;
  pattern: string;
}

export function mapEntries(): MapEntry[] {
  const tracks: Track[] = ["dsa", "system-design"];
  return tracks.flatMap((track) =>
    CURRICULUM_MAP[track].flatMap(({ tier, patterns }) =>
      patterns.flatMap((pattern) =>
        pattern.subconcepts.map((s) => ({
          id: s.id,
          name: s.name,
          track,
          tier,
          pattern: pattern.name,
        })),
      ),
    ),
  );
}

/** The most seconds a scenario drill may be estimated to take: a game gives it a small slot. */
export const SCENARIO_MAX_SECONDS = 300;

/** Tiers in v1: DSA Bronze to Master, system design Gold to Master. */
export function inV1(entry: MapEntry): boolean {
  return entry.tier !== "challenger";
}

/** The same items, each as many times, in any order. */
function sameItems(a: readonly string[], b: readonly string[]): boolean {
  return show([...a].sort()) === show([...b].sort());
}

/** Every link a content file carries, with its title. */
function linksOf(s: Subconcept): { field: string; url: string; title: string }[] {
  const links = [
    ...s.primer.links.map((l, i) => ({ field: `primer.links[${i}]`, ...l })),
    ...s.primer.references.map((l, i) => ({ field: `primer.references[${i}]`, ...l })),
  ];
  if (s.track === "dsa") {
    links.push(...s.problems.map((p, i) => ({ field: `problems[${i}].url`, ...p })));
  } else {
    links.push(
      ...s.questions.design.map((d) => ({ field: `questions.design[${d.id}].link`, ...d.link })),
    );
  }
  return links;
}

/** The primer's prose limits. Code blocks do not count. */
export const PRIMER_MAX_WORDS = 220;
export const PRIMER_MAX_PARAGRAPHS = 5;

/** Words in the primer's text blocks, split on whitespace, so `x in seen` is three. */
export function primerWords(s: Subconcept): number {
  return s.primer.body
    .flatMap((b) => (b.kind === "text" ? b.text.split(/\s+/) : []))
    .filter((w) => w !== "").length;
}

/**
 * `buildsOn` and `followedBy` agree in both directions: B lists A in `followedBy` exactly when A
 * lists B in `buildsOn`. Ids with no content file yet, such as post-v1 subconcepts, are skipped.
 */
export function linkAgreement(s: Subconcept, all: ReadonlyMap<string, Subconcept>): Failure[] {
  const failures: Failure[] = [];
  s.buildsOn.forEach((id, i) => {
    const other = all.get(id);
    if (other && !other.followedBy.includes(s.id))
      failures.push({
        field: `buildsOn[${i}]`,
        message: `${other.code} does not list ${s.code} in followedBy`,
      });
  });
  s.followedBy.forEach((id, i) => {
    const other = all.get(id);
    if (other && !other.buildsOn.includes(s.id))
      failures.push({
        field: `followedBy[${i}]`,
        message: `${other.code} does not list ${s.code} in buildsOn`,
      });
  });
  for (const other of all.values()) {
    if (other.buildsOn.includes(s.id) && !s.followedBy.includes(other.id))
      failures.push({
        field: "followedBy",
        message: `${other.code} builds on ${s.code}, so list it here`,
      });
  }
  return failures;
}

/** The runs of three words in a statement, lower case, punctuation dropped. */
function shingles(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((w) => w !== "");
  const out = new Set<string>();
  for (let i = 0; i + 3 <= words.length; i++) out.add(words.slice(i, i + 3).join(" "));
  return out;
}

/**
 * Two trigger statements that share at least this share of their three-word runs (shared runs
 * over all distinct runs) are reported. It catches a statement pasted or lightly edited from
 * another, with its sentences reordered or a few words changed; it does not catch one reworded
 * or built on the same template with new nouns. Whether a statement tells its own story is
 * still for the author and the reviewer.
 */
export const STATEMENT_OVERLAP_LIMIT = 0.5;

/**
 * Trigger statements that repeat another statement, in the same file or another, compared once
 * over every subconcept given. Failures are keyed by the file they belong to; each statement of
 * a pair names the other.
 */
export function repeatedStatements(
  subconcepts: readonly { file: string; subconcept: Subconcept }[],
): Map<string, Failure[]> {
  const statements = subconcepts.flatMap(({ file, subconcept: s }) =>
    s.drills.flatMap((d) =>
      d.type === "trigger"
        ? d.statements.map((st, i) => ({
            file,
            field: `drills[${d.id}].statements[${i}]`,
            where: `${s.code} drills[${d.id}].statements[${i}]`,
            runs: shingles(st.text),
          }))
        : [],
    ),
  );
  const failures = new Map<string, Failure[]>();
  const report = (a: (typeof statements)[number], b: (typeof statements)[number]) => {
    const list = failures.get(a.file) ?? [];
    list.push({ field: a.field, message: `repeats ${b.where}; give it its own story` });
    failures.set(a.file, list);
  };
  statements.forEach((a, i) => {
    for (const b of statements.slice(i + 1)) {
      let shared = 0;
      for (const run of a.runs) if (b.runs.has(run)) shared += 1;
      const total = a.runs.size + b.runs.size - shared;
      if (total > 0 && shared / total >= STATEMENT_OVERLAP_LIMIT) {
        report(a, b);
        report(b, a);
      }
    }
  });
  return failures;
}

/**
 * Authoring rules the app does not depend on: no em dash or unfinished TODO anywhere, and no
 * `accept` entry that already matches its exact cell.
 */
export function authoringChecks(s: Subconcept): Failure[] {
  const failures: Failure[] = [];
  const walk = (value: unknown, path: (string | number)[]) => {
    if (typeof value === "string") {
      const field = fieldPath(s, path);
      if (value.includes("\u2014")) failures.push({ field, message: "contains an em dash" });
      if (value.startsWith("TODO")) failures.push({ field, message: "is still TODO" });
    } else if (Array.isArray(value)) {
      for (const [i, v] of value.entries()) walk(v, [...path, i]);
    } else if (value && typeof value === "object") {
      for (const [k, v] of Object.entries(value)) walk(v, [...path, k]);
    }
  };
  walk(s, []);
  if (s.track === "system-design") {
    for (const drill of s.drills) {
      if (drill.type === "trigger") continue;
      const key = drill.type === "implement" ? "answer" : "table";
      const table = drill.type === "implement" ? drill.answer : drill.table;
      table.rows.forEach((row, r) => {
        for (const [id, answers] of Object.entries(row.accept)) {
          if (table.columns.find((c) => c.id === id)?.marking !== "exact") continue;
          const cell = row.cells[id];
          const seen = new Set(cell === undefined ? [] : [normaliseExact(cell)]);
          for (const answer of answers) {
            if (seen.has(normaliseExact(answer))) {
              failures.push({
                field: `drills[${drill.id}].${key}.rows[${r}].accept.${id}`,
                message: `"${answer}" already matches: case, spacing and thousands commas do not count`,
              });
            }
            seen.add(normaliseExact(answer));
          }
        }
      });
    }
  }
  return failures;
}

export function ruleChecks(
  s: Subconcept,
  file: string,
  map: Map<string, MapEntry>,
  outlines: Map<string, Outline>,
): Failure[] {
  const failures: Failure[] = [];
  const fail = (field: string, message: string) => failures.push({ field, message });

  // The map.
  const entry = map.get(s.id);
  if (!entry) fail("id", `${s.id} is not in src/content/map.ts`);
  else {
    for (const key of ["name", "track", "tier", "pattern"] as const) {
      if (s[key] !== entry[key]) fail(key, `the map says ${show(entry[key])}`);
    }
    const path = contentPath(entry.track, entry.tier, entry.id);
    if (file !== path) fail("id", `this subconcept's file belongs at ${path}`);
  }
  const known = (field: string, id: string) => {
    if (!map.has(id)) fail(field, `${id} is not in src/content/map.ts`);
  };
  // What a subconcept builds on comes no later in the ladder; what follows it, no earlier.
  const order = (id: string) => TIERS.indexOf(map.get(id)?.tier ?? s.tier);
  const linked = (key: "buildsOn" | "followedBy", earlier: boolean) => {
    for (const [i, id] of s[key].entries()) {
      known(`${key}[${i}]`, id);
      const other = map.get(id);
      if (id === s.id) fail(`${key}[${i}]`, "names this subconcept");
      else if (other && other.track !== s.track)
        fail(`${key}[${i}]`, `${id} is on the other track`);
      else if (other && (earlier ? order(id) > order(s.id) : order(id) < order(s.id))) {
        fail(`${key}[${i}]`, `${id} is in ${other.tier}, ${earlier ? "above" : "below"} ${s.tier}`);
      }
    }
  };
  linked("buildsOn", true);
  linked("followedBy", false);
  for (const drill of s.drills) {
    if (drill.type !== "trigger") continue;
    for (const [i, st] of drill.statements.entries()) {
      known(`drills[${drill.id}].statements[${i}].subconcept`, st.subconcept);
    }
  }

  for (const item of contentItems(s)) {
    if (item.kind !== "code" || !item.scenario) continue;
    const seconds = itemSeconds(item);
    if (seconds > SCENARIO_MAX_SECONDS) {
      fail(
        `drills[${item.ref.id}]`,
        `a scenario drill is estimated at ${seconds} s and may take ${SCENARIO_MAX_SECONDS} s; ask for less code or split it`,
      );
    }
  }

  // The curriculum outline.
  const outline = outlines.get(s.code);
  if (!outline) {
    fail("code", `CURRICULUM.md has no outline headed "#### ${s.code} ..."`);
    return failures;
  }
  if (outline.contentId !== s.id)
    fail("code", `${s.code} has content id ${outline.contentId} in CURRICULUM.md`);
  if (outline.name !== s.name) fail("name", `CURRICULUM.md names ${s.code} "${outline.name}"`);
  if (outline.tier !== s.tier || outline.subtier !== s.subtier) {
    fail("subtier", `CURRICULUM.md puts ${s.code} in ${outline.tier} ${outline.subtier}`);
  }
  if (outline.subskills.length !== s.rubric.subskills.length) {
    fail(
      "rubric.subskills",
      `the outline has ${outline.subskills.length} subskills, the file has ${s.rubric.subskills.length}`,
    );
  }
  s.rubric.subskills.forEach((sub, i) => {
    const want = outline.subskills[i];
    if (want !== undefined && sub.statement !== want) {
      fail(
        `rubric.subskills[${sub.id}].statement`,
        `the outline's subskill ${i + 1} reads ${show(want)}; copy it word for word`,
      );
    }
  });
  if (show(s.triggers) !== show(outline.triggers)) {
    fail(
      "triggers",
      `the outline's triggers are ${show(outline.triggers)}; copy them in that order, without quotes`,
    );
  }
  const words = primerWords(s);
  if (words > PRIMER_MAX_WORDS) {
    fail("primer.body", `the prose has ${words} words; the limit is ${PRIMER_MAX_WORDS}`);
  }
  const paragraphs = s.primer.body.filter((b) => b.kind === "text").length;
  if (paragraphs > PRIMER_MAX_PARAGRAPHS) {
    fail("primer.body", `${paragraphs} text paragraphs; the limit is ${PRIMER_MAX_PARAGRAPHS}`);
  }
  if (
    !sameItems(
      outline.viewTypes,
      s.visualisation.views.map((v) => v.type),
    )
  ) {
    fail("visualisation.views", `the outline's views are ${outline.viewTypes.join(" + ")}`);
  }
  const primerUrls = s.primer.links.map((l) => l.url);
  if (outline.primerInApp && primerUrls.length > 0) {
    fail(
      "primer.links",
      "the outline says the primer is written in-app, so there are no primer links",
    );
  } else if (!sameItems(outline.primerUrls, primerUrls)) {
    fail("primer.links", `the outline's primer links are ${show(outline.primerUrls)}`);
  }
  if (
    !sameItems(
      outline.referenceUrls,
      s.primer.references.map((l) => l.url),
    )
  ) {
    fail("primer.references", `the outline's reference links are ${show(outline.referenceUrls)}`);
  }
  for (const link of linksOf(s)) {
    const titles = outline.urls.get(link.url);
    if (!titles) fail(link.field, `${link.url} is not a link the curriculum gives ${s.code}`);
    else if (!titles.has(link.title)) {
      fail(link.field, `the curriculum titles this link ${show([...titles].join(" or "))}`);
    }
  }

  if (s.track === "dsa") {
    if (outline.problems.length !== s.problems.length) {
      fail("problems", `the outline lists ${outline.problems.length} LeetCode problems`);
    }
    outline.problems.forEach((want, i) => {
      const got = s.problems[i];
      if (!got) return;
      for (const key of ["order", "number", "title", "url", "difficulty", "reason"] as const) {
        if (got[key] !== want[key])
          fail(`problems[${i}].${key}`, `the outline says ${show(want[key])}`);
      }
      if (!sameItems(got.lists, want.lists))
        fail(`problems[${i}].lists`, `the outline says ${show(want.lists)}`);
    });
    if (outline.exerciseCount !== s.exercises.length) {
      fail("exercises", `the outline's exercise set has ${outline.exerciseCount} items`);
    }
  } else {
    if (outline.structuredCount !== s.questions.structured.length) {
      fail(
        "questions.structured",
        `the outline lists ${outline.structuredCount} structured-response questions`,
      );
    }
    if (
      !sameItems(
        outline.designUrls,
        s.questions.design.map((d) => d.link.url),
      )
    ) {
      fail(
        "questions.design",
        `the outline's design questions link to ${show(outline.designUrls)}`,
      );
    }
  }
  return failures;
}
