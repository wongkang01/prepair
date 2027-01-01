// Ranked games built from existing content: which items a game is made of, chosen from a seed,
// and the oral defence. Pure (no Electron), so main (src/main/games.ts) builds games with it and
// scripts can check what each tier can hold.
import type { Program, Subconcept, Tier, Track } from "../content/schema";
import {
  CUMULATIVE_BELOW_SHARE,
  GAMES,
  type GameKind,
  type GamePart,
  type GamePartCategory,
  PART_WEIGHTS,
  PLACEMENT_MINUTES,
  TIERS,
} from "../shared/ladder";
import { type ContentItem, contentItems } from "./items";
import type { Answer, ItemRef } from "./types";

type ItemCategory = Exclude<GamePartCategory, "defence">;

/**
 * Which part of a game an item can be. DSA: traces and predicts trace, scenario drills are the
 * scenarios (category "trigger", the name logs keep), implement drills and code exercises are
 * coding problems. System design: request and timeline tables trace, multiple choice are the
 * scenarios, structured questions are the coding part. Written exercises, artefact tables and
 * design questions are not used.
 */
export function categoryOf(item: ContentItem): ItemCategory | null {
  switch (item.kind) {
    case "trace":
    case "predict":
      return "trace";
    case "table":
      return item.drill === "implement" ? null : "trace";
    case "multipleChoice":
      return "trigger";
    case "code":
      return item.scenario ? "trigger" : "coding";
    case "form":
      return item.ref.section === "structured" ? "coding" : null;
    case "written":
      return null;
  }
}

/** One item a game could use. */
export interface Candidate {
  subconcept: Subconcept;
  item: ContentItem;
  category: ItemCategory;
}

/** Every usable item of the subconcepts. DSA coding prefers exercises over implement drills. */
export function candidates(subconcepts: readonly Subconcept[]): Candidate[] {
  return subconcepts.flatMap((subconcept) =>
    contentItems(subconcept).flatMap((item) => {
      const category = categoryOf(item);
      return category ? [{ subconcept, item, category }] : [];
    }),
  );
}

const codeLines = (program: Program): string[] =>
  (typeof program === "string" ? [program] : program.map((file) => file.code))
    .flatMap((code) => code.split("\n"))
    .filter((line) => line.trim() !== "");

/** The lines of a code item's reference solution that its starter does not already give. */
const writtenLines = (item: Extract<ContentItem, { kind: "code" }>): number => {
  const starter = codeLines(item.starter);
  return codeLines(item.reference).filter((line) => !starter.includes(line)).length;
};

/**
 * Seconds a player at the item's level is expected to spend on it, from its size: the lines of
 * code to read or write and the answers to give. An estimate, not a measurement; placement
 * probes are sized with it (planGame), so a probe's work fits its time.
 */
export function itemSeconds(item: ContentItem): number {
  switch (item.kind) {
    case "trace":
      return 5 * codeLines(item.program).length + 30 * item.checkpoints.length;
    case "predict":
      return 5 * codeLines(item.program).length + 40 * (1 + item.followUps.length);
    case "multipleChoice":
      return 45;
    case "table": {
      // Reading the row, then a cell per column: a choice, an exact value or a sentence.
      const row = item.table.columns.reduce(
        (sum, column) =>
          sum + (column.marking === "choice" ? 10 : column.marking === "exact" ? 25 : 40),
        10,
      );
      return row * item.table.rows.length;
    }
    case "code": {
      // The starter is read; only the reference's other lines are written.
      return 90 + 5 * codeLines(item.starter).length + 25 * writtenLines(item);
    }
    case "form":
      return 60 + 75 * item.form.fields.length;
    case "written":
      return 120;
  }
}

/** How many answers a trace item asks for. */
export function answersIn(item: ContentItem): number {
  switch (item.kind) {
    case "trace":
      return item.checkpoints.length;
    case "predict":
      return 1 + item.followUps.length;
    case "table":
      return item.table.rows.length * item.table.columns.length;
    default:
      return 1;
  }
}

/**
 * The share of a placement probe's time its items are estimated to fill. The rest is left for
 * reading the prompts and moving between parts.
 */
export const PLACEMENT_FILL = 0.8;
/** The most of a placement probe's time its coding item may be estimated to take. */
const PLACEMENT_CODING_SHARE = 0.5;
/** A probe's slots after its first scenario and its coding item, repeated while anything fits. */
const PLACEMENT_SLOTS = ["trace", "trigger", "trace"] as const;

/**
 * The fewest scenarios a tier needs for its games to use them. With one or two, every game of the
 * tier would serve the same ones, so traces take their place.
 */
const MIN_SCENARIOS = 3;

/**
 * The fewest lines a placement probe's coding item asks for, where the tier has at least
 * MIN_SUBSTANTIAL such items: a one-line change says little about a tier.
 */
