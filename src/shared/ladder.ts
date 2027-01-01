// The ladder rules: how attempts become RR, rank, mastery and activity.
// Pure, with no Node or Electron imports: the Convex functions (convex/attempts.ts) run it on
// every upload, and the app (src/main/ladder.ts) runs it over the local attempt log, so the player
// sees their own rank offline or unpaired and both agree once synced.
// Rank is a fold of applyAttempt over a player's attempts in upload order, never stored on its
// own, so the rules below can be retuned and replayed (internal.attempts.recompute) without
// losing history.
import { CURRICULUM_MAP } from "../content/map";
import type { TIERS as SCHEMA_TIERS } from "../content/schema";
import type { ItemRef } from "../drill-host/types";
import type {
  ActivityEvent,
  OverallStanding,
  PlayerIdentity,
  PlayerStanding,
  Rank,
  Subtier,
  Tier,
  Track,
  TrackRank,
} from "./view-models";

// Tunable constants. PLAN.md fixes none of these numbers except the game pass marks.

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
export const DAY_MS = 24 * HOUR;

/** Where a player starts in each track, until placement places them. */
export const START_RANK: Readonly<Record<Track, TrackRank>> = {
  dsa: { tier: "gold", subtier: 1, rr: 0 },
  "system-design": { tier: "gold", subtier: 1, rr: 0 },
};
/** First time a drill is answered all right. */
export const DRILL_RR = 2;
/** First time an exercise or question is answered all right. */
export const PRACTICE_RR = 4;
/** A recall match at 100 percent. A replay pays only what it adds over the best so far. */
export const RECALL_RR = 10;
/** Paid once, with the recall match that masters a subconcept. */
export const MASTERY_RR = 20;
/** A recall match at or above this masters its subconcept. */
export const RECALL_PASS_PERCENT = 60;
/** System design ranks, and counts towards overall rank, once DSA reaches this. */
export const SYSTEM_DESIGN_OPENS: Rank = { tier: "gold", subtier: 1 };
/** Players in a group. The data model allows N; the UI shows two. */
export const GROUP_SIZE = 2;

/** Paid once per exercise, the first time a next-day reimplementation passes. */
export const REIMPLEMENT_RR = 8;
/** A reimplementation is due from the calendar day after the first solve, for this many days. */
export const REIMPLEMENT_DUE_DAYS = 7;
/** Lost on a failed spaced review. A passed review pays nothing: it repeats mastered work. */
export const REVIEW_FAIL_RR = 8;
/**
 * Calendar days from mastery, or from the last review, until a subconcept's next spaced review.
 * A pass moves one step along; a fail starts again at the first.
 */
export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 14, 30, 60] as const;

/** A game passes above this percentage (placement probes, promotion and rank defence). */
export const PASS_PERCENT = 80;
/** A promotion game below this demotes one subtier; from here to PASS_PERCENT it costs RR. */
export const DEMOTE_BELOW_PERCENT = 40;
/** What a promotion game scoring 40 to 80 percent costs. */
export const PROMOTION_MISS_RR = 30;
/** No promotion game after a 40 to 80 percent result until this has passed. */
export const PROMOTION_COOLDOWN_MS = 24 * HOUR;
/**
 * A week of no ranked work in a track (no RR earned and no ranked game played there) drops the
 * player one subtier, and the clock starts again.
 */
export const WEEK_MS = 7 * DAY_MS;
/** The rank defence game opens this long before a weekly drop, to hold the rank in a quiet week. */
export const DEFENCE_WINDOW_MS = 2 * DAY_MS;
/** `defenceInDays` shows once the next weekly drop is this close. */
export const DEFENCE_WARN_DAYS = 3;
/** The RR held after a weekly drop, a failed rank defence or a promotion game below 40 percent. */
export const DEMOTION_RR = 50;
/**
 * The weekly clock starts no earlier than this, so logs from before weekly drops existed fold
 * exactly as they did.
 */
export const WEEK_CLOCK_FROM = Date.UTC(2026, 11, 16);
/**
 * From this start time on, passing a track's top placement probe places the player in subtier 3
 * of that tier, the ceiling of placement. Earlier passes fold to subtier 1, as they did.
 */
export const TOP_PLACEMENT_FROM = Date.UTC(2027, 0, 2);
/** The subtier that passing a track's top probe, started at `startedAt`, places the player in. */
export const topPlacementSubtier = (startedAt: number): 1 | 3 =>
  startedAt >= TOP_PLACEMENT_FROM ? 3 : 1;
/** A game's answers count if given by its deadline; its end may arrive this much later. */
export const GAME_GRACE_MS = 2 * MINUTE;

/**
 * Each category's share of a game's score, split evenly between its parts. Traces that stand in
 * for scenarios carry their share too (planGame).
 */
