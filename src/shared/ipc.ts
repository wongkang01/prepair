// The typed contract between the renderer and the Electron main process.
// Each key of PrepairInvoke is also its IPC channel name, handled with ipcMain.handle.
// Each key of PrepairEvents is a channel main pushes to the renderer with webContents.send.
// Preload exposes an object that satisfies PrepairApi as window.prepair,
// and main registers one handler per invoke key through IpcHandlers.
import type {
  AssistantChoice,
  AssistantContext,
  AssistantEvent,
  AssistantModel,
  AssistantPhase,
  AssistantQuestion,
  AssistantTurn,
  ClaudeStatus,
  MatchEvent,
} from "../ai-host/types";
import type { HiddenTest } from "../drill-host/protocol";
import type {
  Answer,
  AttemptRequest,
  AttemptResult,
  ItemView,
  ProgramAnswer,
  ScratchRunRequest,
  ScratchRunResult,
  SubconceptCompletion,
  SubconceptDrills,
} from "../drill-host/types";
import type { GameKind, GamePartCategory } from "./ladder";
import type { NoteTree } from "./notes";
import type {
  ActivityItem,
  DueItem,
  PlayerIdentity,
  PlayerStanding,
  Rank,
  RecallOutcome,
  SubconceptPage,
  Tier,
  Track,
  TrackRank,
} from "./view-models";

export type {
  AssistantChoice,
  AssistantContext,
  AssistantEvent,
  AssistantModel,
  AssistantPhase,
  AssistantQuestion,
  AssistantTurn,
  ClaudeStatus,
  Effort,
  MatchEvent,
} from "../ai-host/types";
export type { HiddenTest } from "../drill-host/protocol";
export type * from "../drill-host/types";
export type { GameKind, GamePartCategory } from "./ladder";

export interface AppInfo {
  name: string;
  version: string;
  electronVersion: string;
}

/** A player's standing without name and character; the local player's come from the profile. */
export type Standing = Omit<PlayerStanding, keyof PlayerIdentity>;

/**
 * Where the account and uploads stand. "signed-out": solo play; `error` says why the last sign-in
 * failed, if it did. "signing-in": the browser is open at the sign-in page. "offline": signed in
 * but not connected (or not yet authenticated) to the server. `pending` counts attempts in the
 * account's local log the server has not confirmed.
 */
export type SyncStatus =
  | { state: "signed-out"; error: string | null }
  | { state: "signing-in" }
  | { state: "offline" | "syncing" | "synced"; pending: number; error: string | null };

/** A local note that exceeds the 512 KiB sync cap; kept locally intact but not uploaded. */
export interface OversizedNote {
  path: string;
  bytes: number;
  limitBytes: number;
}

/**
 * Where notes sync stands on this machine. Exposed over IPC so a future UI can surface sync
 * state, size warnings, conflict copies, or a paused shared-machine folder without new queries.
 */
export type NotesSyncStatus =
  | { state: "signed-out" }
  | { state: "paused"; reason: "different-account" }
  | {
      state: "offline" | "syncing" | "synced";
      pending: number;
      oversized: OversizedNote[];
      conflicts: string[];
      error: string | null;
    };

/** The partner's latest written note, shown in the Pair screen's notes card. */
export interface PartnerLatestNote {
  path: string;
  title: string;
  subconceptId: string | null;
  words: number;
  updatedAt: number;
  body: string;
}

/** Narrowed notesChanged payload so unrelated tabs do not reload and unchanged trees do not re-walk. */
export interface NotesChangedEvent {
  /** Normalized POSIX paths that changed, or null if the whole bundle may have changed. */
  paths: string[] | null;
  /** True when files were created/deleted/renamed or remote word counts changed. */
  treeChanged: boolean;
}

/** Result of writing a note; `conflictPath` is set if a newer remote edit protected the canonical file. */
export interface WriteNoteResult {
  conflictPath: string | null;
}

/** A computer registered for the signed-in account. */
export interface SessionDevice {
  id: string;
  /** OS host name (trimmed of `.local`), shown as "active on Mac mini". */
  name: string;
}