const MIN_CODING_LINES = 4;
const MIN_SUBSTANTIAL = 3;

/**
 * The fewest trace answers a game needs for its traces to carry their whole share. With one
 * question alone, one slip would cost that share and fail the game, so the coding item takes the
 * rest of it. A placement probe's first trace asks for this many answers where one still fits.
 */
const MIN_TRACE_ANSWERS = 3;
/**
 * A game's traces share their weight by the answers they ask for, up to this many: one question
 * does not count as much as a whole trace, and a long table does not count for everything.
 */
const MAX_TRACE_ANSWERS = 4;

/** A small seeded generator (mulberry32), so a game's items follow from its seed alone. */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Picks `n` candidates in seeded order, spreading them over subconcepts and subtiers: each pick
 * is the first one whose subconcept, then subtier, has been used least.
 */
function pick(pool: readonly Candidate[], n: number, next: () => number, used: Candidate[]) {
  const order = pool
    .map((c) => ({ c, r: next() }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.c);
  const chosen: Candidate[] = [];
  const taken = () => [...used, ...chosen];
  // Fewest picks from the same subconcept first, then from the same subtier.
  const crowding = (c: Candidate) =>
    taken().filter((x) => x.subconcept.id === c.subconcept.id).length * 1000 +
    taken().filter(
      (x) =>
        x.subconcept.tier === c.subconcept.tier && x.subconcept.subtier === c.subconcept.subtier,
    ).length;
  while (chosen.length < n) {
    const left = order.filter((c) => !taken().includes(c));
    const best = left.reduce<Candidate | null>(
      (top, c) => (top === null || crowding(c) < crowding(top) ? c : top),
      null,
    );
    if (!best) break;
    chosen.push(best);
  }
  return chosen;
}

/** A game's parts with their items, or why the content cannot fill it. */
export type Plan =
  { ok: true; parts: GamePart[]; items: (Candidate | null)[] } | { ok: false; why: string };

/**
 * The items of a `kind` game in a track's `tier`, chosen from `seed`. Promotion and defence games
 * hold the counts in GAMES and are cumulative, taking CUMULATIVE_BELOW_SHARE of their traces and
 * scenarios from the tiers below. The coding item comes from the tier (from below only when
 * the tier has none), and the oral defence is about it.
 *
 * A placement probe draws on the tier alone and is sized to its time (PLACEMENT_MINUTES) by
 * itemSeconds: a scenario first, so that it still has room, one coding item of at most
 * PLACEMENT_CODING_SHARE of the time, then traces and scenarios in the order of
 * PLACEMENT_SLOTS, each one that still fits, until one does not.
 * Every probe has a trace and a coding item: where none fits, the shortest is taken. Its coding
 * item asks for MIN_CODING_LINES where the tier has enough such items. Traces carry their whole
 * share only from MIN_TRACE_ANSWERS answers on, and multiple choice the scenarios' only from
 * MIN_SCENARIOS questions on, so one answer never decides a probe.
 *
 * A tier with fewer than MIN_SCENARIOS scenarios adds none of its own to a game: traces take
 * their places and their share of the score.
 */
export function planGame(
  kind: GameKind,
  track: Track,
  tier: Tier,
  seed: number,
  subconcepts: readonly Subconcept[],
): Plan {
  const level = TIERS.indexOf(tier);
  const all = candidates(
    subconcepts.filter(
      (s) =>
        s.track === track &&
        (kind === "placement" ? s.tier === tier : TIERS.indexOf(s.tier) <= level),
    ),
  );
  const own = all.filter((c) => c.subconcept.tier === tier);
  const inTier =
    own.filter((c) => c.category === "trigger").length < MIN_SCENARIOS
      ? own.filter((c) => c.category !== "trigger")
      : own;
  const below =
    kind === "placement" ? [] : all.filter((c) => TIERS.indexOf(c.subconcept.tier) < level);
  const next = random(seed);
  const used: Candidate[] = [];
  /** `n` items, `share` of them from below. Traces the tier lacks come from below too. */
  const take = (category: ItemCategory, n: number, share: number): Candidate[] => {
    const here = inTier.filter((c) => c.category === category);
    const under = below.filter((c) => c.category === category);
    const wantBelow = Math.min(under.length, Math.round(n * share));
    const fromBelow = pick(under, wantBelow, next, used);
    used.push(...fromBelow);
    const fromTier = pick(here, n - fromBelow.length, next, used);
    used.push(...fromTier);
    const short = category === "trace" ? n - fromBelow.length - fromTier.length : 0;
    const more = pick(under, short, next, used);
    used.push(...more);
    return [...fromTier, ...fromBelow, ...more];
  };
  const codingPool = (pool: readonly Candidate[]) => {
    const coding = pool.filter((c) => c.category === "coding");
    const exercises = coding.filter((c) => c.item.ref.section === "exercises");
    return exercises.length > 0 ? exercises : coding;
  };
  /**
   * A probe's items: a scenario, one coding item, then whatever still fits `seconds`.
   * Until a category has its first item, time for its shortest one is kept back.
   */
  const probe = (seconds: number): Record<ItemCategory, Candidate[]> => {
    const chosen: Record<ItemCategory, Candidate[]> = { trace: [], trigger: [], coding: [] };
    const coding = codingPool(inTier);
    const substantial = coding.filter(
      ({ item }) => item.kind !== "code" || writtenLines(item) >= MIN_CODING_LINES,
    );
    const traces = inTier.filter((c) => c.category === "trace");
    const pools = {
      coding: substantial.length >= MIN_SUBSTANTIAL ? substantial : coding,
      trace: traces,
      trigger: inTier.filter((c) => c.category === "trigger"),
    };
    const free = (category: ItemCategory) => pools[category].filter((c) => !used.includes(c));
    const shortest = (category: ItemCategory) =>
      free(category).reduce<Candidate | null>(
        (least, c) => (least && itemSeconds(least.item) <= itemSeconds(c.item) ? least : c),
        null,
      );
    let left = seconds;
    /** Adds one item that takes at most `most`; a category's first is its shortest if none does. */
    const add = (category: ItemCategory, most = left) => {
      const keptBack = (["trace", "trigger", "coding"] as const)
        .filter((other) => other !== category && chosen[other].length === 0)
        .reduce((sum, other) => {
          const least = shortest(other);
          return sum + (least ? itemSeconds(least.item) : 0);
        }, 0);
      const limit = Math.min(most, left - keptBack);
      const short = free(category).filter((c) => itemSeconds(c.item) <= limit);
      const longer = short.filter((c) => answersIn(c.item) >= MIN_TRACE_ANSWERS);
      const first = category === "trace" && chosen.trace.length === 0;
      const fits = first && longer.length > 0 ? longer : short;
      const fallback = chosen[category].length === 0 ? shortest(category) : null;
      const [item] = fits.length === 0 && fallback ? [fallback] : pick(fits, 1, next, used);
      if (!item) return false;
      used.push(item);
      chosen[category].push(item);
      left -= itemSeconds(item.item);
      return true;
    };
    add("trigger");
    add("coding", (seconds / PLACEMENT_FILL) * PLACEMENT_CODING_SHARE);
    // Slot after slot until a whole round of them finds nothing that fits.
    for (let slot = 0, misses = 0; misses < PLACEMENT_SLOTS.length; slot++) {
      const category = PLACEMENT_SLOTS[slot % PLACEMENT_SLOTS.length] ?? "trace";
      misses = add(category) ? 0 : misses + 1;
    }
    return chosen;
  };
  const planned = () => {
    if (kind === "placement") return probe(PLACEMENT_MINUTES[tier] * 60 * PLACEMENT_FILL);
    const { trace, trigger, coding } = GAMES[kind];
    const scenarios = take("trigger", trigger, CUMULATIVE_BELOW_SHARE);
    const pool = codingPool(inTier).length > 0 ? codingPool(inTier) : codingPool(below);
    return {
      trigger: scenarios,
      trace: take("trace", trace + trigger - scenarios.length, CUMULATIVE_BELOW_SHARE),
      coding: pick(pool, coding, next, used),
    };
  };
  const { trace: traces, trigger: scenarios, coding } = planned();
  const wanted =
    kind === "placement"
      ? { trace: 1, coding: 1 }
      : {
          trace: GAMES[kind].trace + GAMES[kind].trigger - scenarios.length,
          coding: GAMES[kind].coding,
        };
  const missing = [
    traces.length < wanted.trace ? `${wanted.trace - traces.length} trace` : null,
    coding.length < wanted.coding ? `${wanted.coding - coding.length} coding` : null,
  ].filter((x) => x !== null);
  if (missing.length > 0) {
    return { ok: false, why: `Not enough content for this game: ${missing.join(", ")} short` };
  }
  const items: (Candidate | null)[] = [...traces, ...scenarios, ...coding];
  /** What an item counts for among the items of its category. */
  const size = ({ category, item }: Candidate) =>
    category === "trace" ? Math.min(answersIn(item), MAX_TRACE_ANSWERS) : 1;
  const sizeOf = (category: ItemCategory) =>
    items.reduce((sum, x) => sum + (x?.category === category ? size(x) : 0), 0);
  // Scenarios keep their share for the places they fill; the rest of it goes to the traces.
  const places =
    kind !== "placement"
      ? GAMES[kind].trigger
      : scenarios[0]?.item.kind === "multipleChoice"
        ? MIN_SCENARIOS
        : 1;
  const filled = Math.min(scenarios.length / places, 1);
  const traceShare = PART_WEIGHTS.trace + PART_WEIGHTS.trigger * (1 - filled);
  const traced = Math.min(sizeOf("trace") / MIN_TRACE_ANSWERS, 1);
  const shares: Record<ItemCategory, number> = {
    trace: traceShare * traced,
    trigger: PART_WEIGHTS.trigger * filled,
    coding: PART_WEIGHTS.coding + traceShare * (1 - traced),
  };
  const parts: GamePart[] = items.flatMap((c) =>
    c
      ? [
          {
            category: c.category,
            subconceptId: c.subconcept.id,
            section: c.item.ref.section,
            itemId: c.item.ref.id,
            weight: (shares[c.category] * size(c)) / sizeOf(c.category),
          },
        ]
      : [],
  );
  if (kind !== "placement" && GAMES[kind].defence && coding.length > 0) {
    parts.push({ category: "defence", of: parts.length - 1, weight: PART_WEIGHTS.defence });
    items.push(null);
  }
  return { ok: true, parts, items };
}

/** The subskill ids an item is graded on, from its content entry. */
function itemSubskills(s: Subconcept, ref: ItemRef): string[] {
  if (s.track === "dsa") {
    const found =
      ref.section === "drills"
        ? s.drills.find((d) => d.id === ref.id)
        : s.exercises.find((e) => e.id === ref.id);
    return found?.subskills ?? [];
  }
  const structured = s.questions.structured.find((x) => x.id === ref.id);
  const form = s.questions.forms.find((f) => f.id === structured?.form);
  return form?.fields.flatMap((f) => f.subskills) ?? [];
}

/** The program or fields of a coding answer, as the judge reads it. */
function answerText(answer: Answer | null): string {
  if (!answer) return "(no answer)";
  if (answer.kind === "code") {
    return typeof answer.program === "string"
      ? answer.program
      : answer.program.map((f) => `# ${f.path}\n${f.code}`).join("\n\n");
  }
  if (answer.kind === "form") {
    return Object.entries(answer.fields)
      .map(([id, text]) => `${id}:\n${text}`)
      .join("\n\n");
  }
  return JSON.stringify(answer);
}

/** The subskills an item is graded on; all of its subconcept's when it names none. */
function testedSubskills({ subconcept, item }: Candidate) {
  const ids = new Set(itemSubskills(subconcept, item.ref));
  return subconcept.rubric.subskills.filter((x) => ids.size === 0 || ids.has(x.id));
}

/**
 * Questions on the skills a coding part tests, each with a strong answer, for the review of its
 * oral defence: the defence's own questions are about the player's code, so none has a recorded
 * answer.
 */
export const defenceExamples = (coding: Candidate): { question: string; answer: string }[] =>
  testedSubskills(coding).map((x) => ({ question: x.opening, answer: x.level4 }));

/**
 * The oral defence of a coding part, as a written item: the subconcept's defence questions, one
 * point each, answered about the player's own solution. With the coding answer (for the judge),
 * the prompt also carries the item, the player's answer to it, and what a full answer on the
 * subskills the item tests sounds like, as context for marking.
 */
export function defenceItem(
  coding: Candidate,
  codingPart: number,
  codingAnswer?: Answer | null,
): ContentItem {
  const s = coding.subconcept;
  const questions = s.defence.slice(0, 3);
  const asks = [
    `Defend your answer to part ${codingPart + 1} as you would to an interviewer, in writing.`,
    ...questions,
  ];
  return {
    ref: { section: "exercises", id: "oral-defence" },
    title: "Oral defence",
    prompt:
      codingAnswer === undefined
        ? asks
        : [
            `The coding item: ${coding.item.prompt.join(" ")}`,
            `The player's answer to it:\n${answerText(codingAnswer)}`,
            ...asks,
            "For context only, examples of full answers on the subskills this item tests. They are not requirements:",
            ...testedSubskills(coding).map((x) => `- ${x.statement} ${x.level4}`),
            "In the feedback, give the right answer to each question the player missed or got wrong, in one sentence each.",
          ],
    kind: "written",
    looksFor: questions.map(
      (q) => `A correct answer to ${q}, specific to the player's own solution.`,
    ),
  };
}

/** "Trace 2", "Scenarios 1", "Problem", "Oral defence": a part's title, with no label. */
export function partTitle(parts: readonly GamePart[], index: number): string {
  const part = parts[index];
  if (!part) return "";
  const names: Record<GamePartCategory, string> = {
    trace: "Trace",
    trigger: "Scenarios",
    coding: "Problem",
    defence: "Oral defence",
  };
  const same = parts.filter((p) => p.category === part.category);
  if (same.length === 1) return names[part.category];
  return `${names[part.category]} ${same.indexOf(part) + 1}`;
}
