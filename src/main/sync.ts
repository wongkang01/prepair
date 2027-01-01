/// <reference types="vite/client" />
// The signed-in account, multi-device attempt sync and pair. The main process owns the WorkOS
// session (src/main/auth.ts) and the Convex connection: one ConvexClient authenticated with
// setAuth, so no token reaches the renderer and the renderer's CSP stays 'self'.
// Each account has a folder on this machine, accounts/<key>/, holding:
// - ladder-attempts.jsonl: server-confirmed attempts in exact server `seq` order.
// - pending-attempts.jsonl: local unsent attempts (the outbox).
// - sync.json: `{ lastSeq }` cursor of the highest confirmed `seq` on disk.
// A single `players.watchHead` subscription alerts every online device of the account when
// another device writes. A serialized pull-then-push loop keeps every device in exact server
// `seq` order, uses the `prevSeq` fast path when no other device wrote concurrently, and guards
// every write with `sessionEpoch` so sign-out or account switch mid-sync never leaks across accounts.
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { hostname } from "node:os";
import { dirname, join } from "node:path";
import { ConvexClient, ConvexHttpClient } from "convex/browser";
import type { FunctionReturnType } from "convex/server";
import { ConvexError } from "convex/values";
import { app, BrowserWindow } from "electron";
import { z } from "zod";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import type { IpcHandlers, LadderData, LadderSnapshot, SyncStatus } from "../shared/ipc";
import {
  type Attempt,
  loadRanks,
  playerStanding,
  rrSinceBuckets,
  TRACKS,
  WEEK_MS,
  weeklyDrops,
} from "../shared/ladder";
import { LEETCODE_USERNAME } from "../shared/leetcode";
import type { ActivityItem, CharacterId, PlayerIdentity, Track } from "../shared/view-models";
import { type Auth, type AuthUser, openAuth, SignInError, workosConfig } from "./auth";
import { nextDay, now, startOfDay } from "./clock";
import { type Ladder, ladderPath, readLog } from "./ladder";
import { checkLeetcode } from "./leetcode";

type SyncHandlers = Pick<
  IpcHandlers,
  | "getLadder"
  | "getRecallResult"
  | "signIn"
  | "cancelSignIn"
  | "signOut"
  | "updateAccount"
  | "createInvite"
  | "joinPair"
  | "setLeetcode"
>;

type PairView = FunctionReturnType<typeof api.pairs.view>;
type SubmitResult = FunctionReturnType<typeof api.attempts.submit>;
export type SyncHead = NonNullable<FunctionReturnType<typeof api.players.watchHead>>;

/** The signed-in player, once `players.ensure` has answered on this connection. */
export interface SignedInPlayer {
  playerId: Id<"players">;
  /** The account's folder name on this machine; differs for every account. */
  accountKey: string;
  user: AuthUser;
}

/**
 * What multi-device sync (including stage 3 notes sync) builds on. The client is authenticated as
 * `player()`; when the player changes (sign-in, sign-out, another account) listeners hear it
 * before any work for the new player starts, and work begun for an earlier player should check
 * `player()` before it writes.
 */
export interface SyncSession {
  /** The authenticated client, or null when signed out or before the player is known. */
  client(): ConvexClient | null;
  player(): SignedInPlayer | null;
  onPlayerChange(listener: (player: SignedInPlayer | null) => void): () => void;
  /** The latest `syncHeads` cursor from the shared `watchHead` subscription, or null. */
  head(): SyncHead | null;
  /** Called whenever `syncHeads` advances for the signed-in player (attempts or notes). */
  onHeadChange(listener: (head: SyncHead) => void): () => void;
  /** True while the shared Convex WebSocket is connected. */
  connected(): boolean;
  /** Called whenever the Convex WebSocket connects or disconnects. */
  onConnectionChange(listener: (connected: boolean) => void): () => void;
  /** A random id for this install, kept in device.json in the user data folder. */
  readonly deviceId: string;
  /** OS host name (trimmed of `.local`), stored in device.json and shown on other devices. */
  readonly deviceName: string;
  /** The signed-in account's folder on this machine (accounts/<key>), or null. */
  accountDir(): string | null;
  /** Drains pending attempts to Convex before releasing a handoff or quitting. */
  flushAttempts(): Promise<void>;
  /** Pulls latest attempts from Convex before becoming active after takeover. */
  pullAttempts(): Promise<void>;
  /** Registers a cleanup hook run while the Convex client is still open on sign-out/switch. */
  setBeforeSignOut(hook: (() => Promise<void>) | null): void;
  /** Registers the active-session write gate enforced on signed-in account/pair mutations. */
  setWriteGuard(guard: (() => void | Promise<void>) | null): void;
}