/**
 * Explicit active-session state for the signed-in account.
 * - `solo`: signed out; no active-computer concept applies.
 * - `checking`: just connected while another computer was recorded active; waiting briefly to
 *   see if it is still alive before taking over automatically. Writes are blocked.
 * - `active`: this computer owns the session and may record attempts and write notes.
 * - `inactive`: another live computer owns the session; writes are blocked and the player may
 *   call `takeOverSession()` ("use this computer").
 * - `handing-off`: another computer requested takeover; input is blocked while pending attempts
 *   and notes flush to the server before releasing.
 * - `taking-over`: this computer requested takeover; waiting for the previous computer to flush
 *   and release (`waiting`), then pulling the latest attempts and notes (`syncing`) before
 *   becoming `active`.
 */
export type SessionStatus =
  | { state: "solo" }
  | { state: "checking"; otherDevice: SessionDevice }
  | { state: "active"; device: SessionDevice }
  | { state: "inactive"; device: SessionDevice; activeDevice: SessionDevice }
  | {
      state: "handing-off";
      device: SessionDevice;
      toDevice: SessionDevice;
      pendingAttempts: number;
      pendingNotes: number;
    }
  | {
      state: "taking-over";
      device: SessionDevice;
      fromDevice: SessionDevice;
      phase: "waiting" | "syncing";
    };

/** What the attempt log says of a subconcept the player has touched. */
export interface SubconceptWork {
  /** A recall match on it was passed. */
  mastered: boolean;
  /** When a drill, exercise or question of it was last answered (epoch ms), or null for none. */
  lastAt: number | null;
}

/** The ladder as main derives it (src/main/ladder.ts) and syncs it (src/main/sync.ts). */
export interface LadderSnapshot {
  /** The local player, folded from the local attempt log, so it shows offline and unpaired. */
  me: Standing;
  /** The local player's activity, newest first. */
  myActivity: ActivityItem[];
  /** The subconcepts the local player has worked on or mastered, by id. */
  work: Record<string, SubconceptWork>;
  /** The signed-in account, or null when signed out. Its name and character are the account's. */
  account: (PlayerIdentity & { email: string }) | null;
  /**
   * This computer's own name and character (userData/identity.json), used while signed out and to
   * seed a brand-new account at its first sign-in. Null until first-run setup saves one.
   */
  local: PlayerIdentity | null;
  /** The partner as the server has them, or null until paired and synced once. */
  pair: {
    partner: PlayerStanding;
    /** Newest first. */
    partnerActivity: ActivityItem[];
    /** Epoch milliseconds. */
    pairedAt: number;
    code: string;
  } | null;
  sync: SyncStatus;
  /**
   * The player's LeetCode username: the account's when signed in (players.leetcode, live through
   * players.watchHead), else this computer's own (userData/leetcode.json). Null when none is set.
   */
  leetcode: string | null;
}

/**
 * What LeetCode said about a saved username, asked by main (src/main/leetcode.ts), never the
 * renderer. "unreachable": no answer in time, or one that could not be read.
 */
export type LeetcodeCheck =
  | { state: "found"; solved: { all: number; easy: number; medium: number; hard: number } }
  | { state: "not-found" }
  | { state: "unreachable" };

/** The Claude Code configuration folder prepair runs Claude Code with, on this computer. */
export interface ClaudeFolder {
  /** The chosen folder (passed as CLAUDE_CONFIG_DIR), or null for Claude Code's default. */
  configDir: string | null;
  /** Claude Code's default folder, shown when none is chosen. */
  defaultDir: string;
}

/** What the assistant can run on, and what it runs on now. */
export interface AssistantModels {
  /** What the player's Claude Code offers, in its order. */
  models: AssistantModel[];
  choice: AssistantChoice;
}

/** Ladder, account and pair state without sync status (pushed separately on ladderChanged). */
export type LadderData = Omit<LadderSnapshot, "sync">;

/** What a graded recall match did to the player's rank; the renderer adds the unlocked problems. */
export type RecallResult = Omit<RecallOutcome, "easyUnlocked">;

