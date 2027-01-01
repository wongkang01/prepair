// Ranked play behind the ranked channels: placement probes, promotion games and rank defences,
// and the due work of the subconcept loop (next-day reimplementations and spaced reviews).
// The rules live in src/shared/ladder.ts and the ladder log is the truth: a game is a start
// attempt (its parts, chosen from a seed by src/drill-host/game.ts) and an end attempt (every
// part's score), so it resumes from the log on any computer and its result folds the same on
// the server. Answers wait in game.json beside the active log until the game ends, and are all
// marked then, with one judge request. The clock is src/main/clock.ts.
import { createHash, randomInt, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { app, BrowserWindow } from "electron";
import { z } from "zod";
import { CURRICULUM_MAP } from "../content/map";
import { type Subconcept, TierSchema, TrackSchema } from "../content/schema";
import type { BatchEntry, DrillHost } from "../drill-host";
import {
  type Candidate,
  categoryOf,
  defenceExamples,
  defenceItem,
  partTitle,
  planGame,
} from "../drill-host/game";
import {
  type ContentItem,
  contentItems,
  findItem,
  isJudged,
  publicView,
} from "../drill-host/items";
import { type Answer, AnswerSchema, ProgramAnswerSchema } from "../drill-host/types";
import { hasContent, subconceptContent } from "../shared/content";
import type {
  GameResult,
  GameReview,
  GameView,
  IpcHandlers,
  ItemMarks,
  RankedItemView,
  RankedStatus,
  ReviewedMarks,
  TrackRanked,
} from "../shared/ipc";
import {
  type Attempt,
  applyAttempt,
  DEFENCE_WINDOW_MS,
  GAMES,
  type GameKind,
  gameBlocked,
  gameMinutes,
  type LadderState,
  ladderAt,
  nextDropAt,
  type OpenGame,
  PASS_PERCENT,
  type PartScore,
  PLACEMENT_MINUTES,
  PLACEMENT_TIERS,
  placeOf,
  REIMPLEMENT_DUE_DAYS,
  REIMPLEMENT_RR,
  REVIEW_FAIL_RR,
  REVIEW_INTERVALS_DAYS,
  SYSTEM_DESIGN_CLOSED,
  systemDesignOpen,
  TIERS,
  TRACKS,
} from "../shared/ladder";
import type { DueItem, Tier, Track } from "../shared/view-models";
import type { MainClaude } from "./ai";
import { daysBetween, nextDay, now, startOfDay } from "./clock";
import type { DueState, Ladder } from "./ladder";

type GameHandlers = Pick<
  IpcHandlers,
  | "getRanked"
  | "startGame"
  | "getGame"
  | "answerGamePart"
  | "runGameCode"
  | "finishGame"
  | "getGameResult"
  | "getGameReview"
  | "startDue"
  | "runDueCode"
  | "submitDue"
  | "markDropsSeen"
  | "markResultSeen"
  | "declinePlacement"
  | "retakePlacement"
>;

export interface Games {
  handlers: GameHandlers;
  /** Throws while a game is in progress: drills, recall matches and the assistant are closed. */
  assertNoGame(): void;
  /** The game in progress as last read, or null. */
  openGameId(): string | null;
  /** Recomputes ranked status and pushes rankedChanged if it changed. */
  changed(): void;
}

export interface GamesDeps {
  ladder: Ladder;
  engine: () => DrillHost;
  claude: MainClaude;
  /** True when this computer may write (solo, or the active computer). */
  canWrite: () => boolean;
  /** Throws on an inactive computer. */
  assertCanWrite: () => void;
  /** Called when the ranked clock timer fires (midnight, weekly drop, cooldown, deadline). */
  onClockTick?: () => void;
}

const GameKindSchema = z.enum(["placement", "promotion", "defence"]) satisfies z.ZodType<GameKind>;
/** An answer of a kind an update removed reads as none, so the game keeps its others. */
const SavedSchema = z.object({
  gameId: z.string(),
  answers: z.array(AnswerSchema.nullable().catch(null)),
});
/** ranked-seen.json beside the active log: weekly drops up to this time have been shown. */
const SeenSchema = z.object({ dropsSeenAt: z.number() });
const TrackRankSchema = z.object({
  tier: TierSchema,
  subtier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  rr: z.number(),
});
/** game-result.json beside the active log: the last game finished here, until it is seen. */
const ResultSchema = z.object({
  gameId: z.string(),
  kind: GameKindSchema,
  track: TrackSchema,
  tier: TierSchema,
  percent: z.number(),
  passed: z.boolean(),
  passPercent: z.number(),
  before: TrackRankSchema,
  after: TrackRankSchema,
  rrChange: z.number(),
  cooldownUntil: z.number().nullable(),
  nextProbe: TierSchema.nullable(),
  timedOut: z.boolean(),
  parts: z.array(
    z.object({
      category: z.enum(["trace", "trigger", "coding", "defence"]),
      title: z.string(),
      // Results saved before 0.3.0 have none.
      topic: z.string().nullable().default(null),
      credit: z.number().nullable(),
      feedback: z.string().nullable(),
    }),
  ),
}) satisfies z.ZodType<GameResult>;

/**
 * game-review.json beside it: that game's review. It holds item views and marks as this version of
 * the app shapes them, so another version does not read it.
 */
const SavedReviewSchema = z.object({
  version: z.string(),
  review: z.custom<GameReview>((v) => typeof v === "object" && v !== null && "gameId" in v),
});

type FoldState = Omit<LadderState, "solved">;

/** The state as it stands now: weekly drops since the last attempt applied. */
const stateAt = (state: FoldState, at: number) => ladderAt({ ...state, solved: [] }, at);

/** Why the promotion game and the rank defence wait while placement is on offer. */
const PLACEMENT_FIRST = "Play placement or keep your rank first";

/** The longest a timer may wait (setTimeout's limit). */
const MAX_TIMER_MS = 2 ** 31 - 1;

const hash = (value: unknown) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16);