export const PART_WEIGHTS: Readonly<Record<GamePartCategory, number>> = {
  trace: 25,
  trigger: 25,
  coding: 30,
  defence: 20,
};

/**
 * What a promotion game and a rank defence hold and how long they run. `trace` items are traces
 * or predicts (system design: request and timeline tables), `trigger` items are scenario drills
 * (system design: multiple choice), with a trace in the place of each one the tiers cannot
 * supply, `coding` is an in-app problem with hidden tests (system design: a structured response),
 * and the defence is an oral defence of the coding answer, marked by the judge.
 */
export const GAMES: Readonly<
  Record<
    Exclude<GameKind, "placement">,
    { minutes: number; trace: number; trigger: number; coding: number; defence: boolean }
  >
> = {
  promotion: { minutes: 45, trace: 3, trigger: 2, coding: 1, defence: true },
  defence: { minutes: 25, trace: 2, trigger: 1, coding: 1, defence: true },
};
/**
 * How long a placement probe runs, by its tier: the lower tiers ask for less. A probe has no
 * fixed number of items: it holds one coding item and as many traces and scenarios as its
 * time is estimated to fit (planGame in src/drill-host/game.ts), and has no oral defence.
 */
export const PLACEMENT_MINUTES: Readonly<Record<Tier, number>> = {
  bronze: 12,
  silver: 15,
  gold: 20,
  platinum: 25,
  diamond: 30,
  master: 30,
  challenger: 30,
};
/** How long a game of `kind` in `tier` runs. */
export const gameMinutes = (kind: GameKind, tier: Tier): number =>
  kind === "placement" ? PLACEMENT_MINUTES[tier] : GAMES[kind].minutes;
/** The share of a promotion or defence game's traces and scenarios drawn from tiers below. */
export const CUMULATIVE_BELOW_SHARE = 0.4;

/** Placement probes in order: the tiers that have content, lowest first. */
export const PLACEMENT_TIERS: Readonly<Record<Track, readonly Tier[]>> = {
  dsa: ["bronze", "silver", "gold", "platinum", "diamond", "master"],
  "system-design": ["gold", "platinum", "diamond", "master"],
};

// Attempts

interface Stamp {
  /** Made by the client when the attempt happens, so an upload can be retried safely. */
  id: string;
  /** Epoch milliseconds on the player's clock. */
  at: number;
  /** A hash of the content the attempt was marked against. */
  contentVersion: string;
}

interface SubconceptStamp extends Stamp {
  subconceptId: string;
}

/** How the drill engine marked one item. */
interface Marks {
  section: ItemRef["section"];
  itemId: string;
  /** Credit over the parts that were marked. */
  got: number;
  of: number;
  /** Every part right. */
  correct: boolean;
  /** No part unmarked. */
  complete: boolean;
}

/** The three ranked games. A placement game is one probe of the placement ladder. */
export type GameKind = "placement" | "promotion" | "defence";
/** `trigger` parts are the scenarios: the category keeps its first name, which logs hold. */
export type GamePartCategory = "trace" | "trigger" | "coding" | "defence";

/**
 * One part of a game, as its start attempt records it: a content item, or the oral defence of
 * the coding part `of`. `weight` is its share of the score.
 */
export type GamePart =
  | {
      category: Exclude<GamePartCategory, "defence">;
      subconceptId: string;
      section: ItemRef["section"];
      itemId: string;
      weight: number;
    }
  | { category: "defence"; of: number; weight: number };

/** How one part was marked: credit over marked parts. `of` 0 means unmarked (no judge). */
export interface PartScore {
  got: number;
  of: number;
}

interface GameStamp extends Stamp {
  kind: GameKind;
  gameId: string;
  track: Track;
  tier: Tier;
}

/**
 * One attempt as the attempt log and the server keep it. A game is two attempts: its start (id
 * `gameId`) when it is served, and its end (id `${gameId}:end`) with every part's score.
 */
export type Attempt =
  /** A drill, exercise or question, marked by the drill engine (and the judge for free text). */
  | (SubconceptStamp & Marks & { kind: "item" })
  /** A recall match, graded by the judge. */
  | (SubconceptStamp & { kind: "recall"; percent: number; voided: boolean })
  /** A next-day reimplementation of an exercise, from a blank editor against its hidden tests. */
  | (SubconceptStamp & Marks & { kind: "reimplement" })
  /** A spaced review: a problem from a mastered subconcept, shown without its label. */
  | (SubconceptStamp & Marks & { kind: "review" })
  | (GameStamp & { phase: "start"; seed: number; durationMs: number; parts: GamePart[] })
  | (GameStamp & { phase: "end"; results: PartScore[] })
  /**
   * The player's answer to placement on offer in a track (0.2.1 on): "play" ahead of a probe the
   * old rule would refuse (see TrackGames.placementNext), "decline" to keep the rank held, and
   * "retake" (0.2.3 on) to have placement offered again from its first probe once it is finished
   * or declined.
   */
  | (Stamp & { kind: "placement-choice"; track: Track; choice: "play" | "decline" | "retake" });