// Ranked play (src/main/games.ts): placement probes, promotion games, rank defences, next-day
// reimplementations and spaced reviews. Nothing here names an item's subconcept or pattern, and
// no answer key, hidden test or rubric crosses this boundary, until the work is over: a game's
// review (GameReview) and a due item's marks (DueResult) have all of them.

/** An item as a game or due work shows it: the drill engine's view without its `ref`. */
export type RankedItemView = ItemView extends infer V
  ? V extends ItemView
    ? Omit<V, "ref">
    : never
  : never;

/** A game the player can start in a track, or why not. */
export type GameOffer =
  | { state: "available"; tier: Tier; minutes: number; passPercent: number }
  /** A promotion game scored 40 to 80 percent: the next one opens at `until`. */
  | { state: "cooling-down"; tier: Tier; until: number }
  | { state: "locked"; tier: Tier; why: string };

/** What ranked play a track offers now. */
export interface TrackRanked {
  /**
   * The next placement probe, offered until the player has finished placement in the track or
   * declined it (declinePlacement): `probes` are it and the probes above it, in order. A probe's
   * result replaces the rank held. While it is offered, the promotion game is locked and the
   * defence closed (opensAt null).
   */
  placement: { tier: Tier; probes: Tier[]; minutes: number; passPercent: number } | null;
  /**
   * Placement is finished or declined here and can be offered again (retakePlacement): false
   * while it is on offer, in a track that is not open yet, and while a game is in progress.
   */
  placementRetake: boolean;
  /** The promotion game out of the tier held. */
  promotion: GameOffer;
  /**
   * When the next weekly drop happens: a week with no ranked work in the track (no RR earned,
   * no ranked game played) drops one subtier. Null before any ranked work in the track.
   */
  nextDropAt: number | null;
  /**
   * The rank defence game, which holds the rank through a quiet week: it opens DEFENCE_WINDOW_MS
   * before the next drop. Passing it counts as the week's ranked work; failing drops a subtier.
   */
  defence:
    | { state: "available"; tier: Tier; minutes: number; passPercent: number }
    | { state: "closed"; opensAt: number | null };
  /**
   * Weekly drops the player has not been shown yet (see markDropsSeen), oldest first: when each
   * week ended and the rank it left, as in "you dropped to Gold 2 after a week away".
   */
  drops: { at: number; rank: Rank }[];
  /** Tiers below this one were skipped by placement or the start rank, not cleared. */
  placedTier: Tier;
}

/** One part of a game as the renderer shows it. */
export interface GamePartView {
  index: number;
  category: GamePartCategory;
  /** "Trace 2", "Problem", "Oral defence": never the subconcept or pattern. */
  title: string;
  /** The saved answer, so a resumed game shows what was typed; null when unanswered. */
  answer: Answer | null;
  /** The oral defence is a written answer about the coding part. */
  item: RankedItemView;
}

/** A game in progress. */
export interface GameView {
  id: string;
  kind: GameKind;
  track: Track;
  tier: Tier;
  /** Epoch milliseconds by main's clock. */
  startedAt: number;
  endsAt: number;
  /** Milliseconds left when main sent this; count down from it rather than the page's clock. */
  timeLeftMs: number;
  passPercent: number;
  parts: GamePartView[];
}

/** What a finished game did. */
export interface GameResult {
  gameId: string;
  kind: GameKind;
  track: Track;
  tier: Tier;
  /** 0 to 100, to one decimal: parts' credit by weight, unmarked parts left out. */
  percent: number;
  /** Above passPercent. */
  passed: boolean;
  passPercent: number;
  before: TrackRank;
  after: TrackRank;
  /** RR lost (negative) or 0; a promotion, demotion or placement moves `after` instead. */
  rrChange: number;
  /** A promotion game at 40 to 80 percent: no promotion game before this. */
  cooldownUntil: number | null;
  /** A passed placement probe: the next probe, now offered. */
  nextProbe: Tier | null;
  /** The game ran out of time before the player finished it. */
  timedOut: boolean;
  /**
   * Per part, in order: credit 0 to 1 (0 when unanswered), or null when unmarked (the judge was
   * unavailable). The oral defence also gets the judge's feedback. Every part's answers are in
   * the game's review (getGameReview).
   */
  parts: {
    category: GamePartCategory;
    title: string;
    /** The subconcept the part came from, shown once the game is over. */
    topic: string | null;
    credit: number | null;
    feedback: string | null;
  }[];
}

