// What each renderer screen needs, independent of where the data comes from.
// The renderer fills these (src/renderer/src/data) from page content main serves, the drill
// engine's attempt log, and the ladder snapshot main derives and syncs (src/main/ladder.ts).
// Pure types: no runtime imports.
import type { LoopStepName } from "../ai-host/types";
import type { Tier, Track } from "../content/schema";
import type { ItemRef } from "../drill-host/types";

export type { Tier, Track };

/** Subtiers run 1 to 3, 1 the lowest. */
export type Subtier = 1 | 2 | 3;

export interface Rank {
  tier: Tier;
  subtier: Subtier;
}

/** A rank inside one track, with RR from 0 to 100. */
export interface TrackRank extends Rank {
  rr: number;
}

export type CharacterId = "crab" | "turtle";

export interface PlayerIdentity {
  name: string;
  character: CharacterId;
}

export type TrackStanding =
  | {
      state: "ranked";
      rank: TrackRank;
      /** RR gained or lost today. */
      rrToday: number;
      /**
       * Days until the next weekly drop (a week with no ranked work drops one subtier; a rank
       * defence game holds the rank), or null when none is near.
       */
      defenceInDays: number | null;
    }
  /** System design opens once DSA reaches this rank. */
  | { state: "locked"; opensAt: Rank };

export interface OverallStanding {
  rank: Rank;
  /** Overall rank is capped at one tier above the weakest active track. */
  cap: { tier: Tier; by: Track } | null;
}

export interface PlayerStanding extends PlayerIdentity {
  tracks: Record<Track, TrackStanding>;
  overall: OverallStanding;
  subconceptsMastered: number;
  reviewStreakDays: number;
}

/** The seven steps of the subconcept loop, in order. */
export const LOOP_STEPS = [
  "primer",
  "drills",
  "notes",
  "recall",
  "leetcode",
  "reimplement",
  "review",
] as const satisfies readonly LoopStepName[];

export type LoopStep = (typeof LOOP_STEPS)[number];

export type ActivityEvent =
  /** A drill, exercise or question answered all right for the first time. */
  | { kind: "solved"; subconcept: string; item: "drill" | "exercise" | "question"; rr: number }
  /** A recall match that paid RR without passing. A pass is "mastered". */
  | { kind: "recall"; subconcept: string; percent: number; rr: number }
  | { kind: "mastered"; subconcept: string; rr: number }
  | { kind: "review-passed" }
  /** `rr` is what the failed review cost. */
  | { kind: "review-failed"; rr: number }
  /** A next-day reimplementation that paid RR. */
  | { kind: "reimplemented"; subconcept: string; rr: number }
  /**
   * A finished placement probe, promotion game or rank defence: its score, whether it passed,
   * the RR it cost (negative or 0) and the rank it left.
   */
  | {
      kind: "game";
      game: "placement" | "promotion" | "defence";
      track: Track;
      tier: Tier;
      percent: number;
      passed: boolean;
      rr: number;
      rank: Rank;
    }
  | { kind: "rank-reached"; track: Track; rank: Rank }
  /**
   * A week with no ranked work in the track dropped the player one subtier, to `rank`. `at` is
   * when the week ended, which is also the activity item's time.
   */
  | { kind: "rank-dropped"; track: Track; rank: Rank; at: number }
  | { kind: "streak"; days: number };

export interface ActivityItem {
  id: string;
  actor: "me" | "partner";
  /** Epoch milliseconds. */
  at: number;
  event: ActivityEvent;
}

/** Work that is due now: next-day reimplementations and spaced reviews. */
export type DueItem =
  | { id: string; kind: "reimplement"; problem: string; rrUpTo: number }
  | { id: string; kind: "review"; fromTier: Tier; rrOnFail: number };

/** The next thing to do in the subconcept Today points to. */
export interface NextStep {
  subconceptId: string;
  /** The row it opens. */
  itemKey: string;
  subconcept: string;
  pattern: string;
  step: LoopStep;
  /** What the step is called: "Subproblem drills", "Exercises". */
  task: string;
  /** What finishing the step pays; 0 for reading. */
  rrUpTo: number;
}

/** The two players and the sidebar badge. The partner is null until the player is paired. */
export interface ShellView {
  me: PlayerStanding;
  partner: PlayerStanding | null;
  dueCount: number;
}

export interface TodayView {
  me: PlayerStanding;
  /** Null until the player is paired. */
  partner: PlayerStanding | null;
  due: DueItem[];
  /** Null when nothing is left to do, undefined while it loads. */
  next: NextStep | null | undefined;
  /** The partner's recent activity, newest first. */
  partnerActivity: ActivityItem[];
}

export type SubconceptProgress =
  { state: "new" } | { state: "in-progress"; step: LoopStep } | { state: "mastered" };

export interface LadderSubconcept {
  id: string;
  name: string;
  progress: SubconceptProgress;
}

