// The player's way through the curriculum: which rows of a subconcept are done, what opens, the
// step it is on, what Today points to next, and the ladder of a track. All of it follows from the
// attempt log (SubconceptCompletion, and SubconceptWork in the ladder snapshot), except the Learn
// rows marked read, which this computer keeps in localStorage, and the notes nudges, which last
// until the app closes. data/index.ts is the only importer.
import { z } from "zod";
import { CURRICULUM_MAP } from "../../../content/map";
import type { ItemRef, SubconceptCompletion, SubconceptWork } from "../../../shared/ipc";
import {
  DRILL_RR,
  MASTERY_RR,
  PRACTICE_RR,
  RECALL_RR,
  REIMPLEMENT_RR,
  TIERS,
  TRACKS,
} from "../../../shared/ladder";
import {
  type ItemContent,
  type LadderTier,
  type LadderView,
  type LoopStep,
  type NextStep,
  type PlayerStanding,
  SECTION_IDS,
  type SectionId,
  type SubconceptItem,
  type SubconceptPage,
  type SubconceptProgress,
  type SubconceptSection,
  type SubconceptView,
  type Tier,
  type Track,
} from "../../../shared/view-models";
import { stepLabel } from "../format";

/**
 * The most RR each kind of row pays (src/shared/ladder.ts). LeetCode problems have no rule yet and
 * show a placeholder; a review row shows what a next-day reimplementation pays (a spaced review
 * pays nothing and costs REVIEW_FAIL_RR on a fail).
 */
const ITEM_RR: Record<ItemContent["kind"], number> = {
  lesson: 0,
  visual: 0,
  reading: 0,
  drill: DRILL_RR,
  match: RECALL_RR + MASTERY_RR,
  problem: 4,
  exercise: PRACTICE_RR,
  question: PRACTICE_RR,
  review: REIMPLEMENT_RR,
};

/** The parts of progress that are not in the attempt log. */
export interface LocalProgress {
  /** Keys of the Learn rows marked read, by subconcept id. */
  read: Readonly<Record<string, readonly string[]>>;
  /** The section each subconcept's notes nudge is for, until the player acts on it. */
  nudges: Readonly<Record<string, SectionId>>;
}

const READ_KEY = "prepair.read";
const ReadSchema = z.record(z.string(), z.array(z.string()));

/** The Learn rows marked read on this computer; none when the saved value cannot be read. */
export function savedProgress(): LocalProgress {
  try {
    const read = ReadSchema.parse(JSON.parse(localStorage.getItem(READ_KEY) ?? "{}"));
    return { read, nudges: {} };
  } catch {
    return { read: {}, nudges: {} };
  }
}

/** The loop step each section stands for on the ladder and Today. */
const SECTION_STEP: Record<SectionId, LoopStep> = {
  learn: "primer",
  drills: "drills",
  recall: "recall",
  practice: "leetcode",
  review: "reimplement",
};

/** What the attempt log says, by subconcept id. */
export interface Logged {
  /** Which items are answered, for the subconcepts loaded so far. */
  completions: Readonly<Record<string, SubconceptCompletion>>;
  /** Every subconcept the player has worked on or mastered. */
  work: Readonly<Record<string, SubconceptWork>>;
}

/** The attempt log with the served pages loaded so far (null for one with no content file). */
export interface Loaded extends Logged {
  pages: Readonly<Record<string, SubconceptPage | null>>;
}

const refKey = (ref: ItemRef) => `${ref.section}/${ref.id}`;

/**
 * The page's sections with the player's progress, locks and notes nudge. A drill, exercise or
 * question row is done when the attempt log has an attempt with every part right, the recall match
 * when one was passed, and a Learn row when it was marked read. Nothing records a LeetCode problem
 * or a review row yet, so those are never done. A section is done when all its rows are, and a
 * section opens when the one before it is done, or once it is done itself.
 */
function sectionsOf(
  local: LocalProgress,
  page: SubconceptPage,
  loaded: Logged,
): SubconceptSection[] {
  const read = local.read[page.id] ?? [];
  const mastered = loaded.work[page.id]?.mastered ?? false;
  const logged = new Map(loaded.completions[page.id]?.items.map((i) => [refKey(i.ref), i]));
  const practiceTitle = page.sections.find((section) => section.id === "practice")?.title ?? "";
  const after =
    practiceTitle === "Question set" || practiceTitle === "Exercises"
      ? `the ${practiceTitle.toLowerCase()}`
      : practiceTitle;
  const opens: Record<SectionId, { needs: SectionId; text: string } | null> = {
    learn: null,
    drills: null,
    recall: { needs: "drills", text: "opens when drills are done" },
    practice: { needs: "recall", text: "opens after the recall match" },
    review: { needs: "practice", text: `opens after ${after}` },
  };
  const progressOn = (item: ItemContent): { done: boolean; score: string | null } => {
    switch (item.kind) {
      case "lesson":
      case "visual":
      case "reading":
        return { done: read.includes(item.key), score: null };
      case "drill":
      case "exercise":
      case "question": {
        const log = logged.get(refKey(item.ref));
        return {
          done: log?.completed ?? false,
          score: log && log.attempts > 0 ? `${Math.round(log.best * 100)}%` : null,
        };
      }
      case "match":
        return { done: mastered, score: null };
      case "problem":
      case "review":
        return { done: false, score: null };
    }
  };
  const withProgress = page.sections.map((section) => ({
    ...section,
    items: section.items.map((item) => ({ ...item, rr: ITEM_RR[item.kind], ...progressOn(item) })),
  }));
  const done = new Set(
    withProgress.filter((s) => s.items.every((item) => item.done)).map((s) => s.id),
  );
  return withProgress.map((section) => {
    const gate = opens[section.id];
    return {
      ...section,
      locked: gate && !done.has(gate.needs) && !done.has(section.id) ? gate.text : null,
      notesNudge: done.has(section.id) && local.nudges[page.id] === section.id,
    };
  });
}