/** An item's marks, as a drill shows them, without its ref or subconcept. */
export type ItemMarks = Pick<
  AttemptResult,
  "score" | "correct" | "complete" | "parts" | "code" | "followUpRuns" | "reveal"
>;

/**
 * An item's marks once its test is over. `cases`: a code item's hidden tests, in the order of its
 * results. `examples`: an oral defence's, on the same skills, as it has no recorded answer.
 */
export type ReviewedMarks = ItemMarks & {
  cases?: HiddenTest[];
  examples?: { question: string; answer: string }[];
};

/** A finished ranked game's answers, marked, with the correct ones. */
export interface GameReview {
  gameId: string;
  /** In the result's order. */
  parts: {
    item: RankedItemView;
    /** What the player had saved, or null for a part never reached, which scored 0. */
    answer: Answer | null;
    /** Where to practise it. Null, like `marks`, when a content update removed the item. */
    subconcept: { id: string; name: string } | null;
    marks: ReviewedMarks | null;
  }[];
}

/** Everything ranked the screens need, pushed on rankedChanged. */
export interface RankedStatus {
  tracks: Record<Track, TrackRanked>;
  /** The game in progress, or null. A game started on another computer resumes here. */
  game: GameView | null;
  /**
   * The last game finished on this computer, by the player or the timer, until the player has
   * seen its result (markResultSeen). It survives a restart.
   */
  lastResult: GameResult | null;
  /** Due now, for Today: next-day reimplementations, then spaced reviews. */
  due: DueItem[];
}

/** A due reimplementation or review, opened. */
export interface DueView {
  id: string;
  kind: DueItem["kind"];
  /** A reimplementation starts from a blank editor; a review shows no subconcept or pattern. */
  item: RankedItemView;
  /** What a pass pays (reimplementation) or a fail costs (review). */
  rr: number;
}

/** A submitted reimplementation or review. */
export interface DueResult {
  id: string;
  kind: DueItem["kind"];
  /**
   * False when a part could not be marked (the judge was unavailable): nothing was recorded, and
   * the work stays due.
   */
  recorded: boolean;
  passed: boolean;
  rrChange: number;
  before: TrackRank;
  after: TrackRank;
  /** With the hidden tests once recorded. */
  marks: ReviewedMarks;
}

/**
 * A downloaded update waiting to be installed, as the sidebar's update button shows it. "ready": it
 * is staged (macOS) or downloaded (Windows), and installUpdate restarts into it. "download": the
 * app cannot replace itself (outside Applications, or on a read-only disk), so installUpdate opens
 * the download page. Null when there is no update, while checking or downloading, and in builds
 * that do not update (development, tests).
 */
export type UpdateStatus = { state: "ready" | "download"; version: string } | null;

