// The renderer's data API. Screens import view models only from here.
// Ranks, RR and activity come from the ladder data main derives from the local attempt log and
// syncs with the partner (getLadder, ladderChanged). Sync connection status arrives separately
// (syncStatusChanged) and hooks subscribe to the slice they read, so partner activity or a sync
// status flip does not re-render an open drill or subconcept view. The player's name and
// character come from main too: the account's when signed in, this computer's when signed out.
// Until the player is paired there is no partner (null), never a sample one. Which subconcepts the
// player has worked on and mastered comes with the ladder, lessons read are kept on this computer,
// and ./progress.ts works out from both what is done and what is next. A subconcept's rows come
// from main (getSubconceptPage), drills, exercises and questions from the drill engine (getDrills), and
// their completion from the synced ladder log (getDrillCompletion, completionsChanged). Content
// files never reach the renderer. Ranked play (placement, promotion and defence games, due
// reimplementations and reviews, weekly drops) comes from main's ranked status (getRanked,
// rankedChanged); starting and finishing a game also patch it at once (startRankedGame,
// finishRankedGame), and the game and due screens call window.prepair for the rest. The update
// waiting to install comes from main's updater (getUpdateStatus, updateStatusChanged).
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { CURRICULUM_MAP } from "../../../content/map";
import type {
  AttemptRequest,
  AttemptResult,
  GameKind,
  LadderData,
  NotesSyncStatus,
  PartnerLatestNote,
  RankedStatus,
  SessionStatus,
  SubconceptCompletion,
  SubconceptDrills,
  SyncStatus,
  UpdateStatus,
} from "../../../shared/ipc";
import { playerStanding, START_RANK } from "../../../shared/ladder";
import type {
  ActivityItem,
  LadderView,
  NextStep,
  PairView,
  PlayerIdentity,
  PlayerStanding,
  RecallOutcome,
  ShellView,
  SubconceptPlace,
  SubconceptView,
  TodayView,
  Track,
} from "../../../shared/view-models";
import { legacyIdentity } from "../profile";
import * as progress from "./progress";

export { contentVersion, nextItem } from "./progress";

/** A subconcept's drill views, or why they could not load. */
export type DrillsLoad = { drills: SubconceptDrills } | { error: string };

interface Store extends Pick<progress.Loaded, "pages" | "completions"> {
  /** Lessons read and notes nudges, which are not in the attempt log. */
  local: progress.LocalProgress;
  drills: Readonly<Record<string, DrillsLoad>>;
  /** Null until main first answers. */
  ladder: LadderData | null;
  /** Sync connection and outbox state, updated separately from ladder data. */
  sync: SyncStatus | null;
  /** Notes sync status (including oversized warnings, conflict copies and pause state). */
  notesSync: NotesSyncStatus | null;
  /** The partner's latest written note, subscribed only while the Pair screen is mounted. */
  partnerLatest: PartnerLatestNote | null;
  /** Which computer is active for the signed-in account. Null until main first answers. */
  session: SessionStatus | null;
  /** Ranked games on offer, the game in progress and due work. Null until main first answers. */
  ranked: RankedStatus | null;
  /** The update waiting to install, or null. */
  update: UpdateStatus;
}

let store: Store = {
  local: progress.savedProgress(),
  pages: {},
  completions: {},
  drills: {},
  ladder: null,
  sync: null,
  notesSync: null,
  partnerLatest: null,
  session: null,
  ranked: null,
  update: null,
};
const listeners = new Set<() => void>();