/**
 * The row to do next on a subconcept's page, or null when none is left. Lessons come first until
 * the player starts on the drills, the drills and the recall match until a match is passed, and
 * then the practice and the review. Rows the app can follow come before LeetCode problems.
 */
export function nextItem(
  sections: readonly SubconceptSection[],
): { section: SubconceptSection; item: SubconceptItem } | null {
  const rows = (id: SectionId) => sections.find((section) => section.id === id)?.items ?? [];
  const mastered = rows("recall").some((item) => item.done);
  const started = rows("drills").some((item) => item.score !== null);
  const order: SectionId[] = mastered
    ? ["practice", "review"]
    : started
      ? ["drills", "recall"]
      : ["learn", "drills", "recall"];
  for (const id of order) {
    const section = sections.find((s) => s.id === id);
    const left = section?.items.filter((item) => !item.done) ?? [];
    const item = left.find((row) => row.kind !== "problem") ?? left[0];
    if (section && item) return { section, item };
  }
  return null;
}

/**
 * True when the player has mastered a subconcept and answered its exercises or questions, or
 * undefined until its completion has loaded. LeetCode problems do not count: nothing records them.
 * One found to have no content file has nothing to do.
 */
function finished(id: string, loaded: Loaded): boolean | undefined {
  if (loaded.pages[id] === null) return true;
  if (!loaded.work[id]?.mastered) return false;
  return loaded.completions[id]?.items
    .filter((item) => item.ref.section !== "drills")
    .every((item) => item.completed);
}

/** What Today points to: a subconcept, null when none is left, or the completions to load first. */
type Choice = { id: string | null } | { load: string[] };

/**
 * The subconcept to work on next. Each ranked track offers the unfinished ones of the player's
 * tier, or of the nearest tier below with any; the one worked on last comes first, and with none
 * under way, the first in the curriculum's order, DSA before system design.
 */
export function chooseNext(me: PlayerStanding, loaded: Loaded): Choice {
  const open: string[] = [];
  for (const track of TRACKS) {
    const standing = me.tracks[track];
    if (standing.state !== "ranked") continue;
    const map = CURRICULUM_MAP[track];
    for (let i = map.findIndex((t) => t.tier === standing.rank.tier); i >= 0; i--) {
      const ids = map[i]?.patterns.flatMap((pattern) => pattern.subconcepts.map((s) => s.id)) ?? [];
      const load = ids.filter((id) => finished(id, loaded) === undefined);
      if (load.length > 0) return { load };
      const left = ids.filter((id) => !finished(id, loaded));
      open.push(...left);
      if (left.length > 0) break;
    }
  }
  const lastAt = (id: string) => loaded.work[id]?.lastAt ?? 0;
  const latest = open.reduce<string | null>(
    (top, id) => (top === null || lastAt(id) > lastAt(top) ? id : top),
    null,
  );
  return { id: latest };
}

/** The next step of the subconcept on `view`, or null when nothing is left on it. */
export function nextStep(view: SubconceptView): NextStep | null {
  const next = nextItem(view.sections);
  if (!next) return null;
  const { section, item } = next;
  const step = SECTION_STEP[section.id];
  const left = section.items.filter((row) => !row.done && row.kind === item.kind);
  return {
    subconceptId: view.id,
    itemKey: item.key,
    subconcept: view.name,
    pattern: view.pattern,
    step,
    task:
      item.kind === "exercise"
        ? "Exercises"
        : item.kind === "question"
          ? "Question set"
          : stepLabel(step),
    rrUpTo: left.reduce((n, row) => n + row.rr, 0),
  };
}

/** The sections of a subconcept that are done, or null before its page has loaded. */
export function finishedSections(
  local: LocalProgress,
  id: string,
  loaded: Loaded,
): Set<SectionId> | null {
  const page = loaded.pages[id];
  if (!page) return null;
  const sections = sectionsOf(local, page, loaded);
  return new Set(sections.filter((s) => s.items.every((item) => item.done)).map((s) => s.id));
}

/** Subconcepts worked on and not mastered: their completion decides the step they are on. */
export function underWay(work: Loaded["work"]): string[] {
  return Object.keys(work).filter((id) => !work[id]?.mastered);
}