export type GameAttempt = Extract<Attempt, { phase: "start" | "end" }>;

/** Attempt kinds PLAN.md has that the app does not play yet. */
export type PlannedAttemptKind = "leetcode";

export const isGameAttempt = (a: Attempt): a is GameAttempt =>
  a.kind === "placement" || a.kind === "promotion" || a.kind === "defence";

// Ranks

/** Lowest first. Kept here rather than imported, so the renderer can use this module without zod. */
export const TIERS = [
  "bronze",
  "silver",
  "gold",
  "platinum",
  "diamond",
  "master",
  "challenger",
] as const satisfies typeof SCHEMA_TIERS;

/** Positive when a is above b. */
export function compareRanks(a: Rank, b: Rank): number {
  return TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier) || a.subtier - b.subtier;
}

function subtierBelow(subtier: Subtier): Subtier {
  return subtier === 3 ? 2 : 1;
}

/** The tier above, or null for Challenger. */
export function tierAbove(tier: Tier): Tier | null {
  return TIERS[TIERS.indexOf(tier) + 1] ?? null;
}

/** The lowest tier of each track's curriculum: no rank goes below subtier 1 of it. */
const LOWEST_TIER: Record<Track, Tier> = {
  dsa: CURRICULUM_MAP.dsa[0]?.tier ?? "bronze",
  "system-design": CURRICULUM_MAP["system-design"][0]?.tier ?? "gold",
};

/**
 * Adds RR, moving up a subtier at 100 in subtiers 1 and 2; in subtier 3 RR stops at 100, since
 * the next tier needs a promotion game. A loss stops at 0, and a loss taken at 0 RR demotes one
 * subtier (to 0 RR), never below subtier 1 of the tier.
 */
export function addRr(rank: TrackRank, delta: number): TrackRank {
  if (delta < 0) {
    if (rank.rr > 0) return { ...rank, rr: Math.max(0, rank.rr + delta) };
    return { ...rank, subtier: subtierBelow(rank.subtier) };
  }
  let { subtier, rr } = rank;
  rr += delta;
  while (rr >= 100 && subtier < 3) {
    rr -= 100;
    subtier = subtier === 1 ? 2 : 3;
  }
  return { tier: rank.tier, subtier, rr: Math.min(100, rr) };
}

/**
 * One subtier down, holding DEMOTION_RR, from subtier 1 into subtier 3 of the tier below (a weekly
 * drop or a failed defence). Subtier 1 of the track's lowest tier stays as it is.
 */
export function demoteCrossing(track: Track, rank: TrackRank): TrackRank {
  if (rank.subtier > 1) return { ...rank, subtier: subtierBelow(rank.subtier), rr: DEMOTION_RR };
  const level = TIERS.indexOf(rank.tier);
  const below = TIERS[level - 1];
  if (!below || level <= TIERS.indexOf(LOWEST_TIER[track])) return rank;
  return { tier: below, subtier: 3, rr: DEMOTION_RR };
}

/** Why nothing ranked happens in system design before systemDesignOpen. */
export const SYSTEM_DESIGN_CLOSED = "System design opens at DSA Gold 1";

export function systemDesignOpen(dsa: Rank): boolean {
  return compareRanks(dsa, SYSTEM_DESIGN_OPENS) >= 0;
}

const rankOf = ({ tier, subtier }: Rank): Rank => ({ tier, subtier });

/**
 * The highest rank among active tracks, capped at subtier 3 of the tier above the weakest one.
 * System design is active once DSA reaches SYSTEM_DESIGN_OPENS.
 */
export function overallStanding(ranks: Readonly<Record<Track, TrackRank>>): OverallStanding {
  const active: Track[] = systemDesignOpen(ranks.dsa) ? ["dsa", "system-design"] : ["dsa"];
  const sorted = active.toSorted((a, b) => compareRanks(ranks[b], ranks[a]));
  const highest = ranks[sorted[0] ?? "dsa"];
  const weakest = sorted.at(-1) ?? "dsa";
  if (active.length < 2) return { rank: rankOf(highest), cap: null };
  const capTier: Tier =
    TIERS[Math.min(TIERS.indexOf(ranks[weakest].tier) + 1, TIERS.length - 1)] ?? "challenger";
  const cap: Rank = { tier: capTier, subtier: 3 };
  return {
    rank: compareRanks(highest, cap) > 0 ? cap : rankOf(highest),
    cap: { tier: capTier, by: weakest },
  };
}

// The fold

/** A game from its start attempt until its end (or until it runs out and something follows). */
export interface OpenGame {
  id: string;
  kind: GameKind;
  tier: Tier;
  startedAt: number;
  endsAt: number;
  parts: GamePart[];
}