export interface Sync {
  handlers: SyncHandlers;
  session: SyncSession;
  /** Recomputes ladder state and pushes ladderChanged if anything moved (e.g. a weekly drop). */
  refresh(): void;
}

/** Attempts per upload; the server takes at most 100. */
const BATCH = 50;
/** Exponential backoff bounds for transient sync failures. */
const RETRY_BASE_MS = 2_000;
const RETRY_MAX_MS = 30_000;
/** Wait before asking for a token again after a refresh failed for a passing reason. */
const REAUTH_MS = 15_000;

/**
 * The deployment URL: PREPAIR_CONVEX_URL at run time (tests point it at a local backend), else
 * VITE_CONVEX_URL from the build's env (.env.local in development, the production URL in a
 * release build), else none and the app stays solo.
 */
function serverUrl(): string | null {
  const url = z.url().safeParse(process.env.PREPAIR_CONVEX_URL || import.meta.env.VITE_CONVEX_URL);
  return url.success ? url.data : null;
}

const CharacterSchema = z.enum(["crab", "turtle"]) satisfies z.ZodType<CharacterId>;
const IdentitySchema = z.object({
  name: z.string().trim().min(1).max(40),
  character: CharacterSchema,
});

/** accounts/<key>/account.json: the account's identity and LeetCode username, as last seen. */
const AccountCacheSchema = IdentitySchema.extend({ leetcode: z.string().nullable().catch(null) });
/** leetcode.json: this computer's own LeetCode username, used while signed out. */
const LocalLeetcodeSchema = z.object({ username: z.string().nullable() });
/** sync.json in an account folder: highest server `seq` written to ladder-attempts.jsonl. */
const CursorSchema = z.object({ lastSeq: z.number().int().min(0) });
/** device.json: this install's random id and display name. */
const DeviceSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(60).optional(),
});

function defaultDeviceName(): string {
  const override = process.env.PREPAIR_DEVICE_NAME?.trim();
  if (override) return override.slice(0, 60);
  const raw = hostname()
    .trim()
    .replace(/\.local$/i, "");
  return (raw || "This computer").slice(0, 60);
}
/** solo-joined.json: solo play on this machine has joined an account, so later solo play stays. */
const SoloJoinedSchema = z.object({ accountKey: z.string() });

/** The server's error code and message, for errors it raised on purpose (convex/model.ts). */
const ServerErrorSchema = z.object({ code: z.string(), message: z.string() });

function serverError(error: unknown): Error {
  if (error instanceof ConvexError) {
    const data = ServerErrorSchema.safeParse(error.data);
    if (data.success) return new Error(`${data.data.code}: ${data.data.message}`);
  }
  return error instanceof Error ? error : new Error(String(error));
}

function errorCode(error: unknown): string | null {
  if (!(error instanceof ConvexError)) return null;
  const data = ServerErrorSchema.safeParse(error.data);
  return data.success ? data.data.code : null;
}