/** Deterministic integer generator for stable option order within one game. */
function seededInt(seed: string): (max: number) => number {
  let a = Number.parseInt(hash(seed).slice(0, 8), 16) >>> 0;
  return (max) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) % max;
  };
}

async function writeAtomic(path: string, content: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const temp = `${path}.${randomUUID()}.tmp`;
  await writeFile(temp, content, "utf8");
  await rename(temp, path);
}

/** An item's view without its ref, under a title that names no subconcept or pattern. */
function rankedView(
  item: ContentItem,
  title: string,
  nextInt?: (max: number) => number,
): RankedItemView {
  const { ref: _ref, ...view } = publicView(item, nextInt);
  return { ...view, title };
}

/** A mark without what names the item. */
const itemMarks = (mark: ItemMarks): ItemMarks => ({
  score: mark.score,
  correct: mark.correct,
  complete: mark.complete,
  parts: mark.parts,
  reveal: mark.reveal,
  ...(mark.code ? { code: mark.code } : {}),
  ...(mark.followUpRuns ? { followUpRuns: mark.followUpRuns } : {}),
});

/** The marks with a code item's hidden tests, for work that is over. */
const withCases = (marks: ItemMarks, item: ContentItem): ReviewedMarks =>
  item.kind === "code" ? { ...marks, cases: item.tests } : marks;

/** An answer with nothing in it: every part of it is marked as unanswered. */
function blankAnswer(kind: Exclude<ContentItem["kind"], "code">): Answer {
  switch (kind) {
    case "trace":
      return { kind, checkpoints: [] };
    case "predict":
      return { kind, outcome: null, followUps: [] };
    case "table":
      return { kind, rows: [] };
    case "multipleChoice":
      return { kind, option: "" };
    case "form":
      return { kind, fields: {} };
    case "written":
      return { kind, text: "" };
  }
}

/** Shown for a part whose item a content update removed; it scores nothing either way. */
const missingView = (title: string): RankedItemView => ({
  kind: "written",
  title,
  prompt: ["This item is no longer in the curriculum, so this part is not marked."],
  judged: false,
});

/** A reimplementation's starting point: the same item, with a blank editor. */
function blankStarter(item: Extract<ContentItem, { kind: "code" }>): ContentItem {
  return {
    ...item,
    starter: typeof item.starter === "string" ? "" : item.starter.map((f) => ({ ...f, code: "" })),
  };
}

/** Problems a spaced review can serve from a subconcept: the items a game's coding part uses. */
const reviewPool = (s: Subconcept) => contentItems(s).filter((i) => categoryOf(i) === "coding");

/** Due work as main keeps it: what the renderer sees, and what it is marked against. */
interface DueWork {
  view: DueItem;
  subconcept: Subconcept;
  item: ContentItem;
  title: string;
}

/** Static parts of an open game, cached per game id so option order and items stay stable. */
interface CachedGameParts {
  gameId: string;
  items: (Candidate | null)[];
  parts: Omit<GameView["parts"][number], "answer">[];
}