/** What a track's games depend on. */
export interface TrackGames {
  /**
   * When the track's weekly clock started: its last ranked work (RR earned, or a ranked game
   * ended) or its last weekly drop. Null before any ranked work: nothing drops.
   */
  weekFrom: number | null;
  /** No promotion game before this. */
  cooldownUntil: number;
  /**
   * The probe placement offers next, until the player has finished placement in the track (a
   * probe failed, or the top one passed) or declined it. Other attempts in the track leave it,
   * and a "retake" choice sets it to the first probe again.
   */
  placementOffer: Tier | null;
  /**
   * The probe a placement start is accepted at. Any other attempt in the track clears it, the rule
   * logs from before 0.2.1 were written under, so they fold as they did; a "play" choice sets it
   * to placementOffer again.
   */
  placementNext: Tier | null;
  /** The tier placement (or the start rank) put the player in: tiers below were not cleared. */
  placedTier: Tier;
  open: OpenGame | null;
}

/** What a player's attempts add up to. Arrays, so it stores as it is in Convex. */
export interface LadderState {
  ranks: Record<Track, TrackRank>;
  /** Items answered all right and exercises reimplemented, as paidKey gives them. */
  solved: string[];
  /** The best recall RR paid so far, by subconcept id. */
  recallPaid: Record<string, number>;
  /** Mastered subconcept ids, in the order they were mastered. */
  mastered: string[];
  games: Record<Track, TrackGames>;
}

/**
 * One track's rank as Convex stores and sends it. Convex object keys must be identifiers, and
 * records cannot have literal keys, so track ranks are stored as a list.
 */
export interface StoredTrackRank extends TrackRank {
  track: Track;
}

/** TrackGames as Convex stores it. */
export interface StoredTrackGames extends TrackGames {
  track: Track;
}

/** Both tracks, DSA first. */
export const TRACKS = Object.keys(START_RANK) as Track[];

export function storeRanks(ranks: Readonly<Record<Track, TrackRank>>): StoredTrackRank[] {
  return TRACKS.map((track) => ({ track, ...ranks[track] }));
}

export function loadRanks(stored: readonly StoredTrackRank[]): Record<Track, TrackRank> {
  const ranks = { ...START_RANK };
  for (const { track, ...rank } of stored) ranks[track] = rank;
  return ranks;
}

export function storeGames(games: Readonly<Record<Track, TrackGames>>): StoredTrackGames[] {
  return TRACKS.map((track) => ({ track, ...games[track] }));
}

export function loadGames(stored: readonly StoredTrackGames[]): Record<Track, TrackGames> {
  const games = initialGames();
  for (const { track, ...state } of stored) games[track] = state;
  return games;
}

function initialGames(): Record<Track, TrackGames> {
  const one = (track: Track): TrackGames => ({
    weekFrom: null,
    cooldownUntil: 0,
    placementOffer: PLACEMENT_TIERS[track][0] ?? null,
    placementNext: PLACEMENT_TIERS[track][0] ?? null,
    placedTier: START_RANK[track].tier,
    open: null,
  });
  return { dsa: one("dsa"), "system-design": one("system-design") };
}

export function initialLadder(): LadderState {
  return {
    ranks: { ...START_RANK },
    solved: [],
    recallPaid: {},
    mastered: [],
    games: initialGames(),
  };
}

/** Width of one recent-RR bucket. Every IANA timezone offset is a multiple of 15 minutes. */
export const RR_BUCKET_MS = 15 * 60_000;
/** How far back recent-RR buckets are kept: covers "today" in every timezone. */
export const RR_BUCKET_WINDOW_MS = 48 * 3_600_000;

/** RR earned in one 15-minute window, per track. Stored on standings so pairs.view skips attempts. */
export interface RecentRrBucket {
  /** Math.floor(epochMs / RR_BUCKET_MS). */
  bucket: number;
  dsa: number;
  systemDesign: number;
}

/** Adds `rr` to the 15-minute bucket of `at` and drops buckets older than 48 hours before `now`. */
export function recordRecentRr(
  buckets: readonly RecentRrBucket[],
  at: number,
  track: Track,
  rr: number,
  now: number,
): RecentRrBucket[] {
  const minBucket = Math.floor((now - RR_BUCKET_WINDOW_MS) / RR_BUCKET_MS);
  const bucket = Math.floor(at / RR_BUCKET_MS);
  const kept = buckets.filter((b) => b.bucket >= minBucket);
  if (bucket < minBucket || rr === 0) return kept;
  const index = kept.findIndex((b) => b.bucket === bucket);
  if (index >= 0) {
    const current = kept[index];
    if (!current) return kept;
    return kept.with(index, {
      bucket,
      dsa: current.dsa + (track === "dsa" ? rr : 0),
      systemDesign: current.systemDesign + (track === "system-design" ? rr : 0),
    });
  }
  return [
    ...kept,
    {
      bucket,
      dsa: track === "dsa" ? rr : 0,
      systemDesign: track === "system-design" ? rr : 0,
    },
  ];
}