export interface LadderPattern {
  name: string;
  subconcepts: LadderSubconcept[];
}

export interface LadderTier {
  tier: Tier;
  blurb: string;
  subconceptCount: number;
  /** "placed" means placement put the player above this tier. */
  state: "locked" | "current" | "cleared" | "placed";
  /** Players whose rank in this track is in this tier. */
  players: (PlayerIdentity & { rank: Rank })[];
  /** Every subconcept of the tier, each one openable. Empty for a locked tier. */
  patterns: LadderPattern[];
}

export interface LadderView {
  track: Track;
  /** Lowest tier first. */
  tiers: LadderTier[];
}

/** One frame of the primer's array-and-set visualisation. */
export interface ArraySetFrame {
  /** 1-based line of the code to highlight. */
  line: number;
  caption: string;
  /** Index of the element under the pointer, or null before the loop. */
  pointer: number | null;
  set: number[];
  /** The set value the current check found, if any. */
  hit: number | null;
}

export interface ArraySetViz {
  code: string[];
  arrayLabel: string;
  setLabel: string;
  array: number[];
  frames: ArraySetFrame[];
}

export interface LeetCodeProblem {
  number: number;
  title: string;
  url: string;
  difficulty: "easy" | "medium" | "hard";
}

export interface ReadingLink {
  title: string;
  url: string;
  /** Which part of the page to read, when not all of it. */
  note: string | null;
}

/** The page's five sections, in order. "practice" is LeetCode, the exercises or the question set. */
export const SECTION_IDS = ["learn", "drills", "recall", "practice", "review"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

interface ItemBase {
  /** Unique on the page, and the item's part of the route. */
  key: string;
  title: string;
  /** The row's kind column: "lesson", "trace", "easy" and so on. */
  label: string;
  /** What the row shows before it has a score, such as "2 min" or "14 steps". Can be empty. */
  meta: string;
}

/** A row of the page, as its content file defines it. */
export type ItemContent = ItemBase &
  (
    | {
        kind: "lesson";
        /** The primer paragraph after its first sentence, which is the title. Can be empty. */
        rest: string;
        /** The code blocks that follow the paragraph in the primer. */
        code: string[];
      }
    | { kind: "visual"; viz: ArraySetViz }
    | { kind: "reading"; links: ReadingLink[]; references: ReadingLink[] }
    | {
        /** A drill, exercise or question: played through the drill engine, which serves it. */
        kind: "drill" | "exercise" | "question";
        ref: ItemRef;
        /** Keys of the Learn rows that cover the item's subskills, in page order. */
        readFirst: string[];
      }
    | { kind: "match" }
    | { kind: "problem"; problem: LeetCodeProblem }
    | { kind: "review"; review: "reimplement" | "spaced" }
  );

/** A row with the player's progress on it. */
export type SubconceptItem = ItemContent & {
  rr: number;
  done: boolean;
  /** The best score of an attempted drill, exercise or question, such as "75%", or null to
   * show meta. */
  score: string | null;
};

/** A section's rows before progress is added. */
export interface PageSection {
  id: SectionId;
  title: string;
  items: ItemContent[];
}

/**
 * A subconcept page's public content, projected from its content file in main
 * (src/main/page.ts): lessons, the drawing, links, rows and subskill titles. Never answers;
 * drills, exercises and questions are rows only, and their public views come from the drill
 * engine.
 */
export interface SubconceptPage extends SubconceptPlace {
  sections: PageSection[];
  subskills: { id: string; title: string }[];
  /** Easy problems in the LeetCode set, which a recall match pass unlocks. */
  easyProblems: number;
}

export interface SubconceptSection {
  id: SectionId;
  title: string;
  items: SubconceptItem[];
  /** What opens the section, such as "opens when drills are done", or null when open. */
  locked: string | null;
  /** The section was just finished: a passive strip asks the player to update their notes. */
  notesNudge: boolean;
}

/** Where a subconcept sits in the curriculum. */
export interface SubconceptPlace {
  id: string;
  name: string;
  track: Track;
  tier: Tier;
  pattern: string;
}

export interface SubconceptView extends SubconceptPlace {
  sections: SubconceptSection[];
  /** Current level, 0 to 5, of each subskill. */
  subskills: { title: string; level: number }[];
}

export interface PairView {
  me: PlayerStanding;
  /** Null until the player is paired. */
  partner: PlayerStanding | null;
  /** Both players' activity, newest first. */
  activity: ActivityItem[];
  partnerNotes: { subconcept: string; body: string } | null;
}

/** What a finished recall match did to the player's rank. */
export interface RecallOutcome {
  track: Track;
  before: TrackRank;
  after: TrackRank;
  rrGained: number;
  passed: boolean;
  /** Easy problems in the LeetCode set the pass unlocked. */
  easyUnlocked: number;
}