export function openGames(deps: GamesDeps): Games {
  const { ladder, engine, claude } = deps;
  const finishing = new Map<string, Promise<GameResult>>();
  const results = new Map<string, GameResult>();
  let activeFolder = ladder.folder();
  /** The open game's id as last read, for the synchronous assertNoGame. */
  let openId: string | null = null;
  let timer: NodeJS.Timeout | null = null;
  let dueRevision = 0;
  let suppressChanged = 0;
  let gameFileQueue: Promise<unknown> = Promise.resolve();
  let choiceQueue: Promise<unknown> = Promise.resolve();
  let cachedGame: CachedGameParts | null = null;
  let cachedAnswers: { folder: string; gameId: string; answers: (Answer | null)[] } | null = null;
  let cachedSeen: { folder: string; at: number } | null = null;
  let cachedDue: {
    folder: string;
    revision: number;
    day: number;
    promise: Promise<DueWork[]>;
  } | null = null;

  /** Drops per-account caches and results whenever the active log switches folders. */
  function syncFolder(): string {
    const folder = ladder.folder();
    if (folder !== activeFolder) {
      activeFolder = folder;
      results.clear();
      openId = null;
      cachedGame = null;
      cachedAnswers = null;
      cachedSeen = null;
      cachedDue = null;
    }
    return folder;
  }

  /**
   * Runs game starts and placement choices one at a time, so a double click cannot start two
   * games, or decline while a probe starts.
   */
  function serializeChoice<T>(task: () => Promise<T>): Promise<T> {
    const run = choiceQueue.then(task);
    choiceQueue = run.catch(() => undefined);
    return run;
  }

  /**
   * Records the player's choice about placement in a track, when `applies` says it changes
   * anything in the state at this moment (it may throw why the choice cannot be made).
   */
  function choosePlacement(
    trackInput: unknown,
    choice: "decline" | "retake",
    applies: (state: LadderState, track: Track) => boolean,
  ): Promise<void> {
    return serializeChoice(async () => {
      deps.assertCanWrite();
      const track = TrackSchema.parse(trackInput);
      await settle();
      if (await openGame()) throw new Error("A ranked game is in progress");
      const at = now();
      if (!applies(stateAt((await ladder.current()).state, at).state, track)) return;
      await ladder.record([
        { id: randomUUID(), at, contentVersion: "", kind: "placement-choice", track, choice },
      ]);
      changed();
    });
  }

  function serializeGameFile<T>(task: () => Promise<T>): Promise<T> {
    const run = gameFileQueue.then(task);
    gameFileQueue = run.catch(() => undefined);
    return run;
  }

  /** Only the subconcepts a game draws from: the tier alone for placement, else up to it. */
  async function gameContent(track: Track, tier: Tier, cumulative: boolean): Promise<Subconcept[]> {
    const level = TIERS.indexOf(tier);
    const ids = CURRICULUM_MAP[track]
      .filter((t) => (cumulative ? TIERS.indexOf(t.tier) <= level : t.tier === tier))
      .flatMap((t) => t.patterns.flatMap((p) => p.subconcepts.map((s) => s.id)))
      .filter(hasContent);
    const all = await Promise.all(ids.map(subconceptContent));
    return all.filter((s): s is Subconcept => s !== null);
  }

  const savedPath = (folder = syncFolder()) => join(folder, "game.json");
  const resultPath = (folder = syncFolder()) => join(folder, "game-result.json");
  const reviewPath = (folder = syncFolder()) => join(folder, "game-review.json");

  /**
   * The last result not yet seen (markResultSeen), kept across restarts in the account's folder;
   * null when none.
   */
  async function lastResult(folder = syncFolder()): Promise<GameResult | null> {
    const text = await readFile(resultPath(folder), "utf8").catch(() => null);
    if (text === null) return null;
    try {
      const parsed = ResultSchema.safeParse(JSON.parse(text));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  }

  /** The review kept with that result, or null when none, or when another app version wrote it. */
  async function savedReview(gameId: string, folder = syncFolder()): Promise<GameReview | null> {
    const saved = await readFile(reviewPath(folder), "utf8")
      .then((text) => SavedReviewSchema.safeParse(JSON.parse(text)))
      .catch(() => null);
    if (!saved?.success || saved.data.version !== app.getVersion()) return null;
    return saved.data.review.gameId === gameId ? saved.data.review : null;
  }

  /**
   * A finished game's review, from its marks by part. A part never reached was not marked with
   * the rest: it is marked here as left blank, which needs neither the judge nor Python, so it
   * shows its correct answers. An oral defence has no recorded answer, so it comes with
   * examples on the same skills.
   */
  async function reviewOf(
    open: OpenGame,
    { items, parts }: CachedGameParts,
    answers: readonly (Answer | null)[],
    marks: readonly (ItemMarks | null)[],
  ): Promise<GameReview> {
    const unreached = async ({ subconcept, item }: Candidate): Promise<ItemMarks | null> => {
      if (item.kind === "code") {
        return {
          score: { got: 0, of: item.tests.length },
          correct: false,
          complete: true,
          parts: [],
          reveal: { kind: "code", reference: item.reference },
        };
      }
      const [mark] = await engine().markBatch([
        { subconcept, item, answer: blankAnswer(item.kind) },
      ]);
      if (!mark) return null;
      return {
        ...itemMarks(mark),
        // Blank can be a right prediction ("prints nothing"), but nobody made it.
        score: { got: 0, of: mark.score.of },
        correct: false,
        parts: mark.parts.map((p) => ({
          ...p,
          mark: "wrong",
          credit: 0,
          feedback: p.feedback ?? "No answer.",
        })),
      };
    };
    return {
      gameId: open.id,
      parts: await Promise.all(
        parts.map(async ({ item: view }, i) => {
          const part = open.parts[i];
          const coding = part?.category === "defence" ? (items[part.of] ?? null) : null;
          const found =
            coding && part?.category === "defence"
              ? { ...coding, item: defenceItem(coding, part.of, answers[part.of] ?? null) }
              : (items[i] ?? null);
          const answer = answers[i] ?? null;
          const marked = found && (answer ? (marks[i] ?? null) : await unreached(found));
          return {
            item: view,
            answer,
            subconcept: found && { id: found.subconcept.id, name: found.subconcept.name },
            marks:
              marked && found
                ? {
                    ...withCases(marked, found.item),
                    ...(coding ? { examples: defenceExamples(coding) } : {}),
                  }
                : null,
          };
        }),
      ),
    };
  }

  /** The saved answers of the open game, one per part; none for a game started elsewhere. */
  async function loadAnswers(open: OpenGame, folder = syncFolder()): Promise<(Answer | null)[]> {
    if (cachedAnswers && cachedAnswers.folder === folder && cachedAnswers.gameId === open.id) {
      return cachedAnswers.answers;
    }
    const saved = await readFile(savedPath(folder), "utf8")
      .then((text) => SavedSchema.safeParse(JSON.parse(text)))
      .catch(() => null);
    const raw = saved?.success && saved.data.gameId === open.id ? saved.data.answers : [];
    const answers = open.parts.map((_, i) => raw[i] ?? null);
    if (ladder.folder() === folder) cachedAnswers = { folder, gameId: open.id, answers };
    return answers;
  }

  async function saveAnswersUnlocked(
    gameId: string,
    answers: (Answer | null)[],
    folder: string,
  ): Promise<void> {
    await writeAtomic(savedPath(folder), JSON.stringify({ gameId, answers }));
    if (ladder.folder() === folder) cachedAnswers = { folder, gameId, answers: [...answers] };
  }

  function saveAnswers(
    gameId: string,
    answers: (Answer | null)[],
    folder = syncFolder(),
  ): Promise<void> {
    return serializeGameFile(() => saveAnswersUnlocked(gameId, answers, folder));
  }

  async function openGame(): Promise<{ track: Track; open: OpenGame } | null> {
    syncFolder();
    const { state } = await ladder.current();
    for (const track of TRACKS) {
      const open = state.games[track].open;
      if (open) {
        openId = open.id;
        return { track, open };
      }
    }
    openId = null;
    cachedGame = null;
    return null;
  }

  /** Static items and views of `open`, cached per game id with seeded multiple-choice order. */
  async function gameParts(open: OpenGame): Promise<CachedGameParts> {
    if (cachedGame?.gameId === open.id) return cachedGame;
    const items = await Promise.all(
      open.parts.map(async (part) => {
        if (part.category === "defence") return null;
        const subconcept = await subconceptContent(part.subconceptId);
        const item = subconcept
          ? findItem(subconcept, { section: part.section, id: part.itemId })
          : undefined;
        return subconcept && item ? { subconcept, item, category: part.category } : null;
      }),
    );
    const parts = open.parts.map((part, index) => {
      const title = partTitle(open.parts, index);
      const coding = part.category === "defence" ? items[part.of] : items[index];
      const nextInt = seededInt(`${open.id}:${index}`);
      const item = !coding
        ? missingView(title)
        : part.category === "defence"
          ? rankedView(defenceItem(coding, part.of), title, nextInt)
          : rankedView(coding.item, title, nextInt);
      return { index, category: part.category, title, item };
    });
    const built: CachedGameParts = { gameId: open.id, items, parts };
    if (openId === open.id) cachedGame = built;
    return built;
  }

  function buildGameView(
    track: Track,
    open: OpenGame,
    parts: CachedGameParts["parts"],
    answers: readonly (Answer | null)[],
  ): GameView {
    return {
      id: open.id,
      kind: open.kind,
      track,
      tier: open.tier,
      startedAt: open.startedAt,
      endsAt: open.endsAt,
      timeLeftMs: Math.max(0, open.endsAt - now()),
      passPercent: PASS_PERCENT,
      parts: parts.map((part) => ({ ...part, answer: answers[part.index] ?? null })),
    };
  }

  async function gameView(track: Track, open: OpenGame): Promise<GameView> {
    const [{ parts }, answers] = await Promise.all([gameParts(open), loadAnswers(open)]);
    return buildGameView(track, open, parts, answers);
  }

  /**
   * Ends the open game: marks every answered part in one batch, records the end attempt and
   * keeps the result. A second call while it runs gets the same result.
   */
  function finish(track: Track, open: OpenGame, timedOut: boolean): Promise<GameResult> {
    const running = finishing.get(open.id);
    if (running) return running;
    const folder = syncFolder();
    const run = (async (): Promise<GameResult> => {
      const [built, answers] = await Promise.all([
        gameParts(open),
        serializeGameFile(() => loadAnswers(open, folder).then((a) => [...a])),
      ]);
      const { items } = built;
      const scores: PartScore[] = open.parts.map((part, i) =>
        (part.category === "defence" ? items[part.of] : items[i])
          ? { got: 0, of: 1 }
          : { got: 0, of: 0 },
      );
      const entries: { index: number; entry: BatchEntry }[] = [];
      for (const [index, part] of open.parts.entries()) {
        const answer = answers[index];
        const coding = part.category === "defence" ? items[part.of] : items[index];
        if (!answer || !coding) continue;
        const item =
          part.category === "defence"
            ? defenceItem(coding, part.of, answers[part.of] ?? null)
            : coding.item;
        entries.push({ index, entry: { subconcept: coding.subconcept, item, answer } });
      }
      const marks = await engine().markBatch(entries.map((e) => e.entry));
      const feedback: (string | null)[] = open.parts.map(() => null);
      const marked: (ItemMarks | null)[] = open.parts.map(() => null);
      for (const [k, e] of entries.entries()) {
        const mark = marks[k];
        if (!mark) continue;
        scores[e.index] = mark.score;
        marked[e.index] = itemMarks(mark);
        if (open.parts[e.index]?.category === "defence") {
          feedback[e.index] = mark.parts[0]?.feedback ?? null;
        }
      }
      const review = await reviewOf(open, built, answers, marked);
      const end: Attempt = {
        id: `${open.id}:end`,
        at: now(),
        contentVersion: "",
        kind: open.kind,
        phase: "end",
        gameId: open.id,
        track,
        tier: open.tier,
        results: scores,
      };
      suppressChanged += 1;
      try {
        const recorded = await ladder.record([end]);
        const step = recorded.steps[0];
        const event = step?.events.find((e) => e.kind === "game");
        if (!step || event?.kind !== "game") {
          if (openId === open.id) openId = null;
          throw new Error("This game was already finished on another computer");
        }
        if (openId === open.id) openId = null;
        await serializeGameFile(async () => {
          await rm(savedPath(folder), { force: true });
          if (cachedAnswers?.folder === folder && cachedAnswers.gameId === open.id) {
            cachedAnswers = null;
          }
        });
        const games = step.state.games[track];
        const result: GameResult = {
          gameId: open.id,
          kind: open.kind,
          track,
          tier: open.tier,
          percent: event.percent,
          passed: event.passed,
          passPercent: PASS_PERCENT,
          before: recorded.before[track],
          after: recorded.after[track],
          rrChange: step.rr,
          cooldownUntil: open.kind === "promotion" && step.rr < 0 ? games.cooldownUntil : null,
          nextProbe: open.kind === "placement" && event.passed ? games.placementNext : null,
          timedOut,
          parts: open.parts.map((part, i) => {
            const s = scores[i];
            return {
              category: part.category,
              title: partTitle(open.parts, i),
              topic:
                part.category === "defence" ? null : (placeOf(part.subconceptId)?.name ?? null),
              credit: s && s.of > 0 ? s.got / s.of : null,
              feedback: feedback[i] ?? null,
            };
          }),
        };
        // Kept in the game's account folder until seen, even if the account changed meanwhile.
        const saved: z.input<typeof SavedReviewSchema> = { version: app.getVersion(), review };
        await writeAtomic(reviewPath(folder), JSON.stringify(saved));
        await writeAtomic(resultPath(folder), JSON.stringify(result));
        if (ladder.folder() === folder) {
          if (cachedGame?.gameId === open.id) cachedGame = null;
          results.set(open.id, result);
        }
        return result;
      } finally {
        suppressChanged -= 1;
      }
    })();
    finishing.set(open.id, run);
    void run
      .finally(() => {
        finishing.delete(open.id);
        changed();
      })
      .catch(() => undefined);
    return run;
  }

  /** Finishes the open game once its time is up, when this computer may write. */
  async function settle(): Promise<void> {
    const found = await openGame();
    if (!found || !deps.canWrite() || now() < found.open.endsAt) return;
    await finish(found.track, found.open, true).catch((error: unknown) =>
      console.error("A game that ran out of time could not be finished:", error),
    );
  }

  /** Next-day reimplementations and spaced reviews due at `at`, oldest first. */
  async function computeDueWork(due: DueState, at: number): Promise<DueWork[]> {
    const reimpls: { key: string; subconceptId: string; itemId: string }[] = [];
    for (const [key, solvedAt] of due.solvedAt) {
      const days = daysBetween(solvedAt, at);
      if (days < 1 || days > REIMPLEMENT_DUE_DAYS) continue;
      const done = due.reimplemented.get(key);
      if (done?.passed || (done && daysBetween(done.lastAt, at) < 1)) continue;
      const [subconceptId = "", , itemId = ""] = key.split("/");
      reimpls.push({ key, subconceptId, itemId });
    }
    const reviews: { subconceptId: string; count: number }[] = [];
    for (const [subconceptId, review] of due.reviews) {
      const interval =
        REVIEW_INTERVALS_DAYS[Math.min(review.step, REVIEW_INTERVALS_DAYS.length - 1)] ?? 1;
      if (daysBetween(review.lastAt, at) < interval) continue;
      reviews.push({ subconceptId, count: review.count });
    }
    const needed = [
      ...new Set([...reimpls.map((r) => r.subconceptId), ...reviews.map((r) => r.subconceptId)]),
    ];
    const loaded = new Map(
      await Promise.all(needed.map(async (id) => [id, await subconceptContent(id)] as const)),
    );
    const out: DueWork[] = [];
    for (const { key, subconceptId, itemId } of reimpls) {
      const subconcept = loaded.get(subconceptId);
      const item = subconcept && findItem(subconcept, { section: "exercises", id: itemId });
      if (!subconcept || item?.kind !== "code") continue;
      out.push({
        view: {
          id: `reimplement-${hash(key)}`,
          kind: "reimplement",
          problem: item.title,
          rrUpTo: REIMPLEMENT_RR,
        },
        subconcept,
        item: blankStarter(item),
        title: item.title,
      });
    }
    for (const { subconceptId, count } of reviews) {
      const subconcept = loaded.get(subconceptId);
      const pool = subconcept ? reviewPool(subconcept) : [];
      const seedHash = hash(`${subconceptId}:${count}`);
      const item = pool[Number.parseInt(seedHash.slice(0, 8), 16) % Math.max(1, pool.length)];
      if (!subconcept || !item) continue;
      out.push({
        view: {
          id: `review-${seedHash}`,
          kind: "review",
          fromTier: subconcept.tier,
          rrOnFail: REVIEW_FAIL_RR,
        },
        subconcept,
        item,
        title: "Spaced review",
      });
    }
    return out;
  }

  /** Reuses the due list until the active log changes or the local calendar day rolls over. */
  function dueWork(due: DueState, at: number): Promise<DueWork[]> {
    const folder = ladder.folder();
    const day = startOfDay(at);
    const revision = dueRevision;
    if (
      cachedDue &&
      cachedDue.folder === folder &&
      cachedDue.revision === revision &&
      cachedDue.day === day
    ) {
      return cachedDue.promise;
    }
    const promise = computeDueWork(due, at);
    const entry = { folder, revision, day, promise };
    cachedDue = entry;
    void promise.catch(() => {
      if (cachedDue === entry) cachedDue = null;
    });
    return promise;
  }

  async function findDue(id: string): Promise<DueWork> {
    const { due } = await ladder.current();
    const found = (await dueWork(due, now())).find((w) => w.view.id === id);
    if (!found) throw new Error("This is no longer due");
    return found;
  }

  /**
   * What a track offers at `at`, from the state with its weekly drops applied. While placement is
   * on offer it comes first: the promotion game and the rank defence wait until the player has
   * played placement to its end or declined it. The weekly drop does not wait.
   */
  function trackRanked(
    state: LadderState,
    track: Track,
    at: number,
    drops: TrackRanked["drops"],
  ): TrackRanked {
    const games = state.games[track];
    const rank = state.ranks[track];
    const closed = track === "system-design" && !systemDesignOpen(state.ranks.dsa);
    const order = PLACEMENT_TIERS[track];
    const placement =
      games.placementOffer && !closed
        ? {
            tier: games.placementOffer,
            probes: order.slice(order.indexOf(games.placementOffer)),
            minutes: PLACEMENT_MINUTES[games.placementOffer],
            passPercent: PASS_PERCENT,
          }
        : null;
    const elsewhere = openId !== null && games.open?.id !== openId;
    const blocked = (kind: GameKind) =>
      elsewhere
        ? "A game is in progress"
        : placement
          ? PLACEMENT_FIRST
          : gameBlocked(state, track, kind, rank.tier, at);
    const promotionBlocked = blocked("promotion");
    const cooling =
      !placement && rank.subtier === 3 && rank.rr >= 100 && !games.open && at < games.cooldownUntil;
    const dropAt = nextDropAt(games);
    return {
      placement,
      placementRetake: !games.placementOffer && !closed && openId === null,
      promotion: !promotionBlocked
        ? {
            state: "available",
            tier: rank.tier,
            minutes: GAMES.promotion.minutes,
            passPercent: PASS_PERCENT,
          }
        : cooling
          ? { state: "cooling-down", tier: rank.tier, until: games.cooldownUntil }
          : { state: "locked", tier: rank.tier, why: promotionBlocked },
      nextDropAt: dropAt,
      defence:
        !closed && !blocked("defence")
          ? {
              state: "available",
              tier: rank.tier,
              minutes: GAMES.defence.minutes,
              passPercent: PASS_PERCENT,
            }
          : {
              state: "closed",
              opensAt: dropAt === null || placement ? null : dropAt - DEFENCE_WINDOW_MS,
            },
      drops,
      placedTier: games.placedTier,
    };
  }

  /** Wakes at the next moment status changes by itself: midnight, a deadline, a cooldown, a drop. */
  function arm(state: LadderState, at: number): void {
    if (timer) clearTimeout(timer);
    const moments = [nextDay(at)];
    for (const track of TRACKS) {
      const games = state.games[track];
      const dropAt = nextDropAt(games);
      if (games.open) moments.push(games.open.endsAt);
      if (games.cooldownUntil > at) moments.push(games.cooldownUntil);
      if (dropAt !== null) moments.push(dropAt, dropAt - DEFENCE_WINDOW_MS);
    }
    const wake = Math.min(...moments.filter((m) => m > at));
    timer = setTimeout(
      () => {
        changed();
        deps.onClockTick?.();
      },
      Math.min(MAX_TIMER_MS, Math.max(1_000, wake - at + 50)),
    );
    timer.unref();
  }

  const seenPath = (folder = syncFolder()) => join(folder, "ranked-seen.json");

  /** Weekly drops shown already: up to this time. */
  async function dropsSeenAt(): Promise<number> {
    const folder = syncFolder();
    if (cachedSeen?.folder === folder) return cachedSeen.at;
    const seen = await readFile(seenPath(folder), "utf8")
      .then((text) => SeenSchema.safeParse(JSON.parse(text)))
      .catch(() => null);
    const at = seen?.success ? seen.data.dropsSeenAt : 0;
    if (ladder.folder() === folder) cachedSeen = { folder, at };
    return at;
  }

  async function status(): Promise<RankedStatus> {
    syncFolder();
    await settle();
    const found = await openGame();
    const { state: folded, due, drops: recorded } = await ladder.current();
    const at = now();
    const { state, drops: since } = stateAt(folded, at);
    const seenAt = await dropsSeenAt();
    const unseen = (track: Track) =>
      [...recorded, ...since]
        .filter((d) => d.track === track && d.at > seenAt)
        .map(({ at: dropAt, rank }) => ({ at: dropAt, rank }));
    arm(state, at);
    return {
      tracks: {
        dsa: trackRanked(state, "dsa", at, unseen("dsa")),
        "system-design": trackRanked(state, "system-design", at, unseen("system-design")),
      },
      game: found ? await gameView(found.track, found.open) : null,
      lastResult: await lastResult(),
      due: (await dueWork(due, at)).map((w) => w.view),
    };
  }

  let queued = false;
  let lastJson = "";
  /** Pushes rankedChanged when the status, less the ticking time left, changed. */
  function changed(): void {
    if (suppressChanged > 0 || queued) return;
    queued = true;
    setImmediate(() => {
      queued = false;
      void status().then(
        (next) => {
          const json = JSON.stringify({
            ...next,
            game: next.game && { ...next.game, timeLeftMs: 0 },
          });
          if (json === lastJson) return;
          lastJson = json;
          for (const window of BrowserWindow.getAllWindows()) {
            window.webContents.send("rankedChanged", next);
          }
        },
        (error: unknown) => console.error("Ranked status could not be worked out:", error),
      );
    });
  }

  ladder.onChange(() => {
    syncFolder();
    dueRevision += 1;
    changed();
  });
  // Populate openId right away so assertNoGame sees an open game before the first setImmediate.
  void openGame().catch(() => undefined);

  async function current(gameId: string): Promise<{ track: Track; open: OpenGame }> {
    await settle();
    const found = await openGame();
    if (found?.open.id === gameId) return found;
    throw new Error(
      results.has(gameId) || finishing.has(gameId) ? "This game has ended" : "No such game",
    );
  }

  function assertNoGame(): void {
    if (openId) throw new Error("A ranked game is in progress");
  }

  return {
    assertNoGame,
    openGameId: () => openId,
    changed,
    handlers: {
      getRanked: status,

      startGame: (trackInput, kindInput) =>
        serializeChoice(async () => {
          deps.assertCanWrite();
          const track = TrackSchema.parse(trackInput);
          const kind = GameKindSchema.parse(kindInput);
          await settle();
          if (await openGame()) throw new Error("A ranked game is already in progress");
          const at = now();
          const { state: before } = stateAt((await ladder.current()).state, at);
          const offer = before.games[track].placementOffer;
          if (kind !== "placement" && offer) throw new Error(PLACEMENT_FIRST);
          const tier = kind === "placement" ? offer : before.ranks[track].tier;
          if (!tier) throw new Error("Placement is not offered in this track");
          // A probe the old rule would refuse (the player has played since) is chosen first.
          const choice: Attempt | null =
            kind === "placement" && before.games[track].placementNext !== tier
              ? {
                  id: randomUUID(),
                  at,
                  contentVersion: "",
                  kind: "placement-choice",
                  track,
                  choice: "play",
                }
              : null;
          const state = choice ? applyAttempt(before, choice).state : before;
          const blocked = gameBlocked(state, track, kind, tier, at);
          if (blocked) throw new Error(blocked);
          const seed = randomInt(2 ** 31);
          const content = await gameContent(track, tier, kind !== "placement");
          const plan = planGame(kind, track, tier, seed, content);
          if (!plan.ok) throw new Error(plan.why);
          const judged = plan.parts.some((part, i) => {
            const item = plan.items[i];
            return (
              part.category === "defence" ||
              (item !== undefined && item !== null && isJudged(item.item))
            );
          });
          if (judged) {
            const ready = await claude.detect();
            if (ready.state !== "ready")
              throw new Error(`Claude Code is not ready (${ready.state})`);
          }
          const gameId = randomUUID();
          await saveAnswers(
            gameId,
            plan.parts.map(() => null),
          );
          const start: Attempt = {
            id: gameId,
            at,
            contentVersion: hash(plan.parts),
            kind,
            phase: "start",
            gameId,
            track,
            tier,
            seed,
            durationMs: gameMinutes(kind, tier) * 60_000,
            parts: plan.parts,
          };
          const recorded = await ladder.record(choice ? [choice, start] : [start]);
          const open = recorded.steps.at(-1)?.state.games[track].open;
          if (open?.id !== gameId) throw new Error("The game could not start");
          openId = gameId;
          claude.closeAssistants();
          if (track === "dsa") engine().warm();
          changed();
          return gameView(track, open);
        }),

      async getGame() {
        await settle();
        const found = await openGame();
        if (found?.track === "dsa") engine().warm();
        return found ? gameView(found.track, found.open) : null;
      },

      async answerGamePart(gameId, part, answerInput) {
        deps.assertCanWrite();
        const folder = syncFolder();
        const { track, open } = await current(gameId);
        if (now() > open.endsAt) {
          await finish(track, open, true);
          throw new Error("Time is up");
        }
        const answer = AnswerSchema.parse(answerInput);
        const { parts } = await gameParts(open);
        const shown = parts[part];
        if (!shown) throw new Error(`The game has no part ${part + 1}`);
        if (shown.item.kind !== answer.kind) {
          throw new Error(`Part ${part + 1} takes a ${shown.item.kind} answer`);
        }
        const answers = await serializeGameFile(async () => {
          if (ladder.folder() !== folder) throw new Error("No such game");
          const next = [...(await loadAnswers(open, folder))];
          next[part] = answer;
          await saveAnswersUnlocked(gameId, next, folder);
          return next;
        });
        changed();
        return buildGameView(track, open, parts, answers);
      },

      async runGameCode(gameId, part, program, entry) {
        const { open } = await current(gameId);
        const found = open.parts[part];
        if (!found || found.category === "defence") throw new Error("This part has no code to run");
        // The engine runs only a code item here, a coding problem or a scenario; it refuses a
        // trace or predict program until an answer is in.
        return engine().runScratch({
          subconceptId: found.subconceptId,
          ref: { section: found.section, id: found.itemId },
          program: ProgramAnswerSchema.parse(program),
          ...(entry === undefined ? {} : { entry }),
        });
      },

      async finishGame(gameId) {
        deps.assertCanWrite();
        syncFolder();
        const known = results.get(gameId);
        if (known) return known;
        const { track, open } = await current(gameId);
        return finish(track, open, now() > open.endsAt);
      },

      async getGameResult(gameId) {
        const last = await lastResult(syncFolder());
        const found =
          results.get(gameId) ??
          (await finishing.get(gameId)) ??
          (last?.gameId === gameId ? last : undefined);
        if (!found) throw new Error("No result for this game on this computer");
        return found;
      },

      getGameReview: (gameId) => savedReview(gameId),

      async startDue(id) {
        if (await openGame()) throw new Error("A ranked game is in progress");
        const work = await findDue(id);
        if (work.subconcept.track === "dsa") engine().warm();
        return {
          id,
          kind: work.view.kind,
          item: rankedView(work.item, work.title),
          rr: work.view.kind === "reimplement" ? work.view.rrUpTo : work.view.rrOnFail,
        };
      },

      async markResultSeen(gameId) {
        const folder = syncFolder();
        if ((await lastResult(folder))?.gameId === gameId) {
          await rm(resultPath(folder), { force: true });
          await rm(reviewPath(folder), { force: true });
        }
        changed();
      },

      declinePlacement: (trackInput) =>
        choosePlacement(trackInput, "decline", (state, track) =>
          Boolean(state.games[track].placementOffer),
        ),

      retakePlacement: (trackInput) =>
        choosePlacement(trackInput, "retake", (state, track) => {
          if (track === "system-design" && !systemDesignOpen(state.ranks.dsa)) {
            throw new Error(SYSTEM_DESIGN_CLOSED);
          }
          return !state.games[track].placementOffer;
        }),

      async markDropsSeen() {
        const folder = syncFolder();
        const seenAt = now();
        await writeAtomic(seenPath(folder), JSON.stringify({ dropsSeenAt: seenAt }));
        if (ladder.folder() === folder) cachedSeen = { folder, at: seenAt };
        changed();
      },

      async runDueCode(id, program, entry) {
        const work = await findDue(id);
        if (work.item.kind !== "code") throw new Error("This item has no code to run");
        return engine().runScratch({
          subconceptId: work.subconcept.id,
          ref: work.item.ref,
          program: ProgramAnswerSchema.parse(program),
          ...(entry === undefined ? {} : { entry }),
        });
      },

      async submitDue(id, answerInput) {
        deps.assertCanWrite();
        if (await openGame()) throw new Error("A ranked game is in progress");
        const work = await findDue(id);
        const answer = AnswerSchema.parse(answerInput);
        if (answer.kind !== work.item.kind) {
          throw new Error(`This takes a ${work.item.kind} answer`);
        }
        const [mark] = await engine().markBatch([
          { subconcept: work.subconcept, item: work.item, answer },
        ]);
        if (!mark) throw new Error("The answer could not be marked");
        const marks = itemMarks(mark);
        const { score, correct, complete } = marks;
        const track = work.subconcept.track;
        if (!complete) {
          const rank = (await ladder.current()).state.ranks[track];
          return {
            id,
            kind: work.view.kind,
            recorded: false,
            passed: false,
            rrChange: 0,
            before: rank,
            after: rank,
            marks,
          };
        }
        const attempt: Attempt = {
          id: randomUUID(),
          at: now(),
          subconceptId: work.subconcept.id,
          contentVersion: hash(work.item),
          kind: work.view.kind,
          section: work.item.ref.section,
          itemId: work.item.ref.id,
          got: score.got,
          of: score.of,
          correct,
          complete,
        };
        const recorded = await ladder.record([attempt]);
        changed();
        return {
          id,
          kind: work.view.kind,
          recorded: true,
          passed: correct,
          rrChange: recorded.steps[0]?.rr ?? 0,
          before: recorded.before[track],
          after: recorded.after[track],
          marks: withCases(marks, work.item),
        };
      },
    },
  };
}