/**
 * Sums RR per track from buckets at or after `since`. Exact when `since` is on a 15-minute
 * boundary, which local midnight is in every IANA timezone.
 */
export function rrSinceBuckets(
  buckets: readonly RecentRrBucket[],
  since: number,
): Record<Track, number> {
  const minBucket = Math.ceil(since / RR_BUCKET_MS);
  const total: Record<Track, number> = { dsa: 0, "system-design": 0 };
  for (const b of buckets) {
    if (b.bucket >= minBucket) {
      total.dsa += b.dsa;
      total["system-design"] += b.systemDesign;
    }
  }
  return total;
}

/** The key a solved item attempt occupies in LadderState.solved and the solvedItems table. */
export function solvedItemKey(attempt: Extract<Attempt, { kind: "item" }>): string {
  return `${attempt.subconceptId}/${attempt.section}/${attempt.itemId}`;
}

/**
 * The key in LadderState.solved (and the solvedItems table) an attempt would pay against: an item
 * answered all right, or an exercise reimplemented. Null for attempts that pay no such key.
 */
export function paidKey(attempt: Attempt): string | null {
  if (attempt.kind === "item" && attempt.correct) return solvedItemKey(attempt);
  if (attempt.kind === "reimplement" && attempt.correct) {
    return `reimplement:${attempt.subconceptId}/${attempt.section}/${attempt.itemId}`;
  }
  return null;
}

/** When an event happened: a weekly drop at the end of its week, anything else with its attempt. */
export function eventAt(event: ActivityEvent, attemptAt: number): number {
  return event.kind === "rank-dropped" ? event.at : attemptAt;
}

/** What one attempt did. */
export interface Applied {
  state: LadderState;
  /** The attempt's track, or null for a subconcept this build's curriculum does not list. */
  track: Track | null;
  /** RR gained, or lost when negative. */
  rr: number;
  events: ActivityEvent[];
}

const places = new Map(
  (Object.keys(CURRICULUM_MAP) as Track[]).flatMap((track) =>
    CURRICULUM_MAP[track].flatMap(({ patterns }) =>
      patterns.flatMap((pattern) =>
        pattern.subconcepts.map((s) => [s.id, { track, name: s.name }] as const),
      ),
    ),
  ),
);

/** The track and name of a subconcept this build's curriculum lists. */
export function placeOf(subconceptId: string): { track: Track; name: string } | null {
  return places.get(subconceptId) ?? null;
}

const itemKind = (section: ItemRef["section"]) =>
  section === "drills" ? "drill" : section === "exercises" ? "exercise" : "question";

/**
 * When a track's weekly clock started, as decay sees it: a game in progress counts as ranked work
 * at its deadline, so nothing drops while it runs.
 */
export function weekClock(games: TrackGames): number | null {
  if (games.open) return games.open.endsAt;
  return games.weekFrom === null ? null : Math.max(games.weekFrom, WEEK_CLOCK_FROM);
}

/** When a track's next weekly drop happens, or null before any ranked work. */
export function nextDropAt(games: TrackGames): number | null {
  const clock = weekClock(games);
  return clock === null ? null : clock + WEEK_MS;
}

/** A weekly drop: when the week ended, and the rank it left. */
export interface WeeklyDrop {
  track: Track;
  at: number;
  rank: Rank;
}

/**
 * The weekly drops in a track from its clock up to `until`: one subtier per whole week with no
 * ranked work, each restarting the clock. Returns the rank and clock after them.
 */
export function weeklyDrops(
  track: Track,
  rank: TrackRank,
  clock: number | null,
  until: number,
): { rank: TrackRank; clock: number | null; drops: WeeklyDrop[] } {
  if (clock === null || until - clock < WEEK_MS) return { rank, clock, drops: [] };
  const weeks = Math.floor((until - clock) / WEEK_MS);
  const drops: WeeklyDrop[] = [];
  let now = rank;
  for (let week = 1; week <= weeks; week++) {
    const next = demoteCrossing(track, now);
    // At the lowest rank the remaining weeks change nothing.
    if (next === now) break;
    now = next;
    drops.push({ track, at: clock + week * WEEK_MS, rank: rankOf(now) });
  }
  return { rank: now, clock: clock + weeks * WEEK_MS, drops };
}

/**
 * The state as it stands at `at` without a new attempt: every track's weekly drops applied. A
 * game in progress is left open (src/main/games.ts finishes one that ran out). For display; the
 * fold applies the same drops when the next attempt arrives.
 */