export interface PrepairInvoke {
  getAppInfo(): Promise<AppInfo>;
  detectClaude(): Promise<ClaudeStatus>;
  /** Starts a recall match on a subconcept that has content. Fails unless claude is ready. */
  startMatch(subconceptId: string): Promise<{ matchId: string; subconceptName: string }>;
  submitAnswer(matchId: string, text: string): Promise<void>;
  abortMatch(matchId: string): Promise<void>;
  /**
   * Starts an assistant conversation for the phase of the given page. Fails for a Testing page
   * and while a recall match runs. `earlier` is the conversation so far when the session
   * replaces one that was closed: for being idle, by a stopped reply or by a rewind.
   */
  startAssistant(
    context: AssistantContext,
    earlier?: AssistantTurn[],
  ): Promise<{ sessionId: string; phase: Exclude<AssistantPhase, "testing"> }>;
  /**
   * Asks on the chosen model and effort. Mentioned notes that do not exist are left out. Fails
   * when the page is now in another phase than the session, or while a match runs.
   */
  askAssistant(
    sessionId: string,
    question: AssistantQuestion,
    context: AssistantContext,
  ): Promise<void>;
  /** Ends a session, cutting off a reply in progress. */
  closeAssistant(sessionId: string): Promise<void>;
  /** The assistant's models and choice. Fails unless claude is ready. */
  getAssistantModels(): Promise<AssistantModels>;
  /**
   * Picks the model and effort for every thread's next question, kept on this computer. Fails
   * for a model Claude Code does not offer; an effort the model lacks becomes one it has.
   */
  setAssistantChoice(choice: AssistantChoice): Promise<AssistantModels>;
  /** The notes bundle as a tree. Note paths are relative to the bundle root, with "/". */
  listNotes(): Promise<NoteTree>;
  /** A note's full text, or null when it does not exist. Only .md paths inside the bundle. */
  readNote(path: string): Promise<string | null>;
  /**
   * Replaces a note atomically, creating its folders. Only .md paths inside the bundle.
   * When `expectedBase` is given and a newer synced revision from another device already landed
   * on disk, the newer file is kept and the draft is saved to a sibling conflict copy instead.
   */
  writeNote(path: string, content: string, expectedBase?: string): Promise<WriteNoteResult>;
  /**
   * Creates <kebab-name>.md in a bundle folder ("" is the root) with minimal frontmatter.
   * An existing note of that name is kept as it is. Returns the note's path either way.
   */
  createNote(folder: string, name: string): Promise<{ path: string }>;
  /** Current notes sync status (including oversized warnings, conflict copies and shared-machine pause). */
  getNotesSyncStatus(): Promise<NotesSyncStatus>;
  /** The partner's synced notes as a read-only tree, or null when signed out or unpaired. */
  listPartnerNotes(): Promise<NoteTree | null>;
  /** Reads one synced note of the partner, or null when signed out, unpaired or missing. */
  readPartnerNote(path: string): Promise<string | null>;
  /**
   * Turns the live partner-latest-note subscription on or off (refcounted by active views).
   * Returns the latest known partner note, or null.
   */
  watchPartnerLatest(active: boolean): Promise<PartnerLatestNote | null>;

  /**
   * A subconcept page's public content (src/main/page.ts), or null when the subconcept has no
   * content file. Content files stay in main.
   */
  getSubconceptPage(subconceptId: string): Promise<SubconceptPage | null>;

  // Drills: the drill engine (src/drill-host) behind src/main/drills.ts. Answer keys and hidden
  // tests stay in main; recorded answers reach the renderer only in an AttemptResult.
  /** Every playable item of a subconcept (drills, exercises, questions), with no answers. */
  getDrills(subconceptId: string): Promise<SubconceptDrills>;
  /** Marks one attempt at one item, appends it to the attempt log, and returns the result. */
  submitDrillAttempt(request: AttemptRequest): Promise<AttemptResult>;
  /**
   * Runs the player's own program in the Python runner, ungraded and unlogged: for a code item,
   * or a trace or predict item after an attempt. A new run cancels the one in progress.
   */
  runDrillCode(request: ScratchRunRequest): Promise<ScratchRunResult>;
  /** Cancels the run in progress; its runDrillCode resolves with `cancelled: true`. */
  cancelDrillRun(): Promise<void>;
  /** Attempts, best score and completion per item of a subconcept, from the attempt log. */
  getDrillCompletion(subconceptId: string): Promise<SubconceptCompletion>;
  /** Completion summaries for several subconcepts in one call. */
  getDrillCompletions(subconceptIds: string[]): Promise<Record<string, SubconceptCompletion>>;

