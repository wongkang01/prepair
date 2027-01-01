// The local ladder logs: every attempt that counts for rank, as one JSON line each.
// While signed out, a single solo log (userData/ladder-attempts.jsonl) holds local play.
// While signed in, each account has two append-only logs under accounts/<key>/:
// - ladder-attempts.jsonl: server-confirmed attempts in exact server `seq` order.
// - pending-attempts.jsonl: local attempts not yet confirmed by the server (the outbox).
// Standing, activity and drill completion are maintained incrementally in memory in O(1) per
// attempt, so the player sees rank, RR today and checkmarks offline and across devices without
// refolding the whole log or re-reading drill-attempts.jsonl.
import { createHash } from "node:crypto";
import { appendFile, mkdir, open, readFile, rename, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { app } from "electron";
import { z } from "zod";
import type { Grade } from "../ai-host/grade";
import { type Subconcept, TierSchema, TrackSchema } from "../content/schema";
import {
  type ItemCompletion,
  type ItemRef,
  ItemRefSchema,
  type SubconceptCompletion,
} from "../drill-host/types";
import type { RecallResult, Standing, SubconceptWork } from "../shared/ipc";
import {
  type Applied,
  type Attempt,
  applyAttempt,
  eventAt,
  initialLadder,
  type LadderState,
  ladderAt,
  paidKey,
  playerStanding,
  RECALL_PASS_PERCENT,
  type RecentRrBucket,
  recordRecentRr,
  rrSinceBuckets,
  type WeeklyDrop,
  weekClocks,
} from "../shared/ladder";
import type { ActivityItem, Track, TrackRank } from "../shared/view-models";
import { now, startOfDay } from "./clock";
import { drillLogPath } from "./drills";

const base = {
  id: z.string().min(1).max(64),
  at: z.number(),
  contentVersion: z.string().max(64),
};
const subconceptBase = { ...base, subconceptId: z.string().min(1).max(200) };
const marks = {
  section: ItemRefSchema.shape.section,
  itemId: z.string().min(1).max(200),
  got: z.number(),
  of: z.number(),
  correct: z.boolean(),
  complete: z.boolean(),
};
const gameBase = {
  ...base,
  kind: z.enum(["placement", "promotion", "defence"]),
  gameId: z.string().min(1).max(60),
  track: TrackSchema,
  tier: TierSchema,
};
const GamePartSchema = z.discriminatedUnion("category", [
  z.object({
    category: z.enum(["trace", "trigger", "coding"]),
    subconceptId: z.string(),
    section: ItemRefSchema.shape.section,
    itemId: z.string(),
    weight: z.number(),
  }),
  z.object({ category: z.literal("defence"), of: z.number(), weight: z.number() }),
]);

const AttemptSchema = z.union([
  z.object({ ...subconceptBase, ...marks, kind: z.literal("item") }),
  z.object({
    ...subconceptBase,
    kind: z.literal("recall"),
    percent: z.number(),
    voided: z.boolean(),
  }),
  z.object({ ...subconceptBase, ...marks, kind: z.literal("reimplement") }),
  z.object({ ...subconceptBase, ...marks, kind: z.literal("review") }),
  z.object({
    ...gameBase,
    phase: z.literal("start"),
    seed: z.number(),
    durationMs: z.number(),
    parts: z.array(GamePartSchema),
  }),
  z.object({
    ...gameBase,
    phase: z.literal("end"),
    results: z.array(z.object({ got: z.number(), of: z.number() })),
  }),
  z.object({
    ...base,
    kind: z.literal("placement-choice"),
    track: TrackSchema,
    choice: z.enum(["play", "decline", "retake"]),
  }),
]) satisfies z.ZodType<Attempt>;

/** What the ladder needs of a drill log record. Other fields are ignored. */
const DrillRecordSchema = z.object({
  id: z.string(),
  at: z.string(),
  subconceptId: z.string(),
  ref: ItemRefSchema,
  contentVersion: z.string(),
  score: z.object({ got: z.number(), of: z.number() }),
  correct: z.boolean(),
  complete: z.boolean(),
});

function parseLines<T>(text: string, schema: z.ZodType<T>): T[] {
  return text.split("\n").flatMap((line) => {
    if (!line.trim()) return [];
    try {
      const parsed = schema.safeParse(JSON.parse(line));
      return parsed.success ? [parsed.data] : [];
    } catch {
      // A line cut short by a crash.
      return [];
    }
  });
}

async function readText(path: string): Promise<string> {
  return readFile(path, "utf8").catch((error: unknown) => {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return "";
    throw error;
  });
}

async function fileSize(path: string): Promise<number> {
  return stat(path)
    .then((info) => info.size)
    .catch((error: unknown) => {
      if (error instanceof Error && "code" in error && error.code === "ENOENT") return 0;
      throw error;
    });
}

async function writeAtomic(path: string, content: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const temp = `${path}.tmp`;
  await writeFile(temp, content, "utf8");
  await rename(temp, path);
}

/** Most feed lines kept per player. */
const FEED = 40;

/**
 * What the due work (next-day reimplementations and spaced reviews, src/main/games.ts) is worked
 * out from, kept beside the fold.
 */
export interface DueState {
  /** Exercises by "subconceptId/exercises/itemId": when first answered all right. */
  solvedAt: Map<string, number>;
  /** Reimplementations by the same key: whether one passed, and when the last was made. */
  reimplemented: Map<string, { passed: boolean; lastAt: number }>;
  /**
   * Mastered subconcepts' spaced reviews: the step along REVIEW_INTERVALS_DAYS, when the last
   * review (or the mastery) was, and how many reviews were made.
   */
  reviews: Map<string, { step: number; lastAt: number; count: number }>;
}

/** Incremental fold accumulator; uses a Set for solved keys so each step is O(1). */
interface FoldAcc {
  state: Omit<LadderState, "solved">;
  solved: Set<string>;
  recentRr: RecentRrBucket[];
  /** Newest last, capped at FEED. */
  activity: ActivityItem[];
  /** Weekly drops the fold applied, newest last, capped at FEED. */
  drops: WeeklyDrop[];
  due: DueState;
}

function emptyFold(): FoldAcc {
  const { solved: _solved, ...state } = initialLadder();
  return {
    state,
    solved: new Set(),
    recentRr: [],
    activity: [],
    drops: [],
    due: { solvedAt: new Map(), reimplemented: new Map(), reviews: new Map() },
  };
}

function cloneFold(acc: FoldAcc): FoldAcc {
  return {
    state: { ...acc.state },
    solved: new Set(acc.solved),
    recentRr: [...acc.recentRr],
    activity: [...acc.activity],
    drops: [...acc.drops],
    due: {
      solvedAt: new Map(acc.due.solvedAt),
      reimplemented: new Map(acc.due.reimplemented),
      reviews: new Map(acc.due.reviews),
    },
  };
}

const exerciseKey = (subconceptId: string, itemId: string) => `${subconceptId}/exercises/${itemId}`;

/** Keeps the due work's inputs up to date with one applied attempt. */
function trackDue(due: DueState, attempt: Attempt, step: Applied): void {
  if (!step.track) return;
  for (const event of step.events) {
    if (event.kind === "mastered" && "subconceptId" in attempt) {
      due.reviews.set(attempt.subconceptId, { step: 0, lastAt: attempt.at, count: 0 });
    }
  }
  if (attempt.kind === "item" && attempt.section === "exercises" && attempt.correct) {
    const key = exerciseKey(attempt.subconceptId, attempt.itemId);
    if (!due.solvedAt.has(key)) due.solvedAt.set(key, attempt.at);
  } else if (attempt.kind === "reimplement") {
    const key = exerciseKey(attempt.subconceptId, attempt.itemId);
    const passed = (due.reimplemented.get(key)?.passed ?? false) || attempt.correct;
    due.reimplemented.set(key, { passed, lastAt: attempt.at });
  } else if (attempt.kind === "review") {
    const was = due.reviews.get(attempt.subconceptId) ?? { step: 0, lastAt: 0, count: 0 };
    due.reviews.set(attempt.subconceptId, {
      step: attempt.correct ? was.step + 1 : 0,
      lastAt: attempt.at,
      count: was.count + 1,
    });
  }
}

function applyToFold(acc: FoldAcc, attempt: Attempt, at: number): Applied {
  const key = paidKey(attempt);
  const step = applyAttempt(
    { ...acc.state, solved: key && acc.solved.has(key) ? [key] : [] },
    attempt,
  );
  const { solved, ...state } = step.state;
  acc.state = state;
  if (key && solved.includes(key)) acc.solved.add(key);
  if (step.track && step.rr !== 0) {
    acc.recentRr = recordRecentRr(acc.recentRr, attempt.at, step.track, step.rr, at);
  }
  trackDue(acc.due, attempt, step);
  if (step.events.length > 0) {
    for (const [n, event] of step.events.entries()) {
      acc.activity.push({
        id: `${attempt.id}:${n}`,
        actor: "me",
        at: eventAt(event, attempt.at),
        event,
      });
      if (event.kind === "rank-dropped") acc.drops.push({ ...event });
    }
    if (acc.activity.length > FEED) {
      acc.activity.splice(0, acc.activity.length - FEED);
    }
    if (acc.drops.length > FEED) acc.drops.splice(0, acc.drops.length - FEED);
  }
  return step;
}

interface ItemStats {
  attempts: number;
  best: number;
  completed: boolean;
  lastAt: number;
}

type CompletionIndex = Map<string, Map<string, ItemStats>>;

const refKey = (section: ItemRef["section"], itemId: string) => `${section}/${itemId}`;

function addCompletion(index: CompletionIndex, attempt: Attempt): void {
  if (attempt.kind !== "item") return;
  let byItem = index.get(attempt.subconceptId);
  if (!byItem) {
    byItem = new Map();
    index.set(attempt.subconceptId, byItem);
  }
  const key = refKey(attempt.section, attempt.itemId);
  const existing = byItem.get(key);
  const score = attempt.complete && attempt.of > 0 ? attempt.got / attempt.of : 0;
  if (!existing) {
    byItem.set(key, {
      attempts: 1,
      best: score,
      completed: attempt.correct,
      lastAt: attempt.at,
    });
  } else {
    existing.attempts += 1;
    if (score > existing.best) existing.best = score;
    if (attempt.correct) existing.completed = true;
    if (attempt.at > existing.lastAt) existing.lastAt = attempt.at;
  }
}

export type LadderTarget = { kind: "solo" } | { kind: "account"; dir: string };

/** What recorded attempts did: each one's step, and the ranks before and after them all. */
export interface Recorded {
  before: Record<Track, TrackRank>;
  after: Record<Track, TrackRank>;
  steps: Applied[];
}

export interface LadderChange {
  /** Subconcepts whose item completion changed, or null after an account switch. */
  subconceptIds: string[] | null;
}

export interface Ladder {
  /** Confirmed server-ordered attempts followed by pending local ones. */
  attempts(): Promise<readonly Attempt[]>;
  /** Unsent local attempts (the outbox in account mode; all solo attempts while signed out). */
  pending(): Promise<readonly Attempt[]>;
  /** Number of unsent local attempts. */
  pendingCount(): Promise<number>;
  /** The local player's standing, activity and worked subconcepts, from the incremental fold. */
  mine(): Promise<{
    standing: Standing;
    activity: ActivityItem[];
    work: Record<string, SubconceptWork>;
  }>;
  /** Completion summary for one subconcept from confirmed + pending attempts. */
  completion(subconceptId: string, refs: readonly ItemRef[]): Promise<SubconceptCompletion>;
  /** True when the active log has any attempt (local or synced) for this item. */
  attempted(subconceptId: string, ref: ItemRef): Promise<boolean>;
  /** Records one drill attempt directly (O(1)) without re-reading drill-attempts.jsonl. */
  recordDrill(attempt: Attempt, advanceDrillCursor: boolean): Promise<void>;
  /**
   * Copies drill engine attempts written past the byte cursor (drill-import.json) into the active
   * log. Fast O(1) stat check when drill-attempts.jsonl has not grown.
   */
  importDrills(): Promise<void>;
  /** Appends local unsent attempts (e.g. solo play joining an account on first sign-in). */
  appendPending(attempts: readonly Attempt[]): Promise<void>;
  /**
   * Appends server-confirmed attempts in server `seq` order, strips any matching ids from the
   * pending outbox, and updates the incremental fold and completion index.
   */
  appendConfirmed(attempts: readonly Attempt[]): Promise<void>;
  /** Removes refused (`bad-input`) attempts from the pending outbox so they do not retry forever. */
  dropPending(ids: readonly string[]): Promise<void>;
  /** The active log's fold (rank, mastery, games) and the due work's inputs. Do not mutate. */
  current(): Promise<{ state: Omit<LadderState, "solved">; due: DueState; drops: WeeklyDrop[] }>;
  /**
   * Appends local attempts, in order, to the outbox and returns what they did, worked out on the
   * state they apply to.
   */
  record(attempts: readonly Attempt[]): Promise<Recorded>;
  /** The folder of the active log: user data when solo, accounts/<key> when signed in. */
  folder(): string;
  /** Records a graded recall match; the attempt id is the match id. */
  recordRecall(matchId: string, subconcept: Subconcept, grade: Grade): Promise<RecallResult>;
  /** What the last graded match on the subconcept did to the player's rank. */
  recallResult(subconceptId: string): Promise<RecallResult>;
  /** Switches between the solo log and an account's two-log folder, after pending writes land. */
  switchTo(target: LadderTarget): Promise<void>;
  /** Called after every change to the active log or switch between logs. */
  onChange(listener: (change: LadderChange) => void): () => void;
}

/** Every readable attempt in a log file that is not the active one, oldest first. */
export async function readLog(path: string): Promise<Attempt[]> {
  return parseLines(await readText(path), AttemptSchema);
}

/** The solo log: play while signed out. */
export function ladderPath(): string {
  return join(app.getPath("userData"), "ladder-attempts.jsonl");
}

const DrillCursorSchema = z.union([
  z.object({ offset: z.number().int().min(0) }),
  z.object({ lines: z.number().int().min(0) }),
]);

function toAttempt(r: z.infer<typeof DrillRecordSchema>): Attempt {
  return {
    id: r.id,
    at: Date.parse(r.at),
    subconceptId: r.subconceptId,
    contentVersion: r.contentVersion,
    kind: "item",
    section: r.ref.section,
    itemId: r.ref.id,
    got: r.score.got,
    of: r.score.of,
    correct: r.correct,
    complete: r.complete,
  };
}

interface LoadedLogs {
  confirmed: Attempt[];
  pending: Attempt[];
  confirmedIds: Set<string>;
  pendingIds: Set<string>;
  confirmedFold: FoldAcc;
  combinedFold: FoldAcc;
  confirmedCompletions: CompletionIndex;
}

function targetPaths(target: LadderTarget): { confirmedPath: string | null; pendingPath: string } {
  if (target.kind === "solo") return { confirmedPath: null, pendingPath: ladderPath() };
  return {
    confirmedPath: join(target.dir, "ladder-attempts.jsonl"),
    pendingPath: join(target.dir, "pending-attempts.jsonl"),
  };
}

export function openLadder(start: LadderTarget = { kind: "solo" }): Ladder {
  let target: LadderTarget = start;
  let loaded: Promise<LoadedLogs> | null = null;
  let writes: Promise<unknown> = Promise.resolve();
  let imports: Promise<unknown> = Promise.resolve();
  const listeners = new Set<(change: LadderChange) => void>();
  const recalls = new Map<string, Promise<RecallResult>>();

  function rebuildCombined(state: LoadedLogs, at = now()): void {
    if (state.pending.length === 0) {
      state.combinedFold = state.confirmedFold;
      return;
    }
    const acc = cloneFold(state.confirmedFold);
    for (const a of state.pending) applyToFold(acc, a, at);
    state.combinedFold = acc;
  }

  async function loadTarget(t: LadderTarget): Promise<LoadedLogs> {
    const { confirmedPath, pendingPath } = targetPaths(t);
    const [confirmedText, pendingText] = await Promise.all([
      confirmedPath ? readText(confirmedPath) : Promise.resolve(""),
      readText(pendingPath),
    ]);
    const confirmedRaw = parseLines(confirmedText, AttemptSchema);
    const pendingRaw = parseLines(pendingText, AttemptSchema);
    const confirmed: Attempt[] = [];
    const confirmedIds = new Set<string>();
    const confirmedFold = emptyFold();
    const confirmedCompletions: CompletionIndex = new Map();
    const at = now();
    for (const a of confirmedRaw) {
      if (confirmedIds.has(a.id)) continue;
      confirmedIds.add(a.id);
      confirmed.push(a);
      applyToFold(confirmedFold, a, at);
      addCompletion(confirmedCompletions, a);
    }
    const pending: Attempt[] = [];
    const pendingIds = new Set<string>();
    for (const a of pendingRaw) {
      if (confirmedIds.has(a.id) || pendingIds.has(a.id)) continue;
      pendingIds.add(a.id);
      pending.push(a);
    }
    const state: LoadedLogs = {
      confirmed,
      pending,
      confirmedIds,
      pendingIds,
      confirmedFold,
      combinedFold: confirmedFold,
      confirmedCompletions,
    };
    rebuildCombined(state, at);
    return state;
  }

  const ensureLoaded = (): Promise<LoadedLogs> => {
    loaded ??= loadTarget(target);
    return loaded;
  };

  const emit = (change: LadderChange) => {
    for (const listener of listeners) listener(change);
  };

  function serializeWrite<T>(task: () => Promise<T>): Promise<T> {
    const run = writes.then(task);
    writes = run.catch(() => undefined);
    return run;
  }

  function itemSubconcepts(attempts: readonly Attempt[]): string[] {
    const ids = new Set<string>();
    for (const a of attempts) if (a.kind === "item") ids.add(a.subconceptId);
    return [...ids];
  }

  async function appendPendingUnlocked(attempts: readonly Attempt[]): Promise<void> {
    const state = await ensureLoaded();
    const fresh: Attempt[] = [];
    for (const a of attempts) {
      if (state.confirmedIds.has(a.id) || state.pendingIds.has(a.id)) continue;
      state.pendingIds.add(a.id);
      fresh.push(a);
    }
    if (fresh.length === 0) return;
    const { pendingPath } = targetPaths(target);
    await mkdir(dirname(pendingPath), { recursive: true });
    await appendFile(pendingPath, fresh.map((a) => `${JSON.stringify(a)}\n`).join(""), "utf8");
    const at = now();
    if (state.combinedFold === state.confirmedFold) {
      state.combinedFold = cloneFold(state.confirmedFold);
    }
    for (const a of fresh) {
      state.pending.push(a);
      applyToFold(state.combinedFold, a, at);
    }
    emit({ subconceptIds: itemSubconcepts(fresh) });
  }

  async function writeDrillCursor(offset: number): Promise<void> {
    const cursorPath = join(app.getPath("userData"), "drill-import.json");
    await writeAtomic(cursorPath, JSON.stringify({ offset }));
  }

  async function readDrillOffset(): Promise<number> {
    const cursorPath = join(app.getPath("userData"), "drill-import.json");
    const raw = await readText(cursorPath);
    if (!raw.trim()) return 0;
    try {
      const parsed = DrillCursorSchema.safeParse(JSON.parse(raw));
      if (!parsed.success) return 0;
      if ("offset" in parsed.data) return parsed.data.offset;
      // Migrate legacy line-count cursor once to a byte offset.
      const text = await readText(drillLogPath());
      const lines = text.split("\n");
      const count = Math.min(parsed.data.lines, Math.max(0, lines.length - 1));
      const prefix = count > 0 ? `${lines.slice(0, count).join("\n")}\n` : "";
      const offset = Buffer.byteLength(prefix, "utf8");
      await writeDrillCursor(offset);
      return offset;
    } catch {
      return 0;
    }
  }

  async function current(): Promise<{
    state: Omit<LadderState, "solved">;
    due: DueState;
    drops: WeeklyDrop[];
  }> {
    const { combinedFold } = await ensureLoaded();
    return { state: combinedFold.state, due: combinedFold.due, drops: combinedFold.drops };
  }

  function record(attempts: readonly Attempt[]): Promise<Recorded> {
    return serializeWrite(async () => {
      const state = await ensureLoaded();
      const fold = cloneFold(state.combinedFold);
      const at = now();
      // The ranks as the player saw them: with weekly drops since the last attempt.
      const before = ladderAt({ ...fold.state, solved: [] }, at).state.ranks;
      const steps = attempts.map((a) => applyToFold(fold, a, at));
      await appendPendingUnlocked(attempts);
      return { before, after: fold.state.ranks, steps };
    });
  }

  return {
    async attempts() {
      const state = await ensureLoaded();
      return state.pending.length === 0 ? state.confirmed : [...state.confirmed, ...state.pending];
    },

    async pending() {
      return [...(await ensureLoaded()).pending];
    },

    async pendingCount() {
      return (await ensureLoaded()).pending.length;
    },

    async mine() {
      const state = await ensureLoaded();
      const fold = state.combinedFold;
      const at = now();
      const rrToday = rrSinceBuckets(fold.recentRr, startOfDay(at));
      const {
        name: _n,
        character: _c,
        ...standing
      } = playerStanding(
        { name: "", character: "crab" },
        fold.state.ranks,
        fold.state.mastered.length,
        rrToday,
        weekClocks(fold.state.games),
        at,
      );
      // Weekly drops since the last attempt show now; the fold records them with the next one.
      const pending = ladderAt({ ...fold.state, solved: [] }, at).drops.map(
        (drop): ActivityItem => ({
          id: `drop:${drop.track}:${drop.at}`,
          actor: "me",
          at: drop.at,
          event: { kind: "rank-dropped", ...drop },
        }),
      );
      // Newest first; a stable sort keeps an attempt's own events in their newest-first order.
      const activity = [...pending, ...[...fold.activity].reverse()].sort((a, b) => b.at - a.at);
      const work: Record<string, SubconceptWork> = {};
      const worked = (id: string, at: number) => {
        work[id] = { mastered: false, lastAt: Math.max(at, work[id]?.lastAt ?? 0) };
      };
      for (const [id, items] of state.confirmedCompletions) {
        for (const item of items.values()) worked(id, item.lastAt);
      }
      for (const a of state.pending) if (a.kind === "item") worked(a.subconceptId, a.at);
      for (const id of fold.state.mastered) {
        work[id] = { mastered: true, lastAt: work[id]?.lastAt ?? null };
      }
      return { standing, activity, work };
    },

    async completion(subconceptId, refs) {
      const state = await ensureLoaded();
      const baseMap = state.confirmedCompletions.get(subconceptId);
      // Merge the small pending tail on top of the O(1) confirmed map.
      let merged = baseMap;
      for (const a of state.pending) {
        if (a.kind !== "item" || a.subconceptId !== subconceptId) continue;
        if (merged === baseMap) {
          merged = new Map();
          if (baseMap) {
            for (const [k, v] of baseMap) merged.set(k, { ...v });
          }
        }
        const key = refKey(a.section, a.itemId);
        const existing = merged?.get(key);
        const score = a.complete && a.of > 0 ? a.got / a.of : 0;
        if (!existing) {
          merged?.set(key, { attempts: 1, best: score, completed: a.correct, lastAt: a.at });
        } else {
          existing.attempts += 1;
          if (score > existing.best) existing.best = score;
          if (a.correct) existing.completed = true;
          if (a.at > existing.lastAt) existing.lastAt = a.at;
        }
      }
      const items: ItemCompletion[] = refs.map((ref) => {
        const stats = merged?.get(refKey(ref.section, ref.id));
        if (!stats) return { ref, attempts: 0, best: 0, completed: false, lastAt: null };
        return {
          ref,
          attempts: stats.attempts,
          best: stats.best,
          completed: stats.completed,
          lastAt: new Date(stats.lastAt).toISOString(),
        };
      });
      return {
        subconceptId,
        total: refs.length,
        completed: items.filter((i) => i.completed).length,
        items,
      };
    },

    async attempted(subconceptId, ref) {
      const state = await ensureLoaded();
      if (state.confirmedCompletions.get(subconceptId)?.has(refKey(ref.section, ref.id))) {
        return true;
      }
      return state.pending.some(
        (a) =>
          a.kind === "item" &&
          a.subconceptId === subconceptId &&
          a.section === ref.section &&
          a.itemId === ref.id,
      );
    },

    async recordDrill(attempt, advanceDrillCursor) {
      // Let any startup import finish first so advancing the cursor never skips an earlier line.
      await imports;
      await serializeWrite(async () => {
        await appendPendingUnlocked([attempt]);
        if (advanceDrillCursor) {
          const size = await fileSize(drillLogPath());
          if (size > 0) await writeDrillCursor(size);
        }
      });
    },

    importDrills() {
      const run = imports.then(async () => {
        const logFile = drillLogPath();
        const size = await fileSize(logFile);
        if (size === 0) return;
        let offset = await readDrillOffset();
        if (offset > size) offset = 0;
        if (size <= offset) return;
        const handle = await open(logFile, "r");
        let chunk: Buffer;
        try {
          chunk = Buffer.alloc(size - offset);
          const { bytesRead } = await handle.read(chunk, 0, chunk.length, offset);
          chunk = chunk.subarray(0, bytesRead);
        } finally {
          await handle.close();
        }
        // Only whole lines: a line the drill engine is still writing is read next time.
        const lastNewline = chunk.lastIndexOf(0x0a);
        if (lastNewline < 0) return;
        const completeText = chunk.subarray(0, lastNewline + 1).toString("utf8");
        const fresh = parseLines(completeText, DrillRecordSchema).map(toAttempt);
        if (fresh.length > 0) {
          await serializeWrite(() => appendPendingUnlocked(fresh));
        }
        await writeDrillCursor(offset + lastNewline + 1);
      });
      imports = run.catch(() => undefined);
      return run;
    },

    appendPending(attempts) {
      return serializeWrite(() => appendPendingUnlocked(attempts));
    },

    appendConfirmed(attempts) {
      return serializeWrite(async () => {
        if (attempts.length === 0) return;
        const { confirmedPath, pendingPath } = targetPaths(target);
        if (!confirmedPath) return;
        const state = await ensureLoaded();
        const freshConfirmed: Attempt[] = [];
        const incomingIds = new Set<string>();
        for (const a of attempts) {
          incomingIds.add(a.id);
          if (state.confirmedIds.has(a.id)) continue;
          state.confirmedIds.add(a.id);
          freshConfirmed.push(a);
        }
        if (freshConfirmed.length > 0) {
          await mkdir(dirname(confirmedPath), { recursive: true });
          await appendFile(
            confirmedPath,
            freshConfirmed.map((a) => `${JSON.stringify(a)}\n`).join(""),
            "utf8",
          );
          const at = now();
          for (const a of freshConfirmed) {
            state.confirmed.push(a);
            applyToFold(state.confirmedFold, a, at);
            addCompletion(state.confirmedCompletions, a);
          }
        }
        let pendingChanged = false;
        const hadPending = new Set(state.pendingIds);
        if (state.pending.some((a) => incomingIds.has(a.id))) {
          state.pending = state.pending.filter((a) => !incomingIds.has(a.id));
          state.pendingIds = new Set(state.pending.map((a) => a.id));
          await writeAtomic(
            pendingPath,
            state.pending.map((a) => `${JSON.stringify(a)}\n`).join(""),
          );
          pendingChanged = true;
        }
        if (freshConfirmed.length > 0 || pendingChanged) {
          rebuildCombined(state);
          const newlyObserved = freshConfirmed.filter((a) => !hadPending.has(a.id));
          emit({ subconceptIds: itemSubconcepts(newlyObserved) });
        }
      });
    },

    dropPending(ids) {
      return serializeWrite(async () => {
        if (ids.length === 0) return;
        const drop = new Set(ids);
        const state = await ensureLoaded();
        if (!state.pending.some((a) => drop.has(a.id))) return;
        const { pendingPath } = targetPaths(target);
        const dropped = state.pending.filter((a) => drop.has(a.id));
        state.pending = state.pending.filter((a) => !drop.has(a.id));
        state.pendingIds = new Set(state.pending.map((a) => a.id));
        await writeAtomic(pendingPath, state.pending.map((a) => `${JSON.stringify(a)}\n`).join(""));
        rebuildCombined(state);
        emit({ subconceptIds: itemSubconcepts(dropped) });
      });
    },

    current,
    record,

    folder() {
      return target.kind === "solo" ? app.getPath("userData") : target.dir;
    },

    recordRecall(matchId, subconcept, grade) {
      const result = (async (): Promise<RecallResult> => {
        const attempt: Attempt = {
          id: matchId,
          at: now(),
          subconceptId: subconcept.id,
          contentVersion: createHash("sha256")
            .update(JSON.stringify(subconcept.rubric))
            .digest("hex")
            .slice(0, 16),
          kind: "recall",
          percent: grade.overallPercent,
          voided: grade.voided,
        };
        const passed = !grade.voided && grade.overallPercent >= RECALL_PASS_PERCENT;
        const track = subconcept.track;
        try {
          const { before, after, steps } = await record([attempt]);
          return {
            track,
            before: before[track],
            after: after[track],
            rrGained: steps[0]?.rr ?? 0,
            passed,
          };
        } catch (error) {
          // The result stands; the match is not in the log, so it will not sync.
          console.error("The recall match could not be written to the ladder log:", error);
          const { state } = await current();
          const rank = state.ranks[track];
          return { track, before: rank, after: rank, rrGained: 0, passed };
        }
      })();
      recalls.set(subconcept.id, result);
      return result;
    },

    recallResult(subconceptId) {
      const found = recalls.get(subconceptId);
      if (!found) return Promise.reject(new Error(`No graded match on ${subconceptId}`));
      return found;
    },

    async switchTo(next) {
      await writes;
      await imports;
      if (
        next.kind === target.kind &&
        (next.kind === "solo" || (target.kind === "account" && next.dir === target.dir))
      ) {
        return;
      }
      target = next;
      loaded = null;
      emit({ subconceptIds: null });
    },

    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