export function ladderAt(
  state: LadderState,
  at: number,
): { state: LadderState; drops: WeeklyDrop[] } {
  let next = state;
  const drops: WeeklyDrop[] = [];
  for (const track of TRACKS) {
    const games = next.games[track];
    if (games.open) continue;
    const decayed = weeklyDrops(track, next.ranks[track], weekClock(games), at);
    if (decayed.drops.length === 0) continue;
    drops.push(...decayed.drops);
    next = withGames({ ...next, ranks: { ...next.ranks, [track]: decayed.rank } }, track, {
      weekFrom: decayed.clock,
    });
  }
  return { state: next, drops };
}

/** Why a game cannot start in the track at `at`, or null when it can. */
export function gameBlocked(
  state: LadderState,
  track: Track,
  kind: GameKind,
  tier: Tier,
  at: number,
): string | null {
  const games = state.games[track];
  const rank = state.ranks[track];
  if (games.open) return "A game is already in progress in this track";
  if (track === "system-design" && !systemDesignOpen(state.ranks.dsa)) {
    return SYSTEM_DESIGN_CLOSED;
  }
  switch (kind) {
    case "placement":
      return games.placementNext === tier ? null : "Placement is not offered at this tier";
    case "promotion":
      if (rank.tier !== tier || rank.subtier !== 3 || rank.rr < 100) {
        return "The promotion game opens at 100 RR in subtier 3";
      }
      if (!tierAbove(tier)) return "There is no tier above";
      if (at < games.cooldownUntil) return "The promotion game is cooling down";
      return null;
    case "defence": {
      const dropAt = nextDropAt(games);
      if (dropAt === null) return "There is no weekly drop to defend against yet";
      if (at < dropAt - DEFENCE_WINDOW_MS) return "The rank defence opens two days before the drop";
      return rank.tier === tier ? null : "The defence is for the tier held";
    }
  }
}

/** A game's score: its parts' credit by weight, unmarked parts left out, to one decimal. */
export function gamePercent(parts: readonly GamePart[], results: readonly PartScore[]): number {
  let got = 0;
  let of = 0;
  for (const [i, part] of parts.entries()) {
    const score = results[i] ?? { got: 0, of: 1 };
    if (score.of <= 0) continue;
    got += (part.weight * Math.max(0, Math.min(score.got, score.of))) / score.of;
    of += part.weight;
  }
  return of > 0 ? Math.round((1000 * got) / of) / 10 : 0;
}

const nothing = (state: LadderState, track: Track | null): Applied => ({
  state,
  track,
  rr: 0,
  events: [],
});

function withGames(state: LadderState, track: Track, games: Partial<TrackGames>): LadderState {
  return { ...state, games: { ...state.games, [track]: { ...state.games[track], ...games } } };
}

/** What a finished game does to the track: its rank, RR, cooldown and placement. */
function endGame(
  state: LadderState,
  track: Track,
  open: OpenGame,
  results: readonly PartScore[],
  at: number,
): Applied {
  const percent = gamePercent(open.parts, results);
  const passed = percent > PASS_PERCENT;
  const before = state.ranks[track];
  const finishedAt = Math.min(at, open.endsAt);
  // Every ranked game, whatever its result, is the week's ranked work.
  const games: Partial<TrackGames> = { open: null, weekFrom: finishedAt };
  let after = before;
  let rr = 0;
  switch (open.kind) {
    case "placement": {
      const order = PLACEMENT_TIERS[track];
      const next = order[order.indexOf(open.tier) + 1] ?? null;
      const placed = passed ? (next ?? open.tier) : open.tier;
      const top = passed && next === null;
      // The result replaces the rank held, whatever it was.
      after = { tier: placed, subtier: top ? topPlacementSubtier(open.startedAt) : 1, rr: 0 };
      games.placementOffer = passed ? next : null;
      games.placementNext = games.placementOffer;
      games.placedTier = placed;
      break;
    }
    case "promotion": {
      const above = tierAbove(open.tier);
      if (passed && above) after = { tier: above, subtier: 1, rr: 0 };
      else if (percent >= DEMOTE_BELOW_PERCENT) {
        rr = -PROMOTION_MISS_RR;
        after = addRr(before, rr);
        games.cooldownUntil = finishedAt + PROMOTION_COOLDOWN_MS;
      } else after = { ...before, subtier: subtierBelow(before.subtier), rr: DEMOTION_RR };
      break;
    }
    case "defence":
      if (!passed) after = demoteCrossing(track, before);
      break;
  }
  const event: ActivityEvent = {
    kind: "game",
    game: open.kind,
    track,
    tier: open.tier,
    percent,
    passed,
    rr,
    rank: rankOf(after),
  };
  const reached: ActivityEvent[] =
    open.kind === "promotion" && compareRanks(after, before) > 0
      ? [{ kind: "rank-reached", track, rank: rankOf(after) }]
      : [];
  return {
    state: withGames({ ...state, ranks: { ...state.ranks, [track]: after } }, track, games),
    track,
    rr,
    events: [event, ...reached],
  };
}