  // Ladder, account and pair (src/main/ladder.ts, src/main/sync.ts, src/main/auth.ts). Errors carry
  // a code first in their message: "invite-used: ...", "cancelled: ...". See ErrorCode in
  // convex/model.ts and SignInFailure in src/main/auth.ts. No token ever crosses this boundary.
  getLadder(): Promise<LadderSnapshot>;
  /** What the last graded recall match on the subconcept did to the player's rank. */
  getRecallResult(subconceptId: string): Promise<RecallResult>;
  /**
   * Signs in with WorkOS AuthKit in the system browser. Resolves once signed in; rejects when
   * cancelled, timed out, or the browser hand-off fails. Fails when already signed in.
   */
  signIn(): Promise<void>;
  /** Ends a sign-in in progress; its signIn rejects with "cancelled". */
  cancelSignIn(): Promise<void>;
  /** Signs out on this machine. The account's local data stays for the next sign-in. */
  signOut(): Promise<void>;
  /** Changes the name and character the partner sees, and keeps them for the next sign-in. */
  updateAccount(identity: PlayerIdentity): Promise<void>;
  /** A single-use code a partner joins with. Fails once the pair is full, and offline. */
  createInvite(): Promise<{ code: string }>;
  /** Joins the pair an invite code belongs to. Fails offline. */
  joinPair(code: string): Promise<void>;
  /** Current active-session state for this computer. */
  getSessionStatus(): Promise<SessionStatus>;
  /** Requests graceful handoff to make this computer the active session ("use this computer"). */
  takeOverSession(): Promise<void>;
  // Ranked play (src/main/games.ts). Starting, answering, finishing and submitting are writes:
  // they fail on an inactive computer, like drills. While a game runs, drills, recall matches,
  // the assistant and due work are refused. Times are epoch milliseconds by main's clock.
  /** Games on offer per track, the game in progress, the last result and the due work. */
  getRanked(): Promise<RankedStatus>;
  /**
   * Starts the track's placement probe, promotion game or rank defence, as getRanked offers it.
   * Fails when it is not available, another game is in progress, or the game has judged parts
   * and Claude Code is not ready.
   */
  startGame(track: Track, kind: GameKind): Promise<GameView>;
  /** The game in progress, or null. A game whose time ran out is finished first. */
  getGame(): Promise<GameView | null>;
  /**
   * Saves the answer to one part; it may be changed until the game ends. Nothing is marked
   * before the end. Fails once time is up (the game is then finished).
   */
  answerGamePart(gameId: string, part: number, answer: Answer): Promise<GameView>;
  /** Runs the player's program for a coding part, ungraded, like runDrillCode. */
  runGameCode(
    gameId: string,
    part: number,
    program: ProgramAnswer,
    entry?: string,
  ): Promise<ScratchRunResult>;
  /**
   * Ends the game: marks every answered part (one judge request for the judged ones), records
   * the result and returns it. Unanswered parts score 0.
   */
  finishGame(gameId: string): Promise<GameResult>;
  /**
   * The result of a game finished on this computer since launch, or of the unseen lastResult,
   * by the timer or the player.
   */
  getGameResult(gameId: string): Promise<GameResult>;
  /**
   * The review of the game whose result is still unseen (RankedStatus.lastResult), or null: an
   * app update since the game drops it.
   */
  getGameReview(gameId: string): Promise<GameReview | null>;
  /** The player has seen the game's result: it leaves RankedStatus.lastResult, with its review. */
  markResultSeen(gameId: string): Promise<void>;
  /** Opens a due item from RankedStatus.due. Fails when it is no longer due. */
  startDue(dueId: string): Promise<DueView>;
  /** Runs the player's program for a due item, ungraded. */
  runDueCode(dueId: string, program: ProgramAnswer, entry?: string): Promise<ScratchRunResult>;
  /** Marks and records a due reimplementation or review. */
  submitDue(dueId: string, answer: Answer): Promise<DueResult>;
  /** The weekly drops in RankedStatus have been shown: they leave `drops`. */
  markDropsSeen(): Promise<void>;
  /**
   * Declines placement in the track: the player keeps the rank held, and no computer
   * of the account offers it again until a retake. Does nothing when placement is not on offer. Fails on an
   * inactive computer and while a game is in progress.
   */
  declinePlacement(track: Track): Promise<void>;
  /**
   * Offers placement in the track again, from its first probe, after it was finished or
   * declined. The rank held stays until a probe's result replaces it, and the player may decline
   * again. Does nothing while placement is on offer. Fails on an inactive computer, while a game
   * is in progress and in a track that is not open yet.
   */
  retakePlacement(track: Track): Promise<void>;
  /**
   * Saves the LeetCode username where name and character are kept ("" clears it), then asks
   * LeetCode whether the user exists. The username is saved whatever LeetCode answers. Fails like
   * updateAccount (inactive, offline) and with "bad-input" for a malformed name.
   */
  setLeetcode(username: string): Promise<LeetcodeCheck | null>;
  /** The Claude Code folder setting of this computer. */
  getClaudeFolder(): Promise<ClaudeFolder>;
  /**
   * Opens the native folder picker and uses the chosen folder for the next Claude Code session.
   * Returns the setting, unchanged when cancelled. Fails with "not-found" for a missing folder.
   */
  chooseClaudeFolder(): Promise<ClaudeFolder>;
  /** Goes back to Claude Code's default folder. */
  resetClaudeFolder(): Promise<ClaudeFolder>;
  /** The update waiting to be installed (src/main/updates.ts), or null. */
  getUpdateStatus(): Promise<UpdateStatus>;
  /**
   * The update button's action, the same as the update dialog's: restarts into a ready update, or
   * opens the download page. Fails while a recall match or a ranked game runs. Does nothing when
   * there is no update or an install has begun; a staged update that has gone is dropped.
   */
  installUpdate(): Promise<void>;
}