function set(next: Store): void {
  if (next === store) return;
  store = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Subscribes to one referentially stable slice of the store so unrelated updates do not re-render. */
function useSelect<T>(select: (state: Store) => T): T {
  return useSyncExternalStore(subscribe, () => select(store));
}

function message(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** Loads not yet answered, so each is asked for once. */
const loading = new Set<string>();
/** Monotonic per-subconcept completion request version so older responses never overwrite newer ones. */
const completionVersions = new Map<string, number>();

function nextCompletionVersion(id: string): number {
  const version = (completionVersions.get(id) ?? 0) + 1;
  completionVersions.set(id, version);
  return version;
}

function applyCompletions(
  incoming: Readonly<Record<string, SubconceptCompletion>>,
  versions?: ReadonlyMap<string, number>,
): void {
  let next: Record<string, SubconceptCompletion> | null = null;
  for (const [id, value] of Object.entries(incoming)) {
    if (versions && completionVersions.get(id) !== versions.get(id)) continue;
    const prev = store.completions[id];
    if (prev && JSON.stringify(prev) === JSON.stringify(value)) continue;
    next ??= { ...store.completions };
    next[id] = value;
  }
  if (next) set({ ...store, completions: next });
}

async function refreshLoadedCompletions(subconceptIds: readonly string[] | null): Promise<void> {
  const loadedIds = Object.keys(store.completions);
  const targets =
    subconceptIds === null ? loadedIds : subconceptIds.filter((id) => id in store.completions);
  if (targets.length === 0) return;
  const unique = [...new Set(targets)];
  const versions = new Map(unique.map((id) => [id, nextCompletionVersion(id)]));
  try {
    const loaded = await window.prepair.getDrillCompletions(unique);
    applyCompletions(loaded, versions);
  } catch (e: unknown) {
    console.error(`The attempt log did not load: ${message(e)}`);
  }
}

// Initial snapshot asked for once, then ladder data, sync status and completions update separately.
window.prepair.on("ladderChanged", (ladder) => {
  // Unchanged work keeps its reference, so partner activity does not re-render what reads it.
  const work = store.ladder?.work;
  const same = work !== undefined && JSON.stringify(work) === JSON.stringify(ladder.work);
  set({ ...store, ladder: same ? { ...ladder, work } : ladder });
});
window.prepair.on("syncStatusChanged", (sync) => set({ ...store, sync }));
window.prepair.on("notesSyncStatusChanged", (notesSync) => set({ ...store, notesSync }));
window.prepair.on("partnerLatestChanged", (partnerLatest) => set({ ...store, partnerLatest }));
window.prepair.on("sessionStatusChanged", (session) => set({ ...store, session }));
void window.prepair.getSessionStatus().then(
  (session) => {
    if (store.session === null) set({ ...store, session });
  },
  (e: unknown) => console.error(`The session status did not load: ${message(e)}`),
);
window.prepair.on("rankedChanged", (ranked) => set({ ...store, ranked }));
void window.prepair.getRanked().then(
  (ranked) => {
    if (store.ranked === null) set({ ...store, ranked });
  },
  (e: unknown) => console.error(`Ranked play did not load: ${message(e)}`),
);
window.prepair.on("updateStatusChanged", (update) => set({ ...store, update }));
void window.prepair.getUpdateStatus().then(
  (update) => {
    if (store.update === null) set({ ...store, update });
  },
  (e: unknown) => console.error(`The update status did not load: ${message(e)}`),
);
window.prepair.on("completionsChanged", ({ subconceptIds }) => {
  void refreshLoadedCompletions(subconceptIds);
});
void window.prepair.getLadder().then(
  ({ sync, ...ladder }) => {
    const nextLadder = store.ladder ?? ladder;
    const nextSync = store.sync ?? sync;
    if (nextLadder !== store.ladder || nextSync !== store.sync) {
      set({ ...store, ladder: nextLadder, sync: nextSync });
    }
  },
  (e: unknown) => console.error(`The ladder did not load: ${message(e)}`),
);

/** Loads what is missing of a subconcept's page and attempt-log completion in parallel. */
function ensureSubconcept(id: string): void {
  if (!id) return;
  if (!(id in store.pages) && !loading.has(`page:${id}`)) {
    loading.add(`page:${id}`);
    void window.prepair
      .getSubconceptPage(id)
      .catch((e: unknown) => {
        console.error(`The page of ${id} did not load: ${message(e)}`);
        return null;
      })
      .then((page) => {
        loading.delete(`page:${id}`);
        set({ ...store, pages: { ...store.pages, [id]: page } });
      });
  }
  ensureCompletions([id]);
}

/** Loads attempt-log completions for any missing subconcepts in a single IPC call. */
function ensureCompletions(ids: readonly string[]): void {
  const missing = [
    ...new Set(
      ids.filter((id) => id && !(id in store.completions) && !loading.has(`completion:${id}`)),
    ),
  ];
  if (missing.length === 0) return;
  const versions = new Map(missing.map((id) => [id, nextCompletionVersion(id)]));
  for (const id of missing) loading.add(`completion:${id}`);
  // A subconcept main gives no answer for counts as no attempts, so what waits on it still shows.
  const none = Object.fromEntries(
    missing.map((id) => [id, { subconceptId: id, total: 0, completed: 0, items: [] }]),
  );
  void window.prepair
    .getDrillCompletions(missing)
    .catch((e: unknown) => {
      console.error(`The attempt log did not load: ${message(e)}`);
      return {};
    })
    .then((loaded) => {
      for (const id of missing) loading.delete(`completion:${id}`);
      applyCompletions({ ...none, ...loaded }, versions);
    });
}

/** Reads a subconcept's completion from the attempt log again. */
function refreshCompletion(id: string): Promise<void> {
  if (loading.has(`completion:${id}`)) return Promise.resolve();
  const version = nextCompletionVersion(id);
  loading.add(`completion:${id}`);
  return window.prepair
    .getDrillCompletion(id)
    .catch((e: unknown) => {
      // An unreadable log counts as no attempts, so the page still shows.
      console.error(`The attempt log of ${id} did not load: ${message(e)}`);
      return { subconceptId: id, total: 0, completed: 0, items: [] };
    })
    .then((completion) => {
      loading.delete(`completion:${id}`);
      applyCompletions({ [id]: completion }, new Map([[id, version]]));
    });
}

/** Loads the subconcepts given, as an effect of the component that needs them. */
function useEnsure(ids: readonly string[]): void {
  const key = ids.join(" ");
  useEffect(() => {
    for (const id of key.split(" ")) ensureSubconcept(id);
  }, [key]);
}

/** Loads only attempt-log completions for the subconcepts given, in one batched call. */
function useEnsureCompletions(ids: readonly string[]): void {
  const key = ids.join(" ");
  useEffect(() => {
    ensureCompletions(key ? key.split(" ") : []);
  }, [key]);
}

/** Before setup has saved a name, the local player shows with placeholder identity. */
const fallbackIdentity: PlayerIdentity = { name: "You", character: "crab" };

/**
 * Hands a name and character an earlier version kept in localStorage to main, once, while signed
 * out (signed in, updateAccount would rename the account instead).
 */
let legacyHandled = false;
function adoptLegacyIdentity(ladder: LadderData): void {
  if (legacyHandled || ladder.account) return;
  legacyHandled = true;
  const legacy = legacyIdentity();
  if (ladder.local || !legacy) return;
  window.prepair.updateAccount(legacy).catch((e: unknown) => {
    console.error(`The saved name did not move to this computer's identity: ${message(e)}`);
  });
}
subscribe(() => {
  if (store.ladder) adoptLegacyIdentity(store.ladder);
});

/** This player's name and character: the account's when signed in, else this computer's own. */
export function useIdentity(): PlayerIdentity {
  const account = useSelect((s) => s.ladder?.account ?? null);
  const local = useSelect((s) => s.ladder?.local ?? null);
  const source = account ?? local ?? fallbackIdentity;
  return useMemo(
    () => ({ name: source.name, character: source.character }),
    [source.name, source.character],
  );
}

/**
 * Saves a name and character: the account's when signed in, which the partner and the account's
 * other computers see live, else this computer's own. Throws what main throws (inactive, offline).
 */
export function saveIdentity(identity: PlayerIdentity): Promise<void> {
  return window.prepair.updateAccount(identity);
}

/** Which computer is active for the signed-in account. Null until main first answers. */
export function useSessionStatus(): SessionStatus | null {
  return useSelect((s) => s.session);
}

/** A session state in which main refuses writes on this computer. */
export type BlockingSession = Exclude<SessionStatus, { state: "solo" } | { state: "active" }>;

/** True while another computer holds the session or a switch is under way: main refuses writes. */
export function sessionBlocks(status: SessionStatus | null): status is BlockingSession {
  return status !== null && status.state !== "solo" && status.state !== "active";
}

/** For key handlers outside React: whether the session cover is up. */
export function sessionBlocked(): boolean {
  return sessionBlocks(store.session);
}

/** The standing shown before main's first snapshot arrives: the start of the ladder. */
const startStanding = playerStanding(
  fallbackIdentity,
  START_RANK,
  0,
  { dsa: 0, "system-design": 0 },
  { dsa: null, "system-design": null },
  0,
);

/** Both players: the local one from the ladder snapshot and profile, the partner once paired. */
function usePlayers() {
  const ladder = useSelect((s) => s.ladder);
  const { name, character } = useIdentity();
  const me = useMemo(
    () => ({ ...(ladder?.me ?? startStanding), name, character }),
    [ladder, name, character],
  );
  const pair = ladder?.pair ?? null;
  return {
    me,
    partner: pair?.partner ?? null,
    myActivity: ladder?.myActivity ?? [],
    partnerActivity: pair?.partnerActivity ?? [],
    pair,
  };
}

/** Sync connection and pending outbox status, subscribed separately from ladder data. */
export function useSyncStatus(): SyncStatus | null {
  return useSelect((s) => s.sync);
}

/** The signed-in account, this computer's own identity and the pair, null until main says so. */
export function useAccountState(): {
  account: LadderData["account"];
  local: LadderData["local"];
  pair: LadderData["pair"];
} {
  const account = useSelect((s) => s.ladder?.account ?? null);
  const local = useSelect((s) => s.ladder?.local ?? null);
  const pair = useSelect((s) => s.ladder?.pair ?? null);
  return { account, local, pair };
}

/** The LeetCode username: the account's when signed in, else this computer's. Null when unset. */
export function useLeetcode(): string | null {
  return useSelect((s) => s.ladder?.leetcode ?? null);
}

/** Notes sync status, oversized-note warnings and conflict copy list. */
export function useNotesSyncStatus(): NotesSyncStatus | null {
  const status = useSelect((s) => s.notesSync);
  useEffect(() => {
    if (store.notesSync !== null) return;
    void window.prepair
      .getNotesSyncStatus()
      .then((next) => {
        if (store.notesSync === null) set({ ...store, notesSync: next });
      })
      .catch((e: unknown) => console.error(`Notes sync status did not load: ${message(e)}`));
  }, []);
  return status;
}

/** Ranked games on offer per track, the game in progress, the last result and due work. */
export function useRanked(): RankedStatus | null {
  return useSelect((s) => s.ranked);
}

/** Applies a change to the ranked status at once, ahead of main's rankedChanged. */
function patchRanked(change: Partial<RankedStatus>): void {
  if (store.ranked) set({ ...store, ranked: { ...store.ranked, ...change } });
}

/** Starts a game; its screen covers the app as soon as main answers. Throws what main throws. */
export async function startRankedGame(track: Track, kind: GameKind): Promise<void> {
  const game = await window.prepair.startGame(track, kind);
  patchRanked({ game });
}

/** Declines placement in the track; main's rankedChanged follows. Throws what main throws. */
export function declinePlacement(track: Track): Promise<void> {
  return window.prepair.declinePlacement(track);
}

/** Offers placement in the track again; main's rankedChanged follows. Throws what main throws. */
export function retakePlacement(track: Track): Promise<void> {
  return window.prepair.retakePlacement(track);
}

/** Ends the game; its result takes the window. Throws what main throws. */
export async function finishRankedGame(gameId: string): Promise<void> {
  const result = await window.prepair.finishGame(gameId);
  patchRanked({ game: null, lastResult: result });
}

/** The player has seen a game's result: the app comes back. */
export async function dismissResult(gameId: string): Promise<void> {
  await window.prepair.markResultSeen(gameId);
  if (store.ranked?.lastResult?.gameId === gameId) patchRanked({ lastResult: null });
}

/** The player has seen the weekly drops listed: the notice goes. */
export async function dismissDrops(): Promise<void> {
  await window.prepair.markDropsSeen();
  const tracks = store.ranked?.tracks;
  if (tracks) {
    patchRanked({
      tracks: {
        dsa: { ...tracks.dsa, drops: [] },
        "system-design": { ...tracks["system-design"], drops: [] },
      },
    });
  }
}

/** The update waiting to install, or null. */
export function useUpdateStatus(): UpdateStatus {
  return useSelect((s) => s.update);
}

/** The local player's activity, newest first. */
export function useMyActivity(): ActivityItem[] {
  return useSelect((s) => s.ladder?.myActivity ?? NO_ACTIVITY);
}

const NO_ACTIVITY: ActivityItem[] = [];

export function useShell(): ShellView {
  const { me, partner } = usePlayers();
  const dueCount = useSelect((s) => s.ranked?.due.length ?? 0);
  return { me, partner, dueCount };
}

export function useToday(): TodayView {
  const { me, partner, partnerActivity } = usePlayers();
  const due = useSelect((s) => s.ranked?.due ?? NO_DUE);
  return { me, partner, due, next: useNext(me), partnerActivity };
}

/** The player's next step, null when nothing is left at their rank, undefined while it loads. */
function useNext(me: PlayerStanding): NextStep | null | undefined {
  const work = useSelect((s) => s.ladder?.work);
  const pages = useSelect((s) => s.pages);
  const completions = useSelect((s) => s.completions);
  const choice = useMemo(
    () => (work ? progress.chooseNext(me, { pages, completions, work }) : { load: [] }),
    [me, pages, completions, work],
  );
  useEnsureCompletions("load" in choice ? choice.load : []);
  const id = "id" in choice ? choice.id : undefined;
  const view = useSubconcept(id ?? "");
  return useMemo(() => {
    if (id === null) return null;
    return view ? progress.nextStep(view) : view;
  }, [id, view]);
}

const NO_DUE: RankedStatus["due"] = [];

export function useLadder(track: Track): LadderView {
  const { me, partner } = usePlayers();
  const local = useSelect((s) => s.local);
  const work = useSelect((s) => s.ladder?.work ?? NO_WORK);
  const completions = useSelect((s) => s.completions);
  const placedTier = useSelect((s) => s.ranked?.tracks[track].placedTier ?? START_RANK[track].tier);
  // Only non-mastered in-progress subconcepts need completion data to determine their current step.
  useEnsureCompletions(progress.underWay(work));
  return useMemo(
    () => progress.ladder(local, { completions, work }, me, partner, track, placedTier),
    [local, completions, work, me, partner, track, placedTier],
  );
}

const NO_WORK: LadderData["work"] = {};

/** Where a subconcept sits in the curriculum, or null for an id the curriculum does not list. */
export function subconceptPlace(id: string): SubconceptPlace | null {
  for (const track of Object.keys(CURRICULUM_MAP) as Track[]) {
    for (const { tier, patterns } of CURRICULUM_MAP[track]) {
      for (const pattern of patterns) {
        const found = pattern.subconcepts.find((s) => s.id === id);
        if (found) return { id, name: found.name, track, tier, pattern: pattern.name };
      }
    }
  }
  return null;
}

/**
 * The subconcept page: undefined while its page or completion loads, null for a subconcept that
 * has no content file yet.
 */
export function useSubconcept(id: string): SubconceptView | null | undefined {
  const page = useSelect((s) => s.pages[id]);
  const completion = useSelect((s) => s.completions[id]);
  const work = useSelect((s) => s.ladder?.work[id]);
  const local = useSelect((s) => s.local);
  useEnsure([id]);
  return useMemo(() => {
    if (page === null) return null;
    if (!page || !completion) return undefined;
    return progress.subconceptView(local, page, {
      completions: { [id]: completion },
      work: work ? { [id]: work } : {},
    });
  }, [id, page, completion, work, local]);
}

/** A subconcept's drills, exercises and questions as the drill engine serves them. */
export function useDrills(id: string): DrillsLoad | undefined {
  const load = useSelect((s) => s.drills[id]);
  useEffect(() => {
    if (!id || id in store.drills || loading.has(`drills:${id}`)) return;
    loading.add(`drills:${id}`);
    void window.prepair
      .getDrills(id)
      .then(
        (drills): DrillsLoad => ({ drills }),
        (e: unknown): DrillsLoad => ({ error: message(e) }),
      )
      .then((loaded) => {
        loading.delete(`drills:${id}`);
        set({ ...store, drills: { ...store.drills, [id]: loaded } });
      });
  }, [id]);
  return load;
}

/**
 * Submits an attempt to the drill engine, then reads the subconcept's completion again, so rows,
 * locks and the notes nudge follow the attempt log. Throws what the engine throws.
 */
export async function submitDrillAttempt(request: AttemptRequest): Promise<AttemptResult> {
  const id = request.subconceptId;
  // Snapshot before the submit so a completionsChanged push from main cannot mask the transition.
  const before = progress.finishedSections(store.local, id, loaded());
  const result = await window.prepair.submitDrillAttempt(request);
  await refreshCompletion(id);
  setLocal(progress.nudgeFinished(store.local, id, before, loaded()));
  return result;
}

export function usePair(): PairView {
  const { me, partner, myActivity, partnerActivity, pair } = usePlayers();
  const partnerLatest = useSelect((s) => s.partnerLatest);
  const paired = pair !== null;
  useEffect(() => {
    if (!paired) return;
    let live = true;
    void window.prepair
      .watchPartnerLatest(true)
      .then((latest) => {
        if (live && latest !== store.partnerLatest) set({ ...store, partnerLatest: latest });
      })
      .catch((e: unknown) => console.error(`Partner notes did not load: ${message(e)}`));
    return () => {
      live = false;
      void window.prepair.watchPartnerLatest(false).catch(() => undefined);
    };
  }, [paired]);
  return {
    me,
    partner,
    activity: [...myActivity, ...partnerActivity].sort((a, b) => b.at - a.at),
    partnerNotes:
      paired && partnerLatest
        ? { subconcept: partnerLatest.title, body: partnerLatest.body }
        : null,
  };
}

function setLocal(next: progress.LocalProgress): void {
  if (next !== store.local) set({ ...store, local: next });
}

/** What the store has loaded, as ./progress.ts reads it. */
function loaded(): progress.Loaded {
  const { pages, completions, ladder } = store;
  return { pages, completions, work: ladder?.work ?? NO_WORK };
}

/**
 * What a graded recall match did to the player's rank; main recorded it in the ladder log when the
 * judge graded it, and the mastery it earns arrives with ladderChanged. A pass asks the player to
 * update their notes. The match started from the subconcept's page, so the page has loaded.
 */
export async function recallOutcome(subconceptId: string): Promise<RecallOutcome> {
  const result = await window.prepair.getRecallResult(subconceptId);
  if (result.passed) setLocal(progress.nudge(store.local, subconceptId, "recall"));
  return { ...result, easyUnlocked: store.pages[subconceptId]?.easyProblems ?? 0 };
}

/** Marks a Learn row of a subconcept read. */
export function markRead(subconceptId: string, key: string): void {
  setLocal(progress.markRead(store.local, subconceptId, key, loaded()));
}

/** Puts away a subconcept's notes nudge. */
export function dismissNotesNudge(subconceptId: string): void {
  setLocal(progress.dismissNudge(store.local, subconceptId));
}