/** One game attempt: a start opens the game if it may start, an end scores the open game. */
function applyGame(state: LadderState, attempt: GameAttempt): Applied {
  const { track } = attempt;
  const games = state.games[track];
  if (attempt.phase === "start") {
    if (attempt.id !== attempt.gameId || attempt.parts.length === 0) return nothing(state, track);
    if (gameBlocked(state, track, attempt.kind, attempt.tier, attempt.at)) {
      return nothing(state, track);
    }
    const open: OpenGame = {
      id: attempt.gameId,
      kind: attempt.kind,
      tier: attempt.tier,
      startedAt: attempt.at,
      endsAt: attempt.at + attempt.durationMs,
      parts: attempt.parts,
    };
    return nothing(withGames(state, track, { open }), track);
  }
  if (games.open?.id !== attempt.gameId) return nothing(state, track);
  return endGame(state, track, games.open, attempt.results, attempt.at);
}

/**
 * What time alone did to the state by `at`, before an attempt at `at` applies: a game (other than
 * `ownGame`) whose time ran out ends, scored on nothing, so leaving a game cannot dodge it; then
 * every track without a game in progress takes its weekly drops.
 */
function advance(
  state: LadderState,
  at: number,
  ownGame: string | null,
): { state: LadderState; rr: number; events: ActivityEvent[] } {
  let next = state;
  let rr = 0;
  const events: ActivityEvent[] = [];
  for (const track of TRACKS) {
    const open = next.games[track].open;
    if (open && open.id !== ownGame && at > open.endsAt + GAME_GRACE_MS) {
      const ended = endGame(next, track, open, [], open.endsAt);
      next = ended.state;
      rr += ended.rr;
      events.push(...ended.events);
    }
  }
  const decayed = ladderAt(next, at);
  for (const drop of decayed.drops) {
    events.push({ kind: "rank-dropped", track: drop.track, rank: drop.rank, at: drop.at });
  }
  return { state: decayed.state, rr, events };
}

/**
 * A placement choice. Ignored while a game is open in the track, so it cannot change that game's
 * result; "play" does nothing once placement is over, and "retake" nothing while it is on offer.
 */
function applyChoice(
  state: LadderState,
  attempt: Extract<Attempt, { kind: "placement-choice" }>,
): Applied {
  const { track } = attempt;
  const games = state.games[track];
  if (games.open) return nothing(state, track);
  const first = PLACEMENT_TIERS[track][0] ?? null;
  const next: Partial<TrackGames> =
    attempt.choice === "decline"
      ? { placementOffer: null, placementNext: null }
      : attempt.choice === "play"
        ? { placementNext: games.placementOffer }
        : // A retake of placement still on offer changes nothing.
          games.placementOffer
          ? {}
          : { placementOffer: first, placementNext: first };
  return nothing(withGames(state, track, next), track);
}

/**
 * Applies one attempt to a player's state, after what time alone did by then (advance).
 * - An item pays the first time it is answered all right. A recall match pays its percentage of
 *   RECALL_RR, less what earlier matches on the subconcept paid, plus MASTERY_RR when it passes;
 *   nothing on a subconcept already mastered. A reimplementation pays REIMPLEMENT_RR once per
 *   exercise. A passed review pays nothing; a failed one costs REVIEW_FAIL_RR.
 * - Any other attempt in a track clears placementNext, not placementOffer. Earning RR, or ending a
 *   ranked game, is the track's ranked work and restarts its weekly clock.
 * - Games: see applyGame and endGame. Placement choices: see applyChoice.
 * - An attempt on a subconcept this build does not list is kept and changes nothing (it counts
 *   once the curriculum lists it and the log is replayed).
 */
export function applyAttempt(state: LadderState, attempt: Attempt): Applied {
  if (isGameAttempt(attempt) || attempt.kind === "placement-choice") {
    const before = advance(state, attempt.at, isGameAttempt(attempt) ? attempt.gameId : null);
    const step = isGameAttempt(attempt)
      ? applyGame(before.state, attempt)
      : applyChoice(before.state, attempt);
    return { ...step, rr: before.rr + step.rr, events: [...before.events, ...step.events] };
  }
  const track = places.get(attempt.subconceptId)?.track;
  if (!track) return nothing(state, null);
  const before = advance(state, attempt.at, null);
  const step = applyPlay(before.state, track, attempt);
  return {
    track,
    rr: before.rr + step.rr,
    events: [...before.events, ...step.events],
    state: withGames(step.state, track, {
      placementNext: null,
      ...(step.rr > 0 ? { weekFrom: attempt.at } : {}),
    }),
  };
}