/** Where a subconcept stands on the Ladder, which has no pages to count lessons with. */
function progressOf(local: LocalProgress, id: string, loaded: Logged): SubconceptProgress {
  const work = loaded.work[id];
  if (work?.mastered) return { state: "mastered" };
  if (!work) return local.read[id] ? { state: "in-progress", step: "primer" } : { state: "new" };
  const drills = loaded.completions[id]?.items.filter((item) => item.ref.section === "drills");
  const drilled = drills?.every((item) => item.completed) ?? false;
  return { state: "in-progress", step: drilled ? "recall" : "drills" };
}

const TIER_BLURBS: Record<Track, Partial<Record<Tier, string>>> = {
  dsa: {
    bronze: "Python syntax, simple tracing",
    silver: "OOP, tracing across classes",
    gold: "Beginner algorithms, linked lists, tracing across files",
    platinum: "Recursion, trees, harder easies",
    diamond: "Simple mediums",
    master: "Most mediums",
    challenger: "Hards, and anything at speed",
  },
  "system-design": {
    gold: "REST APIs, threads vs processes",
    platinum: "Concurrency, multithreading, load balancing",
    diamond: "Building blocks combined into small designs",
    master: "Full standard design questions",
    challenger: "Senior-level design",
  },
};

/** The ladder of a track. Tiers below the current one and below `placedTier` were placed over. */
export function ladder(
  local: LocalProgress,
  loaded: Logged,
  me: PlayerStanding,
  partner: PlayerStanding | null,
  track: Track,
  placedTier: Tier,
): LadderView {
  const map = CURRICULUM_MAP[track];
  const own = me.tracks[track];
  const currentTier: Tier | null = own.state === "ranked" ? own.rank.tier : null;
  const currentIndex = map.findIndex((t) => t.tier === currentTier);
  const tiers = map.map(({ tier, patterns }, i): LadderTier => {
    const players = (partner ? [me, partner] : [me]).flatMap((player) => {
      const standing = player.tracks[track];
      return standing.state === "ranked" && standing.rank.tier === tier
        ? [{ name: player.name, character: player.character, rank: standing.rank }]
        : [];
    });
    return {
      tier,
      blurb: TIER_BLURBS[track][tier] ?? "",
      subconceptCount: patterns.reduce((n, pattern) => n + pattern.subconcepts.length, 0),
      state:
        i === currentIndex
          ? "current"
          : i > currentIndex
            ? "locked"
            : TIERS.indexOf(tier) < TIERS.indexOf(placedTier)
              ? "placed"
              : "cleared",
      players,
      patterns:
        i <= currentIndex
          ? patterns.map((pattern) => ({
              name: pattern.name,
              subconcepts: pattern.subconcepts.map(({ id, name }) => ({
                id,
                name,
                progress: progressOf(local, id, loaded),
              })),
            }))
          : [],
    };
  });
  return { track, tiers };
}

/** The subconcept page: rows from main, with the player's progress on them. */
export function subconceptView(
  local: LocalProgress,
  page: SubconceptPage,
  loaded: Logged,
): SubconceptView {
  const { sections: _rows, subskills, easyProblems: _easy, ...place } = page;
  const level = loaded.work[page.id]?.mastered ? 4 : 0;
  return {
    ...place,
    sections: sectionsOf(local, page, loaded),
    // Recall matches do not log a level per subskill yet: mastery shows as level 4 on each.
    subskills: subskills.map(({ title }) => ({ title, level })),
  };
}

/**
 * Nudges the player to update their notes for the last section that `before` did not have done
 * and the state now does. Called after anything that can finish a section.
 */
export function nudgeFinished(
  local: LocalProgress,
  id: string,
  before: Set<SectionId> | null,
  loaded: Loaded,
): LocalProgress {
  const now = finishedSections(local, id, loaded);
  if (!before || !now) return local;
  const section = SECTION_IDS.filter((s) => now.has(s) && !before.has(s)).at(-1);
  return section ? nudge(local, id, section) : local;
}

/** Asks the player to update their notes for a section of the subconcept. */
export function nudge(local: LocalProgress, id: string, section: SectionId): LocalProgress {
  return { ...local, nudges: { ...local.nudges, [id]: section } };
}

/** Marks a Learn row read. Finishing Learn this way nudges the player to update their notes. */
export function markRead(
  local: LocalProgress,
  id: string,
  key: string,
  loaded: Loaded,
): LocalProgress {
  const read = local.read[id] ?? [];
  if (read.includes(key)) return local;
  const next = { ...local, read: { ...local.read, [id]: [...read, key] } };
  localStorage.setItem(READ_KEY, JSON.stringify(next.read));
  return nudgeFinished(next, id, finishedSections(local, id, loaded), loaded);
}

/** Drops a subconcept's notes nudge, once the player has written notes or put it off. */
export function dismissNudge(local: LocalProgress, id: string): LocalProgress {
  const { [id]: _dropped, ...nudges } = local.nudges;
  return { ...local, nudges };
}

/** The content release the curriculum comes from. */
export const contentVersion = "2026.12.1";