async function readJson<T>(path: string, schema: z.ZodType<T>): Promise<T | null> {
  try {
    const parsed = schema.safeParse(JSON.parse(await readFile(path, "utf8")));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const temp = `${path}.tmp`;
  await writeFile(temp, JSON.stringify(value), { encoding: "utf8", mode: 0o600 });
  await rename(temp, path);
}

/**
 * The partner and their activity, once the group is full. Their weekly drops since their last
 * attempt show now, from their weekly clocks: their server rank is as of their last attempt.
 */
function pairOf(view: PairView | null): LadderSnapshot["pair"] {
  if (!view || view.pairedAt === null || view.code === null) return null;
  const partner = view.partners[0];
  if (!partner) return null;
  const at = now();
  const ranks = loadRanks(partner.ranks);
  const clocks: Record<Track, number | null> = { dsa: null, "system-design": null };
  for (const clock of partner.weekClocks) clocks[clock.track] = clock.at;
  const drops = TRACKS.flatMap(
    (track) => weeklyDrops(track, ranks[track], clocks[track], at).drops,
  ).map(
    (drop): ActivityItem => ({
      id: `drop:${drop.track}:${drop.at}`,
      actor: "partner",
      at: drop.at,
      event: { kind: "rank-dropped", ...drop },
    }),
  );
  return {
    partner: playerStanding(
      { name: partner.name, character: partner.character },
      ranks,
      partner.masteredCount,
      rrSinceBuckets(partner.recentRr, startOfDay(at)),
      clocks,
      at,
    ),
    partnerActivity: [
      ...view.activity
        .filter((a) => a.player === partner.id)
        .map((a): ActivityItem => ({ id: a.id, actor: "partner", at: a.at, event: a.event })),
      ...drops,
    ].sort((a, b) => b.at - a.at),
    pairedAt: view.pairedAt,
    code: view.code,
  };
}

/**
 * Opens the session saved on this machine, if any, starts multi-device attempt sync and partner
 * watching, and returns the ladder and account IPC handlers plus the shared SyncSession.
 */
export async function openSync(ladder: Ladder): Promise<Sync> {
  const userData = app.getPath("userData");
  const url = serverUrl();
  const auth: Auth = await openAuth(workosConfig());

  const devicePath = join(userData, "device.json");
  const storedDevice = await readJson(devicePath, DeviceSchema);
  const deviceId = storedDevice?.id ?? crypto.randomUUID();
  const envDeviceName = process.env.PREPAIR_DEVICE_NAME?.trim().slice(0, 60);
  const deviceName = envDeviceName || storedDevice?.name || defaultDeviceName();
  if (!storedDevice?.id || storedDevice.name !== deviceName) {
    await writeJson(devicePath, { id: deviceId, name: deviceName });
  }

  /** Monotonic counter bumped on every activate/deactivate; stale async work checks it before writing. */
  let sessionEpoch = 0;
  /** The account active on this machine: its folder, and the user it belongs to. */
  let active: { key: string; dir: string; user: AuthUser } | null = null;
  let player: SignedInPlayer | null = null;
  /** Local (signed-out) identity in userData/identity.json; seeds a brand-new account on first sign-in. */
  let localIdentity: PlayerIdentity | null = null;
  /** Live server-authoritative account identity, cached in accounts/<key>/account.json. */
  let accountIdentity: PlayerIdentity | null = null;
  /** Identity change requested while signed in before players.ensure finished (applied on create). */
  let pendingIdentity: PlayerIdentity | null = null;
  /** This computer's own LeetCode username (userData/leetcode.json); seeds a brand-new account. */
  let localLeetcode: string | null = null;
  /** The account's LeetCode username, live through watchHead and cached in account.json. */
  let accountLeetcode: string | null = null;
  /**
   * A username saved while signed in before players.ensure finished, applied once it has.
   * Undefined when none is waiting; null when the save cleared it.
   */
  let pendingLeetcode: string | null | undefined;
  let beforeSignOut: (() => Promise<void>) | null = null;
  let writeGuard: (() => void | Promise<void>) | null = null;
  let localLastSeq = 0;
  let serverHeadSeq = 0;
  let latestHead: SyncHead | null = null;
  let needPull = false;
  let client: ConvexClient | null = null;
  let authenticated = false;
  let view: PairView | null = null;
  let unsubscribeView: (() => void) | null = null;
  let unsubscribeHead: (() => void) | null = null;
  let connected = false;
  let lastError: string | null = null;
  let midnight: NodeJS.Timeout | null = null;
  let retry: NodeJS.Timeout | null = null;
  let retryAttempt = 0;
  let reauth: NodeJS.Timeout | null = null;
  const playerListeners = new Set<(player: SignedInPlayer | null) => void>();
  const headListeners = new Set<(head: SyncHead) => void>();
  const connectionListeners = new Set<(connected: boolean) => void>();

  let lastLadderJson: string | null = null;
  let lastSyncJson: string | null = null;

  const identityPath = join(userData, "identity.json");
  localIdentity = await readJson(identityPath, IdentitySchema);
  const leetcodePath = join(userData, "leetcode.json");
  localLeetcode = (await readJson(leetcodePath, LocalLeetcodeSchema))?.username ?? null;

  /** Caches the account's identity and username in its folder, for the next start offline. */
  function cacheAccount(dir: string): void {
    if (!accountIdentity) return;
    void writeJson(join(dir, "account.json"), {
      ...accountIdentity,
      leetcode: accountLeetcode,
    }).catch(() => undefined);
  }

  async function buildState(): Promise<{ data: LadderData; sync: SyncStatus }> {
    const [mine, pending] = await Promise.all([ladder.mine(), ladder.pendingCount()]);
    const syncingNow =
      pending > 0 || needPull || serverHeadSeq > localLastSeq || (active !== null && !player);
    const sync: SyncStatus = !active
      ? auth.signingIn()
        ? { state: "signing-in" }
        : { state: "signed-out", error: lastError }
      : {
          state: !connected || !player ? "offline" : syncingNow ? "syncing" : "synced",
          pending,
          error: lastError,
        };
    const data: LadderData = {
      me: mine.standing,
      myActivity: mine.activity,
      work: mine.work,
      account: active && {
        email: active.user.email,
        name:
          accountIdentity?.name ??
          localIdentity?.name ??
          active.user.firstName ??
          active.user.email.split("@")[0] ??
          "",
        character: accountIdentity?.character ?? localIdentity?.character ?? "crab",
      },
      local: localIdentity,
      pair: active ? pairOf(view) : null,
      leetcode: active ? accountLeetcode : localLeetcode,
    };
    return { data, sync };
  }

  async function snapshot(): Promise<LadderSnapshot> {
    const { data, sync } = await buildState();
    return { ...data, sync };
  }

  // Changes come in bursts (pull confirmed, push confirmed, view updated); coalesce and diff.
  let broadcastQueued = false;
  function changed(): void {
    if (broadcastQueued) return;
    broadcastQueued = true;
    setImmediate(() => {
      broadcastQueued = false;
      void buildState().then(({ data, sync }) => {
        const windows = BrowserWindow.getAllWindows();
        if (windows.length === 0) return;
        const dataJson = JSON.stringify(data);
        if (dataJson !== lastLadderJson) {
          lastLadderJson = dataJson;
          for (const window of windows) window.webContents.send("ladderChanged", data);
        }
        const syncJson = JSON.stringify(sync);
        if (syncJson !== lastSyncJson) {
          lastSyncJson = syncJson;
          for (const window of windows) window.webContents.send("syncStatusChanged", sync);
        }
      });
    });
  }

  function broadcastCompletions(subconceptIds: string[] | null): void {
    if (subconceptIds !== null && subconceptIds.length === 0) return;
    for (const window of BrowserWindow.getAllWindows()) {
      window.webContents.send("completionsChanged", { subconceptIds });
    }
  }

  function setPlayer(next: SignedInPlayer | null): void {
    if (player?.playerId === next?.playerId && player?.accountKey === next?.accountKey) return;
    player = next;
    for (const listener of playerListeners) listener(next);
    changed();
  }

  async function setLastSeq(seq: number, dir: string, epoch: number): Promise<void> {
    if (epoch !== sessionEpoch) return;
    localLastSeq = seq;
    await writeJson(join(dir, "sync.json"), { lastSeq: localLastSeq });
    changed();
  }

  /**
   * Uploads a batch; if the server refuses a batch as malformed (`bad-input`), falls back to
   * one attempt at a time and skips the bad ones so they do not block the outbox forever.
   */
  async function submitBatch(
    c: ConvexClient,
    batch: Attempt[],
  ): Promise<{ result: SubmitResult | null; skippedBadIds: string[]; split: boolean }> {
    try {
      return {
        result: await c.mutation(api.attempts.submit, { attempts: batch }),
        skippedBadIds: [],
        split: false,
      };
    } catch (error) {
      if (errorCode(error) !== "bad-input") throw error;
      if (batch.length === 1) {
        const badId = batch[0]?.id;
        console.error(`Attempt ${badId} was refused and is skipped:`, error);
        return { result: null, skippedBadIds: badId ? [badId] : [], split: true };
      }
      const skippedBadIds: string[] = [];
      let lastResult: SubmitResult | null = null;
      for (const one of batch) {
        const part = await submitBatch(c, [one]);
        skippedBadIds.push(...part.skippedBadIds);
        if (part.result) lastResult = part.result;
      }
      return { result: lastResult, skippedBadIds, split: true };
    }
  }

  let syncingEpoch: number | null = null;
  let syncAgain = false;
  let inFlightSync: Promise<void> | null = null;

  function runSync(): Promise<void> {
    const epoch = sessionEpoch;
    const c = client;
    const owner = player;
    const dir = active?.dir;
    if (!c || !owner || !dir || !connected) return Promise.resolve();
    if (syncingEpoch === epoch) {
      syncAgain = true;
      return inFlightSync ?? Promise.resolve();
    }
    syncingEpoch = epoch;
    const stillValid = () =>
      epoch === sessionEpoch && client === c && player === owner && active?.dir === dir;

    const run = (async () => {
      try {
        do {
          syncAgain = false;
          while (stillValid() && connected) {
            // 1. Pull whenever the server head is ahead of us or on start / reconnect / concurrent push.
            if (needPull || serverHeadSeq > localLastSeq) {
              let after = localLastSeq;
              for (;;) {
                const page = await c.query(api.attempts.mine, { afterSeq: after });
                if (!stillValid()) return;
                if (page.attempts.length > 0) {
                  await ladder.appendConfirmed(page.attempts.map((row) => row.attempt));
                  if (!stillValid()) return;
                }
                if (page.lastSeq > localLastSeq) {
                  await setLastSeq(page.lastSeq, dir, epoch);
                  if (!stillValid()) return;
                }
                if (page.lastSeq > serverHeadSeq) serverHeadSeq = page.lastSeq;
                after = page.lastSeq;
                if (page.done) {
                  needPull = false;
                  break;
                }
              }
              continue;
            }

            // 2. Push up to one batch from the pending outbox.
            const pending = await ladder.pending();
            if (!stillValid()) return;
            if (pending.length === 0) break;
            const batch = pending.slice(0, BATCH);
            const { result, skippedBadIds, split } = await submitBatch(c, batch);
            if (!stillValid()) return;

            if (skippedBadIds.length > 0) {
              await ladder.dropPending(skippedBadIds);
              if (!stillValid()) return;
            }

            if (!result) continue;
            if (result.lastSeq > serverHeadSeq) serverHeadSeq = result.lastSeq;

            if (!split && result.prevSeq === localLastSeq) {
              // Fast path: no other device wrote between our localLastSeq and this batch.
              // Duplicates in this batch are already in confirmed (<= prevSeq); appendConfirmed
              // skips re-appending them and strips them from pending alongside the accepted ones.
              const byId = new Map(batch.map((a) => [a.id, a]));
              const assignedIds = new Set(result.assigned.map((a) => a.id));
              const duplicates = batch.filter((a) => !assignedIds.has(a.id));
              const accepted = result.assigned.flatMap((entry) => {
                const found = byId.get(entry.id);
                return found ? [{ ...found, at: entry.at }] : [];
              });
              await ladder.appendConfirmed([...duplicates, ...accepted]);
              if (!stillValid()) return;
              if (result.lastSeq > localLastSeq) {
                await setLastSeq(result.lastSeq, dir, epoch);
                if (!stillValid()) return;
              }
            } else {
              // Another device wrote concurrently (or localLastSeq lagged): pull in exact server seq order.
              needPull = true;
            }
          }
        } while (syncAgain && stillValid() && connected);

        if (stillValid()) {
          lastError = null;
          retryAttempt = 0;
          if (retry) {
            clearTimeout(retry);
            retry = null;
          }
        }
      } catch (error) {
        if (!stillValid()) return;
        lastError = serverError(error).message;
        console.error("Sync failed:", error);
        if (!retry) {
          const delay = Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** retryAttempt);
          retryAttempt += 1;
          retry = setTimeout(() => {
            retry = null;
            if (epoch === sessionEpoch) void runSync();
          }, delay);
        }
      } finally {
        if (syncingEpoch === epoch) {
          syncingEpoch = null;
          inFlightSync = null;
        }
        if (epoch === sessionEpoch) changed();
      }
    })();
    inFlightSync = run;
    return run;
  }

  function nextRefreshMs(): number {
    const at = now();
    const moments = [nextDay(at) + 1000];
    const partner = view?.partners[0];
    if (partner) {
      const ranks = loadRanks(partner.ranks);
      for (const { track, at: clock } of partner.weekClocks) {
        if (clock === null) continue;
        const after = weeklyDrops(track, ranks[track], clock, at);
        if (after.clock === null) continue;
        const nextDrop = after.clock + WEEK_MS;
        if (
          nextDrop > at &&
          weeklyDrops(track, after.rank, after.clock, nextDrop).drops.length > 0
        ) {
          moments.push(nextDrop + 50);
        }
      }
    }
    return Math.max(1_000, Math.min(...moments) - at);
  }

  function scheduleMidnight(): void {
    if (midnight) clearTimeout(midnight);
    // RR today and partner weekly drops roll over locally without re-subscribing.
    midnight = setTimeout(() => {
      changed();
      scheduleMidnight();
    }, nextRefreshMs());
  }

  /** Moves solo play into the account's pending outbox on the first sign-in on this machine. */
  async function absorbSoloIfFirstAccount(key: string, epoch: number): Promise<void> {
    const soloJoined = join(userData, "solo-joined.json");
    if (await readJson(soloJoined, SoloJoinedSchema)) return;
    const solo = await readLog(ladderPath());
    if (epoch !== sessionEpoch) return;
    if (solo.length > 0) {
      await ladder.appendPending(solo);
      if (epoch !== sessionEpoch) return;
      await writeFile(ladderPath(), "", "utf8");
    }
    await writeJson(soloJoined, { accountKey: key });
  }

  /** Once the client is authenticated: ensure the player row, watch partner & head, then sync. */
  async function ready(c: ConvexClient, epoch: number): Promise<void> {
    const account = active;
    if (!account || player || epoch !== sessionEpoch) return;
    try {
      const seed = pendingIdentity ?? localIdentity;
      const me = await c.mutation(api.players.ensure, {
        name: seed?.name ?? account.user.firstName ?? account.user.email.split("@")[0] ?? "",
        character: seed?.character ?? "crab",
      });
      if (epoch !== sessionEpoch || active !== account || client !== c) return;
      let finalIdentity: PlayerIdentity = { name: me.name, character: me.character };
      const queued = pendingIdentity;
      pendingIdentity = null;
      if (me.created && queued && (queued.name !== me.name || queued.character !== me.character)) {
        await c.mutation(api.players.update, queued);
        if (epoch !== sessionEpoch || active !== account || client !== c) return;
        finalIdentity = queued;
      }
      accountIdentity = finalIdentity;
      // A username saved during sign-in applies to any account; this computer's own seeds only a
      // brand-new one.
      const leetcode =
        pendingLeetcode !== undefined
          ? pendingLeetcode
          : me.created && localLeetcode
            ? localLeetcode
            : undefined;
      pendingLeetcode = undefined;
      if (leetcode !== undefined) {
        await c.mutation(api.players.setLeetcode, { username: leetcode });
        if (epoch !== sessionEpoch || active !== account || client !== c) return;
        accountLeetcode = leetcode;
      }
      cacheAccount(account.dir);
      lastError = null;
      needPull = true;
      setPlayer({ playerId: me.playerId, accountKey: account.key, user: account.user });
      watch(c, epoch);
      void runSync();
    } catch (error) {
      if (epoch !== sessionEpoch) return;
      lastError = serverError(error).message;
      console.error("Setting up the signed-in player failed:", error);
      changed();
    }
  }

  function watch(c: ConvexClient, epoch: number): void {
    unsubscribeView?.();
    unsubscribeHead?.();
    unsubscribeView = c.onUpdate(
      api.pairs.view,
      {},
      (next) => {
        if (epoch !== sessionEpoch) return;
        view = next;
        scheduleMidnight();
        changed();
      },
      (error) => {
        if (epoch !== sessionEpoch) return;
        lastError = serverError(error).message;
        changed();
      },
    );
    unsubscribeHead = c.onUpdate(
      api.players.watchHead,
      {},
      (head) => {
        if (epoch !== sessionEpoch || !head) return;
        latestHead = head;
        if (
          accountIdentity?.name !== head.name ||
          accountIdentity?.character !== head.character ||
          accountLeetcode !== head.leetcode
        ) {
          accountIdentity = { name: head.name, character: head.character };
          accountLeetcode = head.leetcode;
          const dir = active?.dir;
          if (dir) cacheAccount(dir);
          changed();
        }
        for (const listener of headListeners) listener(head);
        if (head.attemptsSeq > serverHeadSeq) serverHeadSeq = head.attemptsSeq;
        if (head.attemptsSeq > localLastSeq) {
          changed();
          void runSync();
        }
      },
      (error) => {
        if (epoch !== sessionEpoch) return;
        lastError = serverError(error).message;
        changed();
      },
    );
    scheduleMidnight();
  }

  function connect(epoch: number): void {
    if (!url || !active || client || epoch !== sessionEpoch) return;
    const c = new ConvexClient(url);
    client = c;
    const authenticate = () =>
      c.setAuth(
        (args) => auth.fetchToken(args),
        (isAuthenticated) => {
          if (epoch !== sessionEpoch || client !== c) return;
          authenticated = isAuthenticated;
          if (isAuthenticated) {
            void ready(c, epoch);
          } else if (auth.user()) {
            // A refresh failed for a passing reason (offline, WorkOS down): ask again later.
            if (reauth) clearTimeout(reauth);
            reauth = setTimeout(() => {
              reauth = null;
              if (epoch === sessionEpoch && client === c && auth.user()) authenticate();
            }, REAUTH_MS);
          }
          changed();
        },
      );
    c.subscribeToConnectionState((state) => {
      if (epoch !== sessionEpoch || client !== c) return;
      if (state.isWebSocketConnected === connected) return;
      connected = state.isWebSocketConnected;
      for (const listener of connectionListeners) listener(connected);
      if (connected && authenticated && player) {
        retryAttempt = 0;
        needPull = true;
        void runSync();
      }
      changed();
    });
    authenticate();
  }

  /** Makes the signed-in account active on this machine: its folder, two logs and cursor. */
  async function activate(user: AuthUser): Promise<void> {
    const key = auth.accountKey();
    if (!key || active?.key === key) return;
    sessionEpoch += 1;
    syncingEpoch = null;
    syncAgain = false;
    const epoch = sessionEpoch;
    const dir = join(userData, "accounts", key);
    active = { key, dir, user };
    const cached = await readJson(join(dir, "account.json"), AccountCacheSchema);
    accountIdentity = cached && { name: cached.name, character: cached.character };
    accountLeetcode = cached?.leetcode ?? null;
    pendingIdentity = null;
    pendingLeetcode = undefined;
    localLastSeq = (await readJson(join(dir, "sync.json"), CursorSchema))?.lastSeq ?? 0;
    serverHeadSeq = localLastSeq;
    latestHead = null;
    needPull = true;
    retryAttempt = 0;
    await ladder.switchTo({ kind: "account", dir });
    if (epoch !== sessionEpoch) return;
    await absorbSoloIfFirstAccount(key, epoch);
    if (epoch !== sessionEpoch) return;
    connect(epoch);
    changed();
  }

  /** Back to solo play. The account's folder stays, so unsent attempts upload at next sign-in. */
  async function deactivate(): Promise<void> {
    if (!active) return;
    // Release active-session claim / outgoing handoff while the Convex client is still open.
    await beforeSignOut?.().catch(() => undefined);
    sessionEpoch += 1;
    syncingEpoch = null;
    syncAgain = false;
    inFlightSync = null;
    active = null;
    accountIdentity = null;
    pendingIdentity = null;
    accountLeetcode = null;
    pendingLeetcode = undefined;
    unsubscribeView?.();
    unsubscribeView = null;
    unsubscribeHead?.();
    unsubscribeHead = null;
    for (const timer of [retry, reauth, midnight]) if (timer) clearTimeout(timer);
    retry = reauth = midnight = null;
    retryAttempt = 0;
    const c = client;
    client = null;
    const wasConnected = connected;
    authenticated = false;
    connected = false;
    if (wasConnected) {
      for (const listener of connectionListeners) listener(false);
    }
    view = null;
    localLastSeq = 0;
    serverHeadSeq = 0;
    latestHead = null;
    needPull = false;
    setPlayer(null);
    await c?.close();
    await ladder.switchTo({ kind: "solo" });
    changed();
  }

  // Account switches run one after another, so a sign-out never interleaves with a sign-in.
  let transition: Promise<void> = Promise.resolve();
  function follow(): Promise<void> {
    transition = transition
      .then(async () => {
        const user = auth.user();
        if (user && auth.accountKey() !== active?.key) {
          await deactivate();
          await activate(user);
        } else if (!user && active) {
          await deactivate();
        }
        changed();
      })
      .catch((error: unknown) => console.error("Switching accounts failed:", error));
    return transition;
  }
  // Sign-in, sign-out, a session WorkOS ended, and a sign-in starting or ending.
  auth.onChange(() => void follow());
  await follow();
  // Catch up any legacy drill attempts in the background without blocking window launch.
  void ladder.importDrills().catch((error: unknown) => {
    console.error("The drill log could not be read into the ladder log:", error);
  });
  ladder.onChange(({ subconceptIds }) => {
    broadcastCompletions(subconceptIds);
    changed();
    void runSync();
  });
  app.on("will-quit", () => {
    sessionEpoch += 1;
    for (const timer of [retry, reauth, midnight]) if (timer) clearTimeout(timer);
    void client?.close();
  });

  /** A one-shot authenticated client that fails at once when offline, for invite and join. */
  async function oneShot(): Promise<ConvexHttpClient> {
    if (!url) throw new Error("offline: No sync server is configured in this build");
    if (!player) throw new Error("signed-out: Sign in first");
    const token = await auth.fetchToken({ forceRefreshToken: false });
    if (!token) throw new Error("offline: The session could not be refreshed");
    const http = new ConvexHttpClient(url);
    http.setAuth(token);
    return http;
  }

  const session: SyncSession = {
    client: () => (player ? client : null),
    player: () => player,
    onPlayerChange(listener) {
      playerListeners.add(listener);
      return () => playerListeners.delete(listener);
    },
    head: () => latestHead,
    onHeadChange(listener) {
      headListeners.add(listener);
      return () => headListeners.delete(listener);
    },
    connected: () => connected,
    onConnectionChange(listener) {
      connectionListeners.add(listener);
      return () => connectionListeners.delete(listener);
    },
    deviceId,
    deviceName,
    accountDir: () => active?.dir ?? null,
    flushAttempts: () => runSync(),
    pullAttempts() {
      needPull = true;
      return runSync();
    },
    setBeforeSignOut(hook) {
      beforeSignOut = hook;
    },
    setWriteGuard(guard) {
      writeGuard = guard;
    },
  };

  return {
    session,
    refresh: changed,
    handlers: {
      getLadder: snapshot,

      getRecallResult: (subconceptId) => ladder.recallResult(z.string().parse(subconceptId)),

      async signIn() {
        if (auth.user()) throw new Error("busy: Already signed in; sign out first");
        try {
          await auth.signIn();
          lastError = null;
          await follow();
        } catch (error) {
          lastError = error instanceof Error ? error.message : String(error);
          changed();
          throw error instanceof SignInError ? new Error(error.message) : error;
        }
      },

      async cancelSignIn() {
        auth.cancelSignIn();
      },

      async signOut() {
        await auth.signOut();
        await follow();
      },

      async updateAccount(next) {
        const parsed = IdentitySchema.parse(next);
        if (!active) {
          localIdentity = parsed;
          await writeJson(identityPath, parsed);
          changed();
          return;
        }
        if (!player) {
          // Sign-in is still running players.ensure: hold the update so a brand-new account gets it
          // instead of silently dropping it during the pre-ensure window.
          pendingIdentity = parsed;
          return;
        }
        await writeGuard?.();
        try {
          await (await oneShot()).mutation(api.players.update, parsed);
          accountIdentity = parsed;
          cacheAccount(active.dir);
          changed();
        } catch (error) {
          throw serverError(error);
        }
      },

      async setLeetcode(raw) {
        const username = z.string().parse(raw).trim() || null;
        if (username && !LEETCODE_USERNAME.test(username)) {
          throw new Error("bad-input: Not a LeetCode username");
        }
        if (!active) {
          localLeetcode = username;
          await writeJson(leetcodePath, { username });
        } else if (!player) {
          // As with updateAccount: held until players.ensure has made the account row.
          pendingLeetcode = username;
          accountLeetcode = username;
        } else {
          await writeGuard?.();
          try {
            await (await oneShot()).mutation(api.players.setLeetcode, { username });
          } catch (error) {
            throw serverError(error);
          }
          accountLeetcode = username;
          cacheAccount(active.dir);
        }
        changed();
        return username ? checkLeetcode(username) : null;
      },

      async createInvite() {
        await writeGuard?.();
        try {
          return { code: await (await oneShot()).mutation(api.pairs.createInvite, {}) };
        } catch (error) {
          throw serverError(error);
        }
      },

      async joinPair(code) {
        await writeGuard?.();
        try {
          await (await oneShot()).mutation(api.pairs.join, {
            code: z.string().trim().min(1).max(32).parse(code),
          });
        } catch (error) {
          throw serverError(error);
        }
      },
    },
  };
}