/** What an item, recall, reimplement or review attempt pays. */
function applyPlay(
  state: LadderState,
  track: Track,
  attempt: Extract<Attempt, { subconceptId: string }>,
): Applied {
  const subconcept = places.get(attempt.subconceptId)?.name ?? attempt.subconceptId;
  switch (attempt.kind) {
    case "item":
    case "reimplement": {
      const key = paidKey(attempt);
      if (!key || state.solved.includes(key)) return nothing(state, track);
      const solved = { ...state, solved: [...state.solved, key] };
      if (attempt.kind === "reimplement") {
        return gain(solved, track, REIMPLEMENT_RR, [
          { kind: "reimplemented", subconcept, rr: REIMPLEMENT_RR },
        ]);
      }
      const item = itemKind(attempt.section);
      const rr = item === "drill" ? DRILL_RR : PRACTICE_RR;
      return gain(solved, track, rr, [{ kind: "solved", subconcept, item, rr }]);
    }
    case "review":
      return attempt.correct
        ? { state, track, rr: 0, events: [{ kind: "review-passed" }] }
        : gain(state, track, -REVIEW_FAIL_RR, [{ kind: "review-failed", rr: REVIEW_FAIL_RR }]);
    case "recall": {
      if (state.mastered.includes(attempt.subconceptId)) return nothing(state, track);
      const percent = attempt.voided ? 0 : Math.max(0, Math.min(100, attempt.percent));
      const earned = Math.round((RECALL_RR * percent) / 100);
      const paid = state.recallPaid[attempt.subconceptId] ?? 0;
      const recallRr = Math.max(0, earned - paid);
      const passed = percent >= RECALL_PASS_PERCENT;
      const rr = recallRr + (passed ? MASTERY_RR : 0);
      const next: LadderState = {
        ...state,
        recallPaid: { ...state.recallPaid, [attempt.subconceptId]: Math.max(paid, earned) },
        mastered: passed ? [...state.mastered, attempt.subconceptId] : state.mastered,
      };
      const event: ActivityEvent | null = passed
        ? { kind: "mastered", subconcept, rr }
        : recallRr > 0
          ? { kind: "recall", subconcept, percent, rr }
          : null;
      return gain(next, track, rr, event ? [event] : []);
    }
  }
}

function gain(state: LadderState, track: Track, rr: number, events: ActivityEvent[]): Applied {
  const before = state.ranks[track];
  const after = addRr(before, rr);
  const reached: ActivityEvent[] =
    compareRanks(after, before) > 0 ? [{ kind: "rank-reached", track, rank: rankOf(after) }] : [];
  return {
    state: { ...state, ranks: { ...state.ranks, [track]: after } },
    track,
    rr,
    events: [...events, ...reached],
  };
}

/** Folds a player's attempts, oldest first, into their state and what each attempt did. */
export function deriveLadder(attempts: readonly Attempt[]): {
  state: LadderState;
  applied: (Applied & { attempt: Attempt })[];
} {
  let state = initialLadder();
  const applied = attempts.map((attempt) => {
    const step = applyAttempt(state, attempt);
    state = step.state;
    return { ...step, attempt };
  });
  return { state, applied };
}

/**
 * A player's standing as the screens show it, at `now`: each track's weekly drops since its clock
 * (`weekClock`, per track) applied, and the days until the next one. Review streaks are not built.
 */
export function playerStanding(
  identity: PlayerIdentity,
  ranks: Readonly<Record<Track, TrackRank>>,
  mastered: number,
  rrToday: Readonly<Record<Track, number>>,
  clocks: Readonly<Record<Track, number | null>>,
  now: number,
): PlayerStanding {
  const held = (track: Track) => weeklyDrops(track, ranks[track], clocks[track], now);
  const at = { dsa: held("dsa"), "system-design": held("system-design") };
  const current = { dsa: at.dsa.rank, "system-design": at["system-design"].rank };
  const ranked = (track: Track) => {
    const clock = at[track].clock;
    const days = clock === null ? null : Math.max(0, Math.ceil((clock + WEEK_MS - now) / DAY_MS));
    return {
      state: "ranked",
      rank: current[track],
      rrToday: rrToday[track],
      defenceInDays: days !== null && days <= DEFENCE_WARN_DAYS ? days : null,
    } as const;
  };
  return {
    ...identity,
    tracks: {
      dsa: ranked("dsa"),
      "system-design": systemDesignOpen(current.dsa)
        ? ranked("system-design")
        : { state: "locked", opensAt: SYSTEM_DESIGN_OPENS },
    },
    overall: overallStanding(current),
    subconceptsMastered: mastered,
    reviewStreakDays: 0,
  };
}

/** Each track's weekly clock as weekClock gives it, for playerStanding and partner standings. */
export function weekClocks(
  games: Readonly<Record<Track, TrackGames>>,
): Record<Track, number | null> {
  return { dsa: weekClock(games.dsa), "system-design": weekClock(games["system-design"]) };
}