export interface PrepairEvents {
  matchEvent: { matchId: string; event: MatchEvent };
  assistantEvent: { sessionId: string; event: AssistantEvent };
  /** Something in the notes bundle changed on disk, by sync or another editor. */
  notesChanged: NotesChangedEvent;
  /** Notes sync status, oversized warnings or conflict copies changed. */
  notesSyncStatusChanged: NotesSyncStatus;
  /** The partner's latest written note changed (pushed only while watched). */
  partnerLatestChanged: PartnerLatestNote | null;
  /** Standing, activity, account or pair changed (sync status is pushed on syncStatusChanged). */
  ladderChanged: LadderData;
  /** Connection, sign-in or pending upload state changed. */
  syncStatusChanged: SyncStatus;
  /** Active-computer session state changed (solo, checking, active, inactive, handing-off, taking-over). */
  sessionStatusChanged: SessionStatus;
  /** Synced attempts or an account switch changed drill completion for these subconcepts (null = all). */
  completionsChanged: { subconceptIds: string[] | null };
  /**
   * Ranked play changed: a game started, was answered, ended (by the player, the timer or
   * another computer), an offer opened or closed, or due work changed (including at midnight).
   */
  rankedChanged: RankedStatus;
  /** An update finished downloading, or went. */
  updateStatusChanged: UpdateStatus;
}

export type EventChannel = keyof PrepairEvents;

export interface PrepairApi extends PrepairInvoke {
  /** Subscribes to a main-process event. Returns the unsubscribe function. */
  on<E extends EventChannel>(channel: E, listener: (payload: PrepairEvents[E]) => void): () => void;
  /**
   * Writes a note before the page unloads. Synchronous, so it lands before the window closes;
   * use writeNote everywhere else. `expectedBase` is as in writeNote.
   */
  saveNoteNow(path: string, content: string, expectedBase?: string): void;
}

/** The synchronous channel behind saveNoteNow. */
export const SAVE_NOTE_NOW = "saveNoteNow";

export type IpcChannel = keyof PrepairInvoke;

/** Main-process implementation of every channel. Handlers may be sync or async. */
export type IpcHandlers = {
  [C in IpcChannel]: (
    ...args: Parameters<PrepairInvoke[C]>
  ) => Awaited<ReturnType<PrepairInvoke[C]>> | ReturnType<PrepairInvoke[C]>;
};
