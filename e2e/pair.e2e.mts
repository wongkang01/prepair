// End-to-end test of sign-in and pair sync, at the level of main's typed IPC: built app
// instances, each with its own user data folder, against the isolated Convex backend and WorkOS
// emulator of ./cloud.mts. Player A connects to Convex through a TCP proxy the test can cut, to
// play offline. Windows sign in through the browser stand-in of ./cloud.mts; invites, joins and
// most sign-ins go through the typed IPC calls (account.e2e.mts drives the same through the
// screens); drills are marked by the real drill engine; what player B sees is read from B's
// window. Players with no window get their access tokens from the emulator directly.
// Screenshots, the server's attempt rows and a result file go to artifacts/e2e-pair/<timestamp>/.
//
// Ways sign-in and pair sync can fail, and the step that covers each:
// - A sign-in cannot be cancelled, never times out, or accepts a callback it did not start
//   (another `state`): "sign-in failure modes".
// - Solo play is lost at the first sign-in, or uploaded twice: "A and B sign in and pair".
// - A's attempt never reaches B, or only after a reload: "B sees A's drill live".
// - An attempt made offline is lost, is lost when the app quits before the network returns, or
//   arrives twice: "an offline attempt arrives exactly once".
// - A crash after the server stored a batch but before the cursor was saved uploads it again and
//   counts twice: "a crash mid-sync uploads nothing twice".
// - An invite works twice, works for its own creator, or lets a third player into a full pair:
//   "invites".
// - A player submits attempts as someone else, by naming another player, reusing another
//   player's attempt id, with no token, or with a token WorkOS did not sign: "forged ownership".
// - A token reaches the renderer, or the refresh token is on disk in plain text: the same test.
// - A clock ahead of the server's puts attempts in the partner's future, or a clock behind it
//   changes which attempt earns RR: "clock differences".
// - A second machine starts without the account's history or pair, uploads it again, or signing
//   out throws local data away: "a fresh machine signs in to the same account".
// - Another account signed in on the same machine sees or uploads the first one's data:
//   "another account on the same machine".
// - A session WorkOS ended keeps the app signed in, or a passing refresh failure signs it out:
//   "refresh failures".
// - Batched recompute drops rows across batch boundaries, double-pays an item across batches, or
//   diverges from live folding: "batched recompute matches the live fold".
// - A wrong or zero-RR attempt re-runs the partner's view, or a player's own attempt re-runs
//   their own view: "pairs.view skips self and no-op attempts".
// - Two machines signed in to the same account fail to pull each other's attempts live without a
//   restart, or a drill solved on one machine never shows as done on the other:
//   "two machines on one account sync attempts and drill completion live".
// - Two machines on the same account play offline and reconnect in either order, ending with
//   different server-ordered logs, missing or duplicate attempts, or different ranks; or a crash
//   between server commit and local bookkeeping loses an unsent attempt or duplicates a committed
//   one: "two machines offline on one account converge in either reconnect order".
// - Signing out mid-sync and signing in as another account leaks queued attempts, cursor state,
//   notes or completions into the wrong account, or deletes the first account's notes on disk:
//   "signing out mid-sync and switching accounts leaks nothing".
// - A trace or predict drill solved on one machine fails to unlock scratch "Run" on another
//   machine: "two machines on one account sync attempts and drill completion live".
// - Untouched generated starter notes upload on sign-in, an edit on one machine fails to update
//   the other machine's disk and open note tab live without a reload, or a pulled note echoes
//   back in an upload loop: "notes sync live across two machines, skip untouched starters, and do not loop".
// - Notes edited by an outside tool while closed are missed on launch, renames or deletes fail
//   to propagate, or deleting a curriculum note deletes it instead of resetting to the starter:
//   "external edits while closed, deletes, renames and curriculum reset sync cleanly".
// - Offline edits to the same note on two machines lose one player's text, fail to sync the
//   conflict copy to both devices, or an idempotent retry after a dropped response creates a
//   false conflict: "offline note conflict creates a synced conflict copy, and idempotent retry makes no false conflict".
// - A machine left with a stale open note overwrites a newer revision when the player takes over:
//   "offline note conflict creates a synced conflict copy, and idempotent retry makes no false conflict".
// - A note over 512 KiB uploads anyway, is truncated or deleted locally, or fails to report its
//   oversized warning in sync status: "a note over 512 KiB stays intact locally, does not upload, and reports oversized status".
// - A partner cannot see real synced notes on the Pair screen or via list/read, can write the
//   other player's notes, or a signed-out caller reads private notes:
//   "partner lists and reads notes live on Pair screen, cannot write them, and signed-out callers get nothing".
// - A lone computer fails to become active immediately, a second live computer fails to stay
//   inactive naming the holder, or main allows writes (drills, matches, notes, account, pair)
//   from an inactive computer: "active session: sole computer, write blocking, graceful handoff, switch back, normal quit, and crash recovery".
// - Takeover drops a debounced note edit or pending attempt, skips intermediate handoff states,
//   fails to switch back, hangs on normal quit, or leaves a crashed computer holding the session:
//   the same test.
// - Two computers starting simultaneously end with 0 or 2 active computers, simultaneous takeovers
//   from 2 of 3 computers diverge, takeover mid-upload loses or duplicates work, a network drop
//   mid-handoff stalls takeover or loses offline work on reconnect, or signing out / switching
//   accounts mid-handoff leaves a stuck handoff or leaks data:
//   "active session races: simultaneous start, three computers, simultaneous takeover, mid-upload, network drop, and sign-out".
// - First sign-in fails to seed from local identity, a second computer overwrites the account name
//   with its own local name, a live rename fails to reach another computer without reload, or
//   signing out fails to restore the local solo identity; the same for the LeetCode username,
//   which is also lost when saved before the account row exists, or left different on two
//   computers that save different names one after the other:
//   "account identity: first sign-in seeds from local identity, live rename syncs across computers, sign-out restores local".
//
// Runs under Node's test runner, like app.e2e.mts. Run with `bun run test:e2e:pair`, which
// builds first. Needs the network once, to download the backend binary into the Convex CLI's cache.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { ConvexClient, ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";
import { api } from "../convex/_generated/api.js";
import type { Answer, LadderSnapshot, SessionStatus } from "../src/shared/ipc";
import type { Attempt } from "../src/shared/ladder";
import type { PlayedAnswers } from "./answers";
import {
  backendUrl,
  baseEnv,
  browser,
  CLIENT_ID,
  convexCli,
  crashApp,
  createProxy,
  email,
  emulator,
  ladder,
  launch,
  notesFolderOf,
  notesSyncStatus,
  type Person,
  type Player,
  pageOf,
  quit,
  root,
  sessionStatus,
  signIn,
  startCloud,
  stopCloud,
  type TcpProxy,
  table,
  takeOver,
  tokenFor,
  untilCondition,
  untilLadder,
  untilNotesSync,
  untilSession,
  work,
  workosUrl,
} from "./cloud.mts";

const artifactDir = join(
  root,
  "artifacts",
  "e2e-pair",
  new Date().toISOString().replace(/[:.]/g, "-"),
);
const HASH_TRACKING = "dsa.arrays.hash-tracking";
const checks: { name: string; detail: string }[] = [];

function passed(name: string, detail: string): void {
  checks.push({ name, detail });
}

/** A signed-in client for a person with no window, and their player, made on first use. */
async function clientFor(
  person: Person,
  character: "crab" | "turtle" = "crab",
): Promise<{ http: ConvexHttpClient; token: string; playerId: string }> {
  const { token } = await tokenFor(person);
  const http = new ConvexHttpClient(backendUrl);
  http.setAuth(token);
  const name = person.charAt(0).toUpperCase() + person.slice(1);
  const { playerId } = await http.mutation(api.players.ensure, { name, character });
  return { http, token, playerId };
}

/** A JWT in the shape WorkOS issues, signed with a key WorkOS never had. */
function forgedToken(userId: string): string {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const body = `${part({ alg: "RS256", typ: "JWT", kid: "forged" })}.${part({
    iss: `${workosUrl}/user_management/${CLIENT_ID}`,
    sub: userId,
    iat: now,
    exp: now + 300,
  })}`;
  return `${body}.${sign("sha256", Buffer.from(body), privateKey).toString("base64url")}`;
}

const proxyA = await createProxy();
const proxyUp = () => proxyA.up();
const proxyDown = () => proxyA.down();

const A: Player = {
  name: "Ada",
  person: "ada",
  character: "crab",
  userData: join(work, "a"),
  url: () => proxyA.url(),
};
const B: Player = {
  name: "Bo",
  person: "bo",
  character: "turtle",
  userData: join(work, "b"),
  url: () => backendUrl,
};

const rrOf = (s: LadderSnapshot) =>
  s.me.tracks.dsa.state === "ranked" ? s.me.tracks.dsa.rank.rr : -1;
const pendingOf = (s: LadderSnapshot) => ("pending" in s.sync ? s.sync.pending : -1);

/** A person's account folder on a player's machine, named as src/main/auth.ts names it. */
async function accountDir(player: Player, person: Person = player.person): Promise<string> {
  const { userId } = await tokenFor(person);
  const key = createHash("sha256").update(`${workosUrl}|${userId}`).digest("hex").slice(0, 16);
  const dir = join(player.userData, "accounts", key);
  assert.ok(existsSync(dir), `${person} has an account folder on ${player.name}'s machine`);
  return dir;
}

/** The partner's side of a row of the Pair screen's versus table. */
const partnerSide = (player: Player, row: string) =>
  pageOf(player).locator(".versus .vrow").filter({ hasText: row }).locator(":scope > div").nth(2);

let shot = 0;
async function capture(player: Player, name: string): Promise<void> {
  const page = pageOf(player);
  await page.waitForFunction(() => [...document.images].every((img) => img.complete));
  shot += 1;
  await page.screenshot({
    path: join(artifactDir, `${String(shot).padStart(2, "0")}-${player.name}-${name}.png`),
  });
}

async function nav(player: Player, screen: string): Promise<void> {
  const page = pageOf(player);
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("button", { name: screen })
    .click();
  await page.getByRole("heading", { level: 1, name: screen }).waitFor();
}

// Right answers from the content file's recorded ones, as app.e2e.mts gets them.
const answers: PlayedAnswers = JSON.parse(
  execFileSync("bun", ["e2e/answers.ts", HASH_TRACKING], { cwd: root, env: baseEnv() }).toString(),
)[HASH_TRACKING];

function right(ref: string): Answer {
  const found = answers[ref];
  if (!found) throw new Error(`No recorded answer for ${ref}`);
  return found.right;
}

/** Plays one drill through the drill engine, as the drill pane submits it. */
async function playDrill(player: Player, ref: string): Promise<void> {
  const [section, id] = ref.split("/");
  const result = await pageOf(player).evaluate(
    (request) => window.prepair.submitDrillAttempt(request),
    {
      subconceptId: HASH_TRACKING,
      ref: { section: section as "drills", id: id ?? "" },
      answer: right(ref),
      durationMs: 30_000,
    },
  );
  assert.equal(result.correct, true, `${ref} was marked right`);
  assert.equal(result.logged, true);
}

/** An attempt as a server row holds it. */
function attemptOf(value: unknown): Attempt {
  assert.ok(typeof value === "object" && value !== null && "kind" in value && "id" in value);
  return value as Attempt;
}

/** A person's player row on the server, found by their WorkOS user id. */
async function playerRowOf(person: Person): Promise<Record<string, unknown>> {
  const { userId } = await tokenFor(person);
  const row = table("players").find((p) => String(p.tokenIdentifier).endsWith(`|${userId}`));
  assert.ok(row, `${person} has a player on the server`);
  return row;
}

/** A person's attempt rows on the server. */
async function serverAttemptsOf(person: Person): Promise<Record<string, unknown>[]> {
  const player = await playerRowOf(person);
  return table("attempts").filter((a) => a.player === player._id);
}

/** A person's noteMeta rows on the server. */
async function serverNotesOf(person: Person): Promise<Record<string, unknown>[]> {
  const player = await playerRowOf(person);
  return table("noteMeta").filter((n) => n.player === player._id);
}

const feedLines = (player: Player, text: string) =>
  pageOf(player).locator(".feed .list li", { hasText: text });

// ---------------------------------------------------------------------------------------------

before(async () => {
  mkdirSync(artifactDir, { recursive: true });
  await startCloud();
  await proxyUp();
  await Promise.all([launch(A), launch(B)]);
});

after(async () => {
  writeFileSync(
    join(artifactDir, "result.json"),
    `${JSON.stringify({ backend: backendUrl, workos: workosUrl, checks }, null, 2)}\n`,
  );
  await stopCloud();
});

let spareInvite = "";

test("a fresh launch is signed out and solo, with the player's own rank from the local log", async () => {
  const snapshot = await ladder(A);
  assert.deepEqual(snapshot.sync, { state: "signed-out", error: null });
  assert.equal(snapshot.account, null);
  assert.equal(snapshot.pair, null);
  assert.equal(rrOf(snapshot), 0);
  assert.deepEqual(await sessionStatus(A), { state: "solo" });
  passed("solo", "signed out, solo session, no pair, Gold 1 at 0 RR from an empty log");
});

test("sign-in failure modes: cancel, a callback with another state, and a timeout", async () => {
  // Cancel while the browser is open.
  await browser(A, { kind: "nothing" });
  const cancelled = pageOf(A).evaluate(() =>
    window.prepair.signIn().then(
      () => "signed in",
      (error: unknown) => String(error),
    ),
  );
  await untilLadder(A, (s) => s.sync.state === "signing-in", "A signing in");
  await pageOf(A).evaluate(() => window.prepair.cancelSignIn());
  assert.match(await cancelled, /cancelled/);
  let snapshot = await untilLadder(A, (s) => s.sync.state === "signed-out", "A signed out");
  assert.equal(snapshot.account, null);

  // A callback that is not the one this sign-in started is refused.
  await browser(A, { kind: "wrong-state", email: email("ada") });
  await assert.rejects(
    pageOf(A).evaluate(() => window.prepair.signIn()),
    /state-mismatch/,
  );
  snapshot = await ladder(A);
  assert.equal(snapshot.account, null);
  assert.match(snapshot.sync.state === "signed-out" ? (snapshot.sync.error ?? "") : "", /state/);
  assert.equal(existsSync(join(A.userData, "session.json")), false, "no session was kept");

  // A browser that never comes back times out (shortened for the test).
  const cy: Player = {
    name: "Cy",
    person: "cy",
    character: "crab",
    userData: join(work, "c"),
    url: () => backendUrl,
  };
  await launch(cy, { PREPAIR_SIGN_IN_TIMEOUT_MS: "1500" });
  await browser(cy, { kind: "nothing" });
  const started = Date.now();
  await assert.rejects(
    pageOf(cy).evaluate(() => window.prepair.signIn()),
    /timeout/,
  );
  assert.ok(Date.now() - started < 10_000, "the timeout ended the sign-in");
  assert.equal((await ladder(cy)).sync.state, "signed-out");
  await quit(cy);
  passed(
    "sign-in failures",
    "cancel, a callback with another state, and a browser that never returns all end signed out",
  );
});

test("A and B sign in and pair; B's solo play joins B's account", async () => {
  // B plays before signing in: solo play on a machine nobody has signed in on joins the account.
  await playDrill(B, "drills/first-repeat");
  assert.equal(rrOf(await ladder(B)), 2);

  await signIn(A);
  const aSignedIn = await untilLadder(A, (s) => s.sync.state === "synced", "A synced");
  assert.equal(aSignedIn.account?.email, email("ada"));
  assert.equal(aSignedIn.account?.name, A.name);
  await assert.rejects(
    pageOf(A).evaluate(() => window.prepair.signIn()),
    /busy/,
  );
  const first = await pageOf(A).evaluate(() => window.prepair.createInvite());
  const second = await pageOf(A).evaluate(() => window.prepair.createInvite());
  assert.match(first.code, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.notEqual(first.code, second.code);
  spareInvite = second.code;

  // Its own creator cannot use it.
  await assert.rejects(
    pageOf(A).evaluate((code) => window.prepair.joinPair(code), first.code),
    /own-invite/,
  );

  // B signs in from the sidebar's own standing and the account sheet, as a player does.
  await browser(B, { kind: "sign-in", email: email("bo") });
  const sheet = pageOf(B).getByRole("dialog", { name: "Account" });
  await pageOf(B).getByRole("button", { name: "Sign in", exact: true }).click();
  await sheet.getByRole("button", { name: "Sign in with Google" }).click();
  const bSynced = await untilLadder(B, (s) => s.sync.state === "synced", "B synced");
  await sheet.getByRole("button", { name: "Done" }).click();
  assert.equal(rrOf(bSynced), 2);
  assert.equal((await serverAttemptsOf("bo")).length, 1, "B's solo drill uploaded once");
  assert.equal(readFileSync(join(B.userData, "ladder-attempts.jsonl"), "utf8"), "");
  // Typed the way a person might read it out.
  await pageOf(B).evaluate(
    (code) => window.prepair.joinPair(code),
    first.code.toLowerCase().replace("-", " "),
  );
  const bSide = await untilLadder(B, (s) => s.pair !== null, "B's pair");
  const aSide = await untilLadder(A, (s) => s.pair !== null, "A's pair");
  assert.equal(bSide.pair?.partner.name, A.name);
  assert.equal(bSide.pair?.partner.character, "crab");
  assert.equal(aSide.pair?.partner.name, B.name);
  assert.equal(aSide.pair?.partner.character, "turtle");
  assert.equal(aSide.pair?.code, first.code);
  passed(
    "pairing",
    `both signed in through the browser stand-in; B's solo drill joined B's account once; A invited with ${first.code}; B joined typing it in lower case with a space`,
  );
});

test("invites: single use, never for a third player", async () => {
  // A full pair hands out no more codes.
  await assert.rejects(
    pageOf(A).evaluate(() => window.prepair.createInvite()),
    /group-full/,
  );
  const { http } = await clientFor("carol");
  const usedCode = (await ladder(A)).pair?.code ?? "";
  await assert.rejects(http.mutation(api.pairs.join, { code: usedCode }), /invite-used/);
  // The second code A made before the pair filled is unused, but the pair is full.
  await assert.rejects(http.mutation(api.pairs.join, { code: spareInvite }), /group-full/);
  await assert.rejects(http.mutation(api.pairs.join, { code: "ZZZZ-ZZZZ" }), /invite-not-found/);
  passed(
    "invites",
    "used code, spare code into a full pair, own code and unknown code all refused",
  );
});

test("B sees A's drill live, with no reload", async () => {
  await nav(B, "Pair");
  await pageOf(B).locator(".versus").getByText(A.name).waitFor();
  await capture(B, "pair-before");
  const marker = await pageOf(B).evaluate(() => {
    (window as Window & { notReloaded?: true }).notReloaded = true;
    return true;
  });
  assert.ok(marker);

  await playDrill(A, "drills/first-repeat");
  const mine = await untilLadder(
    A,
    (s) => s.sync.state === "synced" && pendingOf(s) === 0,
    "A synced",
  );
  assert.equal(rrOf(mine), 2);

  await feedLines(B, `${A.name} solved a drill in Hash Tracking`)
    .first()
    .waitFor({ timeout: 30_000 });
  // The partner's side of the DSA row, and the sidebar's standing, show the new RR.
  await partnerSide(B, "DSA").getByText("2 RR").waitFor();
  await pageOf(B)
    .getByRole("navigation", { name: "Main" })
    .locator(".pr", { hasText: A.name })
    .getByText("2", { exact: true })
    .waitFor();
  assert.equal(
    await pageOf(B).evaluate(() => (window as Window & { notReloaded?: true }).notReloaded),
    true,
    "B's window was not reloaded",
  );
  // Notes are not synced: a real partner gets no sample notes in their name.
  assert.equal(await pageOf(B).locator(".notes-card").count(), 0);
  await capture(B, "pair-after-drill");
  await nav(B, "Today");
  await pageOf(B).locator(".partner-card").getByText("Gold 1, 2 RR", { exact: false }).waitFor();
  await capture(B, "today-after-drill");
  await nav(B, "Pair");
  passed("live", "A's drill reached B's Pair feed, versus row, sidebar and Today without a reload");
});

test("an offline attempt arrives exactly once", async () => {
  await proxyDown();
  await untilLadder(A, (s) => s.sync.state === "offline", "A offline");
  await playDrill(A, "drills/set-operations");
  let snapshot = await untilLadder(
    A,
    (s) => s.sync.state === "offline" && pendingOf(s) === 1,
    "A's attempt pending",
  );
  // A's own rank moves at once, from the local log.
  assert.equal(rrOf(snapshot), 4);
  await nav(A, "Pair");
  await capture(A, "offline-pending");

  // A quits before the network returns; the attempt waits in the account's local log, and the
  // session survives the restart.
  await quit(A);
  await launch(A);
  snapshot = await untilLadder(
    A,
    (s) => pendingOf(s) === 1,
    "A's attempt still pending after a restart",
  );
  assert.equal(snapshot.sync.state, "offline");
  assert.equal(snapshot.account?.email, email("ada"));
  // B has not seen it.
  assert.equal(await feedLines(B, `${A.name} solved a drill`).count(), 1);
  assert.equal((await serverAttemptsOf("ada")).length, 1);

  await proxyUp();
  await untilLadder(
    A,
    (s) => s.sync.state === "synced" && pendingOf(s) === 0,
    "A synced again",
    90_000,
  );
  await partnerSide(B, "DSA").getByText("4 RR").waitFor();
  assert.equal(await feedLines(B, `${A.name} solved a drill`).count(), 2);
  const rows = await serverAttemptsOf("ada");
  assert.equal(rows.length, 2);
  assert.equal(new Set(rows.map((r) => r.clientId)).size, 2);
  await capture(B, "pair-after-offline");
  passed(
    "offline",
    "played offline, restarted offline still signed in, reconnected: one upload, B's feed has it once",
  );
});

test("a crash mid-sync uploads nothing twice", async () => {
  // A crash after the server stored the attempts but before local bookkeeping ran leaves the
  // attempts in the pending outbox and the confirmed log and sync.json cursor behind the server.
  await quit(A);
  const dir = await accountDir(A);
  const confirmed = readFileSync(join(dir, "ladder-attempts.jsonl"), "utf8");
  assert.ok(confirmed.trim().length > 0, "A had confirmed attempts before the simulated crash");
  writeFileSync(join(dir, "pending-attempts.jsonl"), confirmed);
  writeFileSync(join(dir, "ladder-attempts.jsonl"), "");
  writeFileSync(join(dir, "sync.json"), JSON.stringify({ lastSeq: 0 }));
  await launch(A);
  await untilLadder(
    A,
    (s) => s.sync.state === "synced" && pendingOf(s) === 0,
    "A synced after the rollback",
  );
  const rows = await serverAttemptsOf("ada");
  assert.equal(rows.length, 2);
  assert.deepEqual(rows.map((r) => r.seq).sort(), [1, 2]);
  assert.equal(readFileSync(join(dir, "pending-attempts.jsonl"), "utf8"), "");
  assert.equal(
    readFileSync(join(dir, "ladder-attempts.jsonl"), "utf8").trim().split("\n").length,
    2,
  );
  assert.deepEqual(JSON.parse(readFileSync(join(dir, "sync.json"), "utf8")), { lastSeq: 2 });
  await pageOf(B).waitForTimeout(1000);
  assert.equal(await feedLines(B, `${A.name} solved a drill`).count(), 2);
  writeFileSync(
    join(artifactDir, "server-attempts-ada.json"),
    `${JSON.stringify(rows, null, 2)}\n`,
  );
  passed(
    "crash",
    "confirmed log moved back to pending and cursor rolled back to 0: relaunch recovered seq 1 and 2 with no duplicate upload",
  );
});

test("forged ownership", async () => {
  const dan = await clientFor("dan", "turtle");
  const [ada] = await serverAttemptsOf("ada");
  const stolen = attemptOf(ada?.attempt);
  if (stolen.kind !== "item") throw new Error("A's first attempt is a drill");

  // No call takes a player id: the validator refuses one.
  await assert.rejects(
    dan.http.mutation(makeFunctionReference<"mutation">("attempts:submit"), {
      attempts: [{ ...stolen, player: ada?.player }],
    }),
    /player/,
  );
  // No token is no one.
  await assert.rejects(
    new ConvexHttpClient(backendUrl).mutation(api.attempts.submit, { attempts: [stolen] }),
    /signed-out/,
  );
  // A token in WorkOS's shape for A's user, signed with a key WorkOS never had, is refused.
  const forger = new ConvexHttpClient(backendUrl);
  const { userId: adaUser } = await tokenFor("ada");
  forger.setAuth(forgedToken(adaUser));
  await assert.rejects(forger.mutation(api.attempts.submit, { attempts: [stolen] }));
  // Reusing A's attempt id files it under Dan, and A's log is untouched.
  await dan.http.mutation(api.attempts.submit, { attempts: [stolen] });
  assert.equal((await serverAttemptsOf("ada")).length, 2);
  assert.equal((await serverAttemptsOf("dan")).length, 1);
  await partnerSide(B, "DSA").getByText("4 RR").waitFor();
  // Malformed scores are refused whole.
  await assert.rejects(
    dan.http.mutation(api.attempts.submit, {
      attempts: [
        {
          ...stolen,
          id: "bad",
          kind: "item",
          section: "drills",
          itemId: "x",
          got: 5,
          of: 1,
          correct: true,
          complete: true,
        },
      ],
    }),
    /bad-input/,
  );
  // No token reaches the renderer, and the refresh token is not on disk in plain text.
  const jwt = /eyJ[A-Za-z0-9_-]{10,}/;
  const session = readFileSync(join(A.userData, "session.json"), "utf8");
  assert.doesNotMatch(session, jwt);
  assert.doesNotMatch(session, /refresh_token/);
  const sealed = Buffer.from(JSON.parse(session).refresh, "base64");
  assert.ok(sealed.length > 0 && !/^[\x20-\x7e]+$/.test(sealed.toString("latin1")), "sealed");
  const snapshot = JSON.stringify(await ladder(A));
  assert.doesNotMatch(snapshot, jwt);
  assert.doesNotMatch(snapshot, /token|secret/i);
  passed(
    "forgery",
    "player id refused, no token refused, a token WorkOS did not sign refused, reused attempt id filed under the sender, bad score refused, no token in the renderer, refresh token encrypted",
  );
});

test("clock differences", async () => {
  const eve = await clientFor("eve");
  const item = {
    subconceptId: HASH_TRACKING,
    contentVersion: "e2e",
    kind: "item" as const,
    section: "drills" as const,
    itemId: "first-repeat",
    got: 1,
    of: 1,
    correct: true,
    complete: true,
  };
  const now = Date.now();
  // A clock three hours fast, then a clock two days slow, answering the same drill right.
  await eve.http.mutation(api.attempts.submit, {
    attempts: [{ ...item, id: "fast", at: now + 3 * 3_600_000 }],
  });
  await eve.http.mutation(api.attempts.submit, {
    attempts: [{ ...item, id: "slow", at: now - 2 * 86_400_000 }],
  });
  const rows = await serverAttemptsOf("eve");
  const fast = rows.find((r) => r.clientId === "fast");
  const slow = rows.find((r) => r.clientId === "slow");
  assert.ok(Number(fast?.at) <= Date.now(), "a fast clock cannot date an attempt in the future");
  // RR follows upload order, not the clocks: the first upload earned the drill's RR.
  assert.equal(fast?.rr, 2);
  assert.equal(slow?.rr, 0);
  passed(
    "clocks",
    "a +3 h attempt is dated at arrival; a later upload dated -2 d does not take its RR",
  );
});

test("a fresh machine signs in to the same account: history, pair, and local data kept on sign-out", async () => {
  const moved: Player = { ...B, name: "Bo", userData: join(work, "b-moved") };
  await launch(moved);
  await signIn(moved);
  // B's history comes down with the account, and the pair with it; nothing uploads twice.
  let snapshot = await untilLadder(
    moved,
    (s) => s.sync.state === "synced" && s.pair?.partner.name === A.name,
    "the account paired and synced on the second machine",
  );
  assert.equal(rrOf(snapshot), 2);
  assert.equal(snapshot.myActivity.length, 1);
  assert.equal((await serverAttemptsOf("bo")).length, 1);
  // Two machines are signed in at once; the first keeps syncing.
  assert.equal((await ladder(B)).sync.state, "synced");
  const devices = [B, moved].map(
    (p) => JSON.parse(readFileSync(join(p.userData, "device.json"), "utf8")).id,
  );
  assert.notEqual(devices[0], devices[1], "each install has its own device id");

  // Signing out keeps the account's data on this machine, and play goes back to solo.
  const dir = await accountDir(moved);
  await pageOf(moved).evaluate(() => window.prepair.signOut());
  snapshot = await untilLadder(moved, (s) => s.sync.state === "signed-out", "signed out");
  assert.equal(snapshot.account, null);
  assert.equal(snapshot.pair, null);
  assert.equal(rrOf(snapshot), 0);
  assert.equal(existsSync(join(moved.userData, "session.json")), false);
  assert.match(readFileSync(join(dir, "ladder-attempts.jsonl"), "utf8"), /first-repeat/);
  // Signing back in shows the account at once from that data, still with nothing uploaded twice.
  await signIn(moved);
  snapshot = await untilLadder(moved, (s) => s.sync.state === "synced", "signed back in");
  assert.equal(rrOf(snapshot), 2);
  assert.equal((await serverAttemptsOf("bo")).length, 1);
  await pageOf(moved).evaluate(() => window.prepair.signOut());
  await quit(moved);
  passed(
    "second machine",
    "a fresh machine signed in to B's account and got its history and pair; both machines synced at once; signing out kept the account's local data and signing back in reused it",
  );
});

test("another account on the same machine sees and uploads none of the first one's data", async () => {
  // B's machine signs out of B and into Carol, who has no attempts and no pair.
  await pageOf(B).evaluate(() => window.prepair.signOut());
  await untilLadder(B, (s) => s.sync.state === "signed-out", "B signed out");
  await signIn(B, "carol");
  const carol = await untilLadder(
    B,
    (s) => s.sync.state === "synced" && s.account?.email === email("carol"),
    "Carol synced on B's machine",
  );
  assert.equal(rrOf(carol), 0);
  assert.equal(carol.pair, null);
  assert.equal(carol.myActivity.length, 0);
  assert.equal((await serverAttemptsOf("carol")).length, 0);
  // A drill Carol plays goes to Carol, not to B.
  await playDrill(B, "drills/set-operations");
  await untilLadder(B, (s) => pendingOf(s) === 0 && rrOf(s) === 2, "Carol's drill synced");
  assert.equal((await serverAttemptsOf("carol")).length, 1);
  assert.equal((await serverAttemptsOf("bo")).length, 1);
  // Back to B: B's rank and pair, and B's data untouched.
  await pageOf(B).evaluate(() => window.prepair.signOut());
  await untilLadder(B, (s) => s.sync.state === "signed-out", "Carol signed out");
  await signIn(B);
  const back = await untilLadder(
    B,
    (s) => s.sync.state === "synced" && s.pair?.partner.name === A.name,
    "B back",
  );
  assert.equal(rrOf(back), 2);
  assert.equal(back.myActivity.length, 1);
  passed(
    "account switch",
    "Carol on B's machine started from her own empty account, her drill went to her alone, and B came back unchanged",
  );
});

test("refresh failures: a session WorkOS ended signs out and keeps local data; a passing one does not", async () => {
  // A passing failure: WorkOS answers 503 to the first refresh after a restart. The session is
  // kept, and the app retries and syncs.
  await quit(B);
  const hook = emulator.addErrorHook({
    method: "POST",
    path: "/user_management/authenticate",
    status: 503,
    count: 1,
  });
  await launch(B);
  let snapshot = await untilLadder(
    B,
    (s) => s.sync.state === "synced",
    "B synced after a passing refresh failure",
    60_000,
  );
  assert.equal(snapshot.account?.email, email("bo"));
  // The hook removes itself once served, so the refresh really did get the 503.
  assert.equal(emulator.removeErrorHook(hook.id), false, "the 503 was served");

  // WorkOS ended the session (its sessions revoked, as a sign-out elsewhere or an admin would):
  // the next refresh is refused with `invalid_grant`, and the app signs out, keeping the data.
  await quit(B);
  const dir = await accountDir(B);
  const workosAuth = { Authorization: `Bearer ${emulator.apiKey}` };
  const { userId } = await tokenFor("bo");
  const sessions: unknown = await fetch(`${workosUrl}/user_management/users/${userId}/sessions`, {
    headers: workosAuth,
  }).then((r) => r.json());
  assert.ok(typeof sessions === "object" && sessions && "data" in sessions);
  for (const { id } of sessions.data as { id: string }[]) {
    await fetch(`${workosUrl}/user_management/sessions/revoke`, {
      method: "POST",
      headers: { ...workosAuth, "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: id }),
    });
  }
  await launch(B);
  snapshot = await untilLadder(B, (s) => s.sync.state === "signed-out", "B signed out by WorkOS");
  assert.equal(snapshot.account, null);
  assert.equal(existsSync(join(B.userData, "session.json")), false);
  assert.match(readFileSync(join(dir, "ladder-attempts.jsonl"), "utf8"), /first-repeat/);
  // Signing in again brings the account back from that data.
  await signIn(B);
  snapshot = await untilLadder(B, (s) => s.sync.state === "synced", "B signed in again");
  assert.equal(rrOf(snapshot), 2);
  passed(
    "refresh failures",
    "a 503 on refresh kept the session and synced on retry; invalid_grant signed out and kept the account's local data",
  );
});
test("batched recompute matches the live fold across multiple batches", async () => {
  const fay = await clientFor("fay");
  const fayId = fay.playerId;

  const now = Date.now();
  const oldAt = now - 5 * 86_400_000;
  const subconcepts = [
    HASH_TRACKING,
    "dsa.arrays.frequency-counting",
    "dsa.arrays.complement-and-index-lookup",
    "system-design.networking-fundamentals.request-lifecycle",
  ] as const;

  // 310 attempts (> RECOMPUTE_BATCH of 250): 265 distinct solved items (so activity, solvedItems
  // and attempts each span multiple scheduled batches), 20 wrong attempts, 20 duplicate replays
  // placed in batch 2 to catch cross-batch double-pay, and 5 recall matches.
  const log: Attempt[] = [];
  for (let i = 0; i < 265; i++) {
    const subconceptId = subconcepts[i % subconcepts.length] ?? HASH_TRACKING;
    log.push({
      id: `fay-solve-${i}`,
      at: i < 200 ? oldAt + i * 1000 : now - (265 - i) * 1000,
      subconceptId,
      contentVersion: "e2e",
      kind: "item",
      section: i % 2 === 0 ? "drills" : "exercises",
      itemId: `item-${i}`,
      got: 1,
      of: 1,
      correct: true,
      complete: true,
    });
  }
  for (let i = 0; i < 20; i++) {
    log.push({
      id: `fay-wrong-${i}`,
      at: now - (40 - i) * 1000,
      subconceptId: HASH_TRACKING,
      contentVersion: "e2e",
      kind: "item",
      section: "drills",
      itemId: `wrong-${i}`,
      got: 0,
      of: 1,
      correct: false,
      complete: true,
    });
  }
  // Replays of items already solved in batch 1; must still pay 0 RR after batched replay.
  for (let i = 0; i < 20; i++) {
    const subconceptId = subconcepts[i % subconcepts.length] ?? HASH_TRACKING;
    log.push({
      id: `fay-replay-${i}`,
      at: now - (20 - i) * 1000,
      subconceptId,
      contentVersion: "e2e",
      kind: "item",
      section: i % 2 === 0 ? "drills" : "exercises",
      itemId: `item-${i}`,
      got: 1,
      of: 1,
      correct: true,
      complete: true,
    });
  }
  // Recall matches: partial then pass on two subconcepts, plus a voided match.
  log.push(
    {
      id: "fay-recall-1",
      at: oldAt + 300_000,
      subconceptId: HASH_TRACKING,
      contentVersion: "e2e",
      kind: "recall",
      percent: 40,
      voided: false,
    },
    {
      id: "fay-recall-2",
      at: now - 5_000,
      subconceptId: HASH_TRACKING,
      contentVersion: "e2e",
      kind: "recall",
      percent: 80,
      voided: false,
    },
    {
      id: "fay-recall-3",
      at: now - 4_000,
      subconceptId: subconcepts[1],
      contentVersion: "e2e",
      kind: "recall",
      percent: 90,
      voided: false,
    },
    {
      id: "fay-recall-4",
      at: now - 3_000,
      subconceptId: subconcepts[3],
      contentVersion: "e2e",
      kind: "recall",
      percent: 75,
      voided: false,
    },
    {
      id: "fay-recall-5",
      at: now - 2_000,
      subconceptId: subconcepts[2],
      contentVersion: "e2e",
      kind: "recall",
      percent: 100,
      voided: true,
    },
  );
  assert.equal(log.length, 310);

  for (let i = 0; i < log.length; i += 100) {
    const res = await fay.http.mutation(api.attempts.submit, {
      attempts: log.slice(i, i + 100),
    });
    assert.equal(res.prevSeq, i);
    assert.equal(res.lastSeq, Math.min(log.length, i + 100));
    assert.equal(res.assigned.length, Math.min(100, log.length - i));
  }

  const snapshotFay = () => {
    const state = table("playerState").find((r) => r.player === fayId);
    const standing = table("playerStandings").find((r) => r.player === fayId);
    const head = table("syncHeads").find((r) => r.player === fayId);
    const solved = table("solvedItems")
      .filter((r) => r.player === fayId)
      .map((r) => String(r.key))
      .sort();
    const activity = table("activity")
      .filter((r) => r.player === fayId)
      .map((r) => ({ at: r.at, clientId: r.clientId, n: r.n, event: r.event }))
      .sort(
        (a, b) =>
          Number(a.at) - Number(b.at) ||
          String(a.clientId).localeCompare(String(b.clientId)) ||
          Number(a.n) - Number(b.n),
      );
    const attemptOutcomes = table("attempts")
      .filter((r) => r.player === fayId)
      .map((r) => ({ seq: r.seq, track: r.track, rr: r.rr }))
      .sort((a, b) => Number(a.seq) - Number(b.seq));
    return {
      state: state && {
        lastSeq: state.lastSeq,
        ranks: state.ranks,
        recallPaid: state.recallPaid,
        mastered: state.mastered,
      },
      standing: standing && {
        ranks: standing.ranks,
        masteredCount: standing.masteredCount,
        recentRr: standing.recentRr,
      },
      attemptsSeq: head?.attemptsSeq,
      solved,
      activity,
      attemptOutcomes,
    };
  };

  const beforeRecompute = snapshotFay();
  assert.equal(beforeRecompute.solved.length, 265);
  assert.ok(beforeRecompute.activity.length > 250, "activity exceeds one recompute batch");
  assert.equal(beforeRecompute.attemptsSeq, 310);

  convexCli(["run", "attempts:recompute", JSON.stringify({ player: fayId })]);

  // Wait for every scheduled recomputeStep to succeed.
  const started = Date.now();
  let steps = 0;
  for (;;) {
    const jobs = table("_scheduled_functions").filter((j) =>
      String(j.name ?? "").includes("recomputeStep"),
    );
    steps = jobs.length;
    const failed = jobs.find((j) => (j.state as { kind?: string } | undefined)?.kind === "failed");
    assert.equal(failed, undefined, `recomputeStep failed: ${JSON.stringify(failed)}`);
    const allDone =
      jobs.length >= 5 &&
      jobs.every((j) => (j.state as { kind?: string } | undefined)?.kind === "success");
    if (allDone) {
      // Confirm no new step was chained right after the last read.
      await new Promise((r) => setTimeout(r, 250));
      const again = table("_scheduled_functions").filter((j) =>
        String(j.name ?? "").includes("recomputeStep"),
      );
      if (
        again.length === jobs.length &&
        again.every((j) => (j.state as { kind?: string } | undefined)?.kind === "success")
      ) {
        steps = again.length;
        break;
      }
    }
    if (Date.now() - started > 30_000) {
      throw new Error(`Timed out waiting for recomputeStep: ${JSON.stringify(jobs)}`);
    }
    await new Promise((r) => setTimeout(r, 150));
  }

  const afterRecompute = snapshotFay();
  assert.deepEqual(afterRecompute, beforeRecompute);
  passed(
    "recompute",
    `310 attempts replayed across ${steps} scheduled steps; state, standings, 265 solved items and ${afterRecompute.activity.length} activity rows matched live fold`,
  );
});

test("pairs.view does not re-run on wrong attempts, replays or the sender's own attempts", async () => {
  const gus = await clientFor("gus");
  const hal = await clientFor("hal", "turtle");
  const code = await gus.http.mutation(api.pairs.createInvite, {});
  await hal.http.mutation(api.pairs.join, { code });

  const gusClient = new ConvexClient(backendUrl);
  const halClient = new ConvexClient(backendUrl);
  gusClient.setAuth(async () => gus.token);
  halClient.setAuth(async () => hal.token);
  try {
    let gusUpdates = 0;
    let halUpdates = 0;
    let halLatestRr = 0;

    const gusReady = new Promise<void>((resolve) => {
      gusClient.onUpdate(api.pairs.view, {}, () => {
        gusUpdates += 1;
        if (gusUpdates === 1) resolve();
      });
    });
    const halReady = new Promise<void>((resolve) => {
      halClient.onUpdate(api.pairs.view, {}, (view) => {
        halUpdates += 1;
        const dsa = view.partners[0]?.ranks.find((r) => r.track === "dsa");
        halLatestRr = dsa?.rr ?? 0;
        if (halUpdates === 1) resolve();
      });
    });
    await Promise.all([gusReady, halReady]);
    gusUpdates = 0;
    halUpdates = 0;

    // Wrong drill and voided recall: neither player's pairs.view should re-run.
    const wrongRes = await gus.http.mutation(api.attempts.submit, {
      attempts: [
        {
          id: "gus-wrong-1",
          at: Date.now(),
          subconceptId: HASH_TRACKING,
          contentVersion: "e2e",
          kind: "item",
          section: "drills",
          itemId: "first-repeat",
          got: 0,
          of: 1,
          correct: false,
          complete: true,
        },
        {
          id: "gus-void-1",
          at: Date.now(),
          subconceptId: HASH_TRACKING,
          contentVersion: "e2e",
          kind: "recall",
          percent: 80,
          voided: true,
        },
      ],
    });
    assert.equal(wrongRes.accepted, 2);
    assert.equal(wrongRes.prevSeq, 0);
    assert.equal(wrongRes.lastSeq, 2);
    await new Promise((r) => setTimeout(r, 600));
    assert.equal(gusUpdates, 0, "sender pairs.view did not re-run on wrong attempts");
    assert.equal(halUpdates, 0, "partner pairs.view did not re-run on wrong attempts");

    // Right drill: partner's pairs.view re-runs once, sender's still does not.
    await gus.http.mutation(api.attempts.submit, {
      attempts: [
        {
          id: "gus-right-1",
          at: Date.now(),
          subconceptId: HASH_TRACKING,
          contentVersion: "e2e",
          kind: "item",
          section: "drills",
          itemId: "first-repeat",
          got: 1,
          of: 1,
          correct: true,
          complete: true,
        },
      ],
    });
    const waitStarted = Date.now();
    while (halUpdates < 1) {
      if (Date.now() - waitStarted > 10_000) throw new Error("Timed out waiting for Hal's view");
      await new Promise((r) => setTimeout(r, 50));
    }
    await new Promise((r) => setTimeout(r, 500));
    assert.equal(halUpdates, 1, "partner pairs.view updated once on right drill");
    assert.equal(halLatestRr, 2, "partner sees Gus at 2 RR");
    assert.equal(gusUpdates, 0, "sender pairs.view did not re-run on own right drill");

    // Replaying the already-solved drill pays 0 RR: neither view re-runs.
    await gus.http.mutation(api.attempts.submit, {
      attempts: [
        {
          id: "gus-replay-1",
          at: Date.now(),
          subconceptId: HASH_TRACKING,
          contentVersion: "e2e",
          kind: "item",
          section: "drills",
          itemId: "first-repeat",
          got: 1,
          of: 1,
          correct: true,
          complete: true,
        },
      ],
    });
    await new Promise((r) => setTimeout(r, 600));
    assert.equal(halUpdates, 1, "partner pairs.view did not re-run on zero-RR replay");
    assert.equal(gusUpdates, 0, "sender pairs.view still did not re-run");
    passed(
      "view-isolation",
      "wrong attempt, voided recall and zero-RR replay caused 0 partner updates; right drill updated partner once and sender 0 times",
    );
  } finally {
    await Promise.all([gusClient.close(), halClient.close()]);
  }
});

// Two machines signed into the same account ("ivy"), each behind its own cuttable proxy.
let proxyM1: TcpProxy;
let proxyM2: TcpProxy;
let M1: Player;
let M2: Player;

test("two machines on one account sync attempts and drill completion live", async () => {
  proxyM1 = await createProxy();
  proxyM2 = await createProxy();
  await Promise.all([proxyM1.up(), proxyM2.up()]);
  M1 = {
    name: "Ivy",
    notesName: "Ivy-1",
    deviceName: "Ivy Mac mini",
    person: "ivy",
    character: "crab",
    userData: join(work, "ivy-1"),
    url: () => proxyM1.url(),
  };
  M2 = {
    name: "Ivy",
    notesName: "Ivy-2",
    deviceName: "Ivy MacBook Pro",
    person: "ivy",
    character: "crab",
    userData: join(work, "ivy-2"),
    url: () => proxyM2.url(),
  };

  await Promise.all([launch(M1), launch(M2)]);
  await signIn(M1);
  await untilLadder(M1, (s) => s.sync.state === "synced", "M1 synced");
  await untilSession(M1, (s) => s.state === "active", "M1 active as sole computer");

  // Open Hash Tracking and expand Drills on M2 while it is still signed out: once M2 signs in it is
  // inactive, and the page stays open (and live) under the session cover, which takes no clicks.
  await nav(M2, "Ladder");
  await pageOf(M2)
    .getByRole("button", { name: /Hash Tracking/ })
    .click();
  await pageOf(M2).getByRole("heading", { level: 1, name: "Hash Tracking" }).waitFor();
  const drillsHead = pageOf(M2).locator(".ohead", {
    has: pageOf(M2).locator(".name", { hasText: /^Drills$/ }),
  });
  if ((await drillsHead.getAttribute("aria-expanded")) !== "true") await drillsHead.click();
  const firstRow = pageOf(M2).locator('.orow[data-ref="drills/first-repeat"]');
  await firstRow.waitFor();
  assert.notEqual(await firstRow.getAttribute("data-state"), "done");

  await signIn(M2);
  await untilLadder(M2, (s) => s.sync.state === "synced", "M2 synced");
  await untilSession(
    M2,
    (s) => s.state === "inactive" && s.activeDevice.name === "Ivy Mac mini",
    "M2 inactive naming M1",
  );
  await pageOf(M2).getByTestId("session-cover").waitFor();
  await pageOf(M2).evaluate(() => {
    (window as Window & { notReloaded?: true }).notReloaded = true;
  });

  // M1 solves a drill; M2 sees the rank and the checkmark live without reloading or restarting.
  await playDrill(M1, "drills/first-repeat");
  await untilLadder(
    M1,
    (s) => s.sync.state === "synced" && pendingOf(s) === 0,
    "M1 synced drill 1",
  );
  await untilLadder(
    M2,
    (s) => s.sync.state === "synced" && rrOf(s) === 2,
    "M2 pulled M1's attempt live",
  );
  await pageOf(M2)
    .locator('.orow[data-ref="drills/first-repeat"][data-state="done"]')
    .waitFor({ timeout: 15_000 });
  assert.equal(
    await pageOf(M2).evaluate(() => (window as Window & { notReloaded?: true }).notReloaded),
    true,
    "M2 was not reloaded",
  );
  const compM2 = await pageOf(M2).evaluate(
    (id) => window.prepair.getDrillCompletion(id),
    HASH_TRACKING,
  );
  assert.equal(compM2.completed, 1);
  assert.equal(compM2.items.find((i) => i.ref.id === "first-repeat")?.completed, true);
  // A trace drill attempted on M1 also unlocks scratch "Run" on M2 without a local drill log entry.
  const scratchM2 = await pageOf(M2).evaluate((req) => window.prepair.runDrillCode(req), {
    subconceptId: HASH_TRACKING,
    ref: { section: "drills" as const, id: "first-repeat" },
    program: 'print("unlocked-from-m1")\n',
  });
  assert.equal(scratchM2.cancelled, false);
  assert.match(scratchM2.stdout, /unlocked-from-m1/);
  await capture(M2, "subconcept-live-completion");

  // Reverse direction: M2 takes over the active session, plays a drill, and M1 pulls it live.
  await takeOver(M2);
  await untilSession(M1, (s) => s.state === "inactive", "M1 inactive after M2 takeover");
  await playDrill(M2, "drills/set-operations");
  await untilLadder(
    M2,
    (s) => s.sync.state === "synced" && pendingOf(s) === 0,
    "M2 synced drill 2",
  );
  await untilLadder(
    M1,
    (s) => s.sync.state === "synced" && rrOf(s) === 4,
    "M1 pulled M2's attempt live",
  );
  const compM1 = await pageOf(M1).evaluate(
    (id) => window.prepair.getDrillCompletion(id),
    HASH_TRACKING,
  );
  assert.equal(compM1.completed, 2);
  passed(
    "multi-device-live",
    "M1's drill appeared on M2's rank and open Hash Tracking UI checkmark live without reload, and M2's drill synced back to M1",
  );
});

test("two machines offline on one account converge in either reconnect order", async () => {
  const dir1 = await accountDir(M1);
  const dir2 = await accountDir(M2);

  const assertConverged = async (expectedRows: number, expectedRr: number) => {
    const serverRows = (await serverAttemptsOf("ivy")).sort(
      (a, b) => Number(a.seq) - Number(b.seq),
    );
    assert.equal(serverRows.length, expectedRows);
    assert.deepEqual(
      serverRows.map((r) => Number(r.seq)),
      Array.from({ length: expectedRows }, (_, i) => i + 1),
    );
    const parseJsonl = (text: string) =>
      text
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line) as Attempt);
    const parsed1 = parseJsonl(readFileSync(join(dir1, "ladder-attempts.jsonl"), "utf8"));
    const parsed2 = parseJsonl(readFileSync(join(dir2, "ladder-attempts.jsonl"), "utf8"));
    assert.deepEqual(
      parsed1,
      parsed2,
      "both machines have identical confirmed attempts in exact server seq order",
    );
    assert.deepEqual(
      parsed1.map((a) => a.id),
      serverRows.map((r) => String(r.clientId)),
      "confirmed log order matches server seq order",
    );
    assert.equal(readFileSync(join(dir1, "pending-attempts.jsonl"), "utf8"), "");
    assert.equal(readFileSync(join(dir2, "pending-attempts.jsonl"), "utf8"), "");
    assert.equal(rrOf(await ladder(M1)), expectedRr);
    assert.equal(rrOf(await ladder(M2)), expectedRr);
    return serverRows;
  };

  // Round 1: both diverge offline (M2 disconnects while active, M1 takes over via timeout and
  // disconnects too). Both solve the same drill plus a unique drill; M1 reconnects first, then M2.
  await proxyM2.down();
  await untilLadder(M2, (s) => s.sync.state === "offline", "M2 offline round 1");
  await takeOver(M1);
  await proxyM1.down();
  await untilLadder(M1, (s) => s.sync.state === "offline", "M1 offline round 1");
  await playDrill(M1, "drills/add-before-check");
  await playDrill(M1, "drills/unique-in-order");
  await playDrill(M2, "drills/add-before-check");
  await playDrill(M2, "drills/set-of-lists");

  await proxyM1.up();
  await untilLadder(
    M1,
    (s) => s.sync.state === "synced" && pendingOf(s) === 0,
    "M1 synced first in round 1",
    90_000,
  );
  await proxyM2.up();
  await Promise.all([
    untilLadder(
      M1,
      (s) => s.sync.state === "synced" && pendingOf(s) === 0 && rrOf(s) === 10,
      "M1 converged round 1",
      90_000,
    ),
    untilLadder(
      M2,
      (s) => s.sync.state === "synced" && pendingOf(s) === 0 && rrOf(s) === 10,
      "M2 converged round 1",
      90_000,
    ),
  ]);
  await untilSession(M1, (s) => s.state === "active", "M1 remains active round 1");
  await untilSession(M2, (s) => s.state === "inactive", "M2 ends inactive on reconnect round 1");
  await assertConverged(6, 10);

  // Round 2: opposite reconnect order (M2 first, then M1), again with a colliding drill.
  await proxyM1.down();
  await untilLadder(M1, (s) => s.sync.state === "offline", "M1 offline round 2");
  await takeOver(M2);
  await proxyM2.down();
  await untilLadder(M2, (s) => s.sync.state === "offline", "M2 offline round 2");
  await playDrill(M1, "drills/steps-until-repeat");
  await playDrill(M2, "drills/list-scan-cost");
  await playDrill(M2, "drills/steps-until-repeat");

  await proxyM2.up();
  await untilLadder(
    M2,
    (s) => s.sync.state === "synced" && pendingOf(s) === 0,
    "M2 synced first in round 2",
    90_000,
  );
  await proxyM1.up();
  await Promise.all([
    untilLadder(
      M1,
      (s) => s.sync.state === "synced" && pendingOf(s) === 0 && rrOf(s) === 14,
      "M1 converged round 2",
      90_000,
    ),
    untilLadder(
      M2,
      (s) => s.sync.state === "synced" && pendingOf(s) === 0 && rrOf(s) === 14,
      "M2 converged round 2",
      90_000,
    ),
  ]);
  await untilSession(M2, (s) => s.state === "active", "M2 remains active round 2");
  await untilSession(M1, (s) => s.state === "inactive", "M1 ends inactive on reconnect round 2");
  await assertConverged(9, 14);

  // Crash between server commit and local bookkeeping with both committed and uncommitted attempts.
  await takeOver(M1);
  await proxyM1.down();
  await untilLadder(M1, (s) => s.sync.state === "offline", "M1 offline before crash");
  await playDrill(M1, "drills/sort-then-neighbours");
  await untilLadder(M1, (s) => pendingOf(s) === 1, "M1 has 1 uncommitted pending drill");
  await quit(M1);
  const confirmedLines = readFileSync(join(dir1, "ladder-attempts.jsonl"), "utf8")
    .trim()
    .split("\n");
  const uncommittedText = readFileSync(join(dir1, "pending-attempts.jsonl"), "utf8");
  writeFileSync(join(dir1, "ladder-attempts.jsonl"), `${confirmedLines.slice(0, 7).join("\n")}\n`);
  writeFileSync(
    join(dir1, "pending-attempts.jsonl"),
    `${confirmedLines.slice(7).join("\n")}\n${uncommittedText}`,
  );
  writeFileSync(join(dir1, "sync.json"), JSON.stringify({ lastSeq: 7 }));

  await proxyM1.up();
  await launch(M1);
  await Promise.all([
    untilLadder(
      M1,
      (s) => s.sync.state === "synced" && pendingOf(s) === 0 && rrOf(s) === 16,
      "M1 recovered after crash",
      90_000,
    ),
    untilLadder(
      M2,
      (s) => s.sync.state === "synced" && pendingOf(s) === 0 && rrOf(s) === 16,
      "M2 pulled post-crash drill",
      90_000,
    ),
  ]);
  const finalRows = await assertConverged(10, 16);
  writeFileSync(
    join(artifactDir, "ivy-convergence.json"),
    `${JSON.stringify({ serverRows: finalRows, m1Seq: JSON.parse(readFileSync(join(dir1, "sync.json"), "utf8")), m2Seq: JSON.parse(readFileSync(join(dir2, "sync.json"), "utf8")) }, null, 2)}\n`,
  );
  passed(
    "multi-device-offline",
    "both offline reconnecting M1-then-M2, M2-then-M1, and a mid-sync crash with mixed committed/uncommitted pending rows all converged to byte-identical 10-row server-ordered logs at 16 RR",
  );
});

const HASH_NOTE = "dsa/arrays/hash-tracking.md";

test("notes sync live across two machines, skip untouched starters, and do not loop", async () => {
  await Promise.all([
    untilNotesSync(M1, (s) => s.state === "synced" && s.pending === 0, "M1 notes synced"),
    untilNotesSync(M2, (s) => s.state === "synced" && s.pending === 0, "M2 notes synced"),
  ]);
  // None of the 136 untouched generated starter notes were uploaded.
  assert.equal((await serverNotesOf("ivy")).length, 0, "untouched starters are not uploaded");

  // Open hash-tracking.md in M2's sidebar (M2 is already on the Hash Tracking page). M2 is
  // inactive, under the session cover, so it takes over to open the note, then hands back to M1;
  // the note stays open under the cover.
  await takeOver(M2);
  const sidebarM2 = pageOf(M2).getByRole("complementary", { name: "Sidebar" });
  const openBtn = sidebarM2.getByRole("button", { name: "Open sidebar" });
  if (await openBtn.count()) await openBtn.click();
  await sidebarM2.getByRole("tab", { name: "hash-tracking.md" }).click();
  await sidebarM2.getByTestId("note-rendered").waitFor();
  await takeOver(M1);
  await untilSession(M2, (s) => s.state === "inactive", "M2 inactive with the note open");
  await pageOf(M2).evaluate(() => {
    (window as Window & { notesNotReloaded?: true }).notesNotReloaded = true;
  });

  // Edit hash-tracking.md on M1; M2's disk and open note update live without reload.
  const baseM1 = await pageOf(M1).evaluate((p) => window.prepair.readNote(p), HASH_NOTE);
  assert.ok(baseM1, "M1 has seeded hash-tracking.md");
  const edited = `${baseM1}\nKey invariant: check membership before inserting into seen.\n`;
  await pageOf(M1).evaluate(([p, body]) => window.prepair.writeNote(p, body), [
    HASH_NOTE,
    edited,
  ] as const);

  await untilCondition(
    () => readFileSync(join(notesFolderOf(M2), HASH_NOTE), "utf8") === edited,
    "M2 disk received M1's note edit",
  );
  await sidebarM2
    .getByTestId("note-rendered")
    .getByText("check membership before inserting into seen", { exact: false })
    .waitFor({ timeout: 15_000 });
  assert.equal(
    await pageOf(M2).evaluate(
      () => (window as Window & { notesNotReloaded?: true }).notesNotReloaded,
    ),
    true,
    "M2 window did not reload",
  );
  await capture(M2, "notes-live-sync");

  const metaAfter = await serverNotesOf("ivy");
  assert.equal(metaAfter.length, 1, "only the edited note uploaded, never untouched starters");
  assert.equal(metaAfter[0]?.path, HASH_NOTE);
  assert.equal(metaAfter[0]?.rev, 1);

  // Confirm no upload echo loop: rev stays 1 after waiting past several debounce periods.
  await new Promise((r) => setTimeout(r, 900));
  const metaLater = await serverNotesOf("ivy");
  assert.equal(metaLater.length, 1);
  assert.equal(metaLater[0]?.rev, 1, "pulled note was not uploaded back in a loop");
  passed(
    "notes-live",
    "0 of 136 untouched starters uploaded; M1 edit reached M2 disk and open note tab live without reload; rev stayed 1 with no echo loop",
  );
});

test("external edits while closed, deletes, renames and curriculum reset sync cleanly", async () => {
  // Edit an existing note and add a custom note externally while M1 is closed.
  await quit(M1);
  const m1HashPath = join(notesFolderOf(M1), HASH_NOTE);
  const extText = `${readFileSync(m1HashPath, "utf8")}\nAdded in external editor while closed.\n`;
  writeFileSync(m1HashPath, extText, "utf8");
  mkdirSync(join(notesFolderOf(M1), "custom"), { recursive: true });
  const customOld = "custom/external-note.md";
  const customNew = "custom/renamed-note.md";
  const customBody = "# External Note\n\nWritten outside prepair.\n";
  writeFileSync(join(notesFolderOf(M1), customOld), customBody, "utf8");

  await launch(M1);
  await untilNotesSync(
    M1,
    (s) => s.state === "synced" && s.pending === 0,
    "M1 synced external edits",
  );
  await untilCondition(
    () =>
      readFileSync(join(notesFolderOf(M2), HASH_NOTE), "utf8") === extText &&
      existsSync(join(notesFolderOf(M2), customOld)) &&
      readFileSync(join(notesFolderOf(M2), customOld), "utf8") === customBody,
    "M2 received external edits made while M1 was closed",
  );

  // M1 takes over before doing live external rename/deletes (passive machines ignore new fs pushes).
  await takeOver(M1);
  // Rename custom note on disk on M1 -> propagates as delete + create on M2.
  renameSync(join(notesFolderOf(M1), customOld), join(notesFolderOf(M1), customNew));
  await untilCondition(
    () =>
      !existsSync(join(notesFolderOf(M2), customOld)) &&
      existsSync(join(notesFolderOf(M2), customNew)) &&
      readFileSync(join(notesFolderOf(M2), customNew), "utf8") === customBody,
    "rename propagated to M2",
  );

  // Delete custom note on M1 -> removed on M2.
  rmSync(join(notesFolderOf(M1), customNew));
  await untilCondition(
    () => !existsSync(join(notesFolderOf(M2), customNew)),
    "custom note delete propagated to M2",
  );

  // Delete curriculum note on M1 -> resets to blank starter on M2 (still present, 0 player words).
  rmSync(m1HashPath);
  await untilCondition(() => {
    const p = join(notesFolderOf(M2), HASH_NOTE);
    if (!existsSync(p)) return false;
    const text = readFileSync(p, "utf8");
    return (
      !text.includes("check membership before inserting") &&
      !text.includes("Added in external editor") &&
      text.includes("## Relationships")
    );
  }, "deleted curriculum note reset to blank starter on M2");

  passed(
    "notes-external-ops",
    "external edits while closed synced on relaunch; rename and custom delete propagated; deleted curriculum note reset to blank starter on M2",
  );
});

test("offline note conflict creates a synced conflict copy, and idempotent retry makes no false conflict", async () => {
  const shared = "custom/shared.md";
  const v1 = "# Shared\n\nInitial synced version.\n";
  await pageOf(M1).evaluate(([p, body]) => window.prepair.writeNote(p, body), [
    shared,
    v1,
  ] as const);
  await untilCondition(
    () =>
      existsSync(join(notesFolderOf(M2), shared)) &&
      readFileSync(join(notesFolderOf(M2), shared), "utf8") === v1,
    "shared.md synced to M2",
  );
  await Promise.all([
    untilNotesSync(M1, (s) => s.state === "synced" && s.pending === 0, "M1 synced v1"),
    untilNotesSync(M2, (s) => s.state === "synced" && s.pending === 0, "M2 synced v1"),
  ]);

  // Both machines diverge offline (M1 disconnects while active, M2 takes over via timeout and
  // disconnects too) and edit the same note differently.
  await proxyM1.down();
  await untilNotesSync(M1, (s) => s.state === "offline", "M1 notes offline");
  await takeOver(M2);
  await proxyM2.down();
  await untilNotesSync(M2, (s) => s.state === "offline", "M2 notes offline");
  const m1Edit = "# Shared\n\nM1 offline version wins canonical path.\n";
  const m2Edit = "# Shared\n\nM2 offline version preserved in conflict copy.\n";
  await pageOf(M1).evaluate(([p, b]) => window.prepair.writeNote(p, b), [shared, m1Edit] as const);
  await pageOf(M2).evaluate(([p, b]) => window.prepair.writeNote(p, b), [shared, m2Edit] as const);

  // M1 reconnects first (probe to offline M2 times out -> M1 claims active and uploads rev 2),
  // then M2 reconnects (ends inactive, pushes its conflict copy through expectedRev).
  await proxyM1.up();
  await untilNotesSync(
    M1,
    (s) => s.state === "synced" && s.pending === 0,
    "M1 synced rev 2",
    90_000,
  );
  await untilSession(M1, (s) => s.state === "active", "M1 active after probe timeout");
  await proxyM2.up();
  await Promise.all([
    untilNotesSync(
      M1,
      (s) => s.state === "synced" && s.pending === 0 && s.conflicts.length >= 1,
      "M1 got conflict copy",
      90_000,
    ),
    untilNotesSync(
      M2,
      (s) => s.state === "synced" && s.pending === 0 && s.conflicts.length >= 1,
      "M2 synced conflict copy",
      90_000,
    ),
  ]);
  await untilSession(M2, (s) => s.state === "inactive", "M2 ends inactive after conflict sync");

  const status1 = await notesSyncStatus(M1);
  const status2 = await notesSyncStatus(M2);
  assert.equal(status1.state, "synced");
  assert.equal(status2.state, "synced");
  // The copy is named after the computer the losing draft was written on (M2).
  const conflictPath = status2.conflicts.find((p) =>
    /^custom\/shared\.conflict-\d{4}-\d{2}-\d{2}-ivy-macbook-pro\.md$/.test(p),
  );
  assert.ok(conflictPath, `conflict copy listed in status: ${JSON.stringify(status2.conflicts)}`);
  assert.ok(status1.conflicts.includes(conflictPath), "conflict copy synced to M1 too");
  assert.equal(readFileSync(join(notesFolderOf(M1), shared), "utf8"), m1Edit);
  assert.equal(readFileSync(join(notesFolderOf(M2), shared), "utf8"), m1Edit);
  assert.equal(readFileSync(join(notesFolderOf(M1), conflictPath), "utf8"), m2Edit);
  assert.equal(readFileSync(join(notesFolderOf(M2), conflictPath), "utf8"), m2Edit);

  // Dropped response + retry with stale expectedRev=1 and identical hash returns noop (no false conflict).
  const ivyClient = await clientFor("ivy");
  const retryHash = createHash("sha256").update(m1Edit, "utf8").digest("hex");
  const retryRes = await ivyClient.http.mutation(api.notes.upsertBatch, {
    deviceId: "retry-test",
    items: [
      {
        path: shared,
        expectedRev: 1,
        deleted: false,
        hash: retryHash,
        words: 6,
        title: "Shared",
        updatedAt: Date.now(),
        content: m1Edit,
      },
    ],
  });
  assert.equal(retryRes.results[0]?.status, "noop");
  assert.equal(retryRes.results[0]?.rev, 2);
  passed(
    "notes-conflict",
    `offline divergence kept M1 at ${shared} and synced M2's draft as ${conflictPath} to both machines; stale-rev identical-hash retry returned noop`,
  );
});

test("stale-base guard preserves a newer revision when taking over with an open note", async () => {
  const shared = "custom/shared.md";
  const staleBase = readFileSync(join(notesFolderOf(M2), shared), "utf8");

  // Open custom/shared.md in M2's editor (M2 takes over to use its window, then hands back to
  // M1, keeping the note open under the cover), then cut M2's network while active M1 updates it.
  await takeOver(M2);
  const sidebarM2 = pageOf(M2).getByRole("complementary", { name: "Sidebar" });
  const crumbs = sidebarM2.getByRole("navigation", { name: "Path" });
  await crumbs.getByRole("button").first().click();
  await sidebarM2.getByRole("button", { name: /custom/ }).click();
  await sidebarM2.getByRole("button", { name: /shared\.md/ }).click();
  const modeBtn = sidebarM2.getByRole("button", { name: "Edit", exact: true });
  if ((await modeBtn.getAttribute("aria-pressed")) !== "true") await modeBtn.click();
  const editorM2 = sidebarM2.getByLabel("Note editor");
  await untilCondition(
    async () => ((await editorM2.textContent()) ?? "").includes("M1 offline version"),
    "M2 opened shared.md in the editor",
  );
  await takeOver(M1);
  await untilSession(M2, (s) => s.state === "inactive", "M2 inactive with shared.md open");

  await proxyM2.down();
  await untilNotesSync(M2, (s) => s.state === "offline", "M2 offline before M1 active edit");

  const newer = "# Shared\n\nM1 newer active edit rev 3.\n";
  await pageOf(M1).evaluate(([p, b]) => window.prepair.writeNote(p, b), [shared, newer] as const);
  await untilNotesSync(M1, (s) => s.state === "synced" && s.pending === 0, "M1 synced rev 3");

  // M2 reconnects and takes over: takeover pulls rev 3 into M2's open editor before activating.
  await proxyM2.up();
  await untilNotesSync(
    M2,
    (s) => s.state === "synced" && s.pending === 0,
    "M2 reconnected",
    90_000,
  );
  await takeOver(M2);
  await untilCondition(
    async () => ((await editorM2.textContent()) ?? "").includes("M1 newer active edit rev 3"),
    "M2 open editor updated to rev 3 on takeover",
  );

  // Even if a stale tab flushes a draft based on the old version, expectedBase protects rev 3.
  const staleDraft = "# Shared\n\nStale tab draft that must not overwrite rev 3.\n";
  const writeRes = await pageOf(M2).evaluate(
    ([p, body, base]) => window.prepair.writeNote(p, body, base),
    [shared, staleDraft, staleBase] as const,
  );
  assert.ok(writeRes.conflictPath, "stale expectedBase diverted draft to a conflict copy");
  // So is a save made as the page unloads, and one that cannot be made still answers.
  const closingDraft = "# Shared\n\nStale draft as the app closed.\n";
  await pageOf(M2).evaluate(
    ([p, body, base]) => {
      window.prepair.saveNoteNow(p, body, base);
      window.prepair.saveNoteNow("../outside.md", body, base);
    },
    [shared, closingDraft, staleBase] as const,
  );
  await untilNotesSync(
    M1,
    (s) => s.state === "synced" && s.pending === 0,
    "M1 synced after stale guard",
  );
  await untilNotesSync(
    M2,
    (s) => s.state === "synced" && s.pending === 0,
    "M2 synced after stale guard",
  );
  assert.equal(readFileSync(join(notesFolderOf(M1), shared), "utf8"), newer);
  assert.equal(readFileSync(join(notesFolderOf(M2), shared), "utf8"), newer);
  assert.equal(readFileSync(join(notesFolderOf(M2), writeRes.conflictPath), "utf8"), staleDraft);
  const beside = dirname(join(notesFolderOf(M2), shared));
  assert.ok(
    readdirSync(beside).some(
      (name) =>
        name.includes(".conflict-") && readFileSync(join(beside, name), "utf8") === closingDraft,
    ),
    "the draft saved as the app closed is in a conflict copy",
  );
  await takeOver(M1);
  passed(
    "notes-stale-guard",
    "takeover pulled rev 3 into M2's open editor; a stale-base save preserved rev 3 and saved the draft to a conflict copy",
  );
});

test("a note over 512 KiB stays intact locally, does not upload, and reports oversized status", async () => {
  const hugePath = "custom/huge.md";
  const hugeContent = `# Huge Note\n\n${"x".repeat(540 * 1024)}\n`;
  await pageOf(M1).evaluate(([p, body]) => window.prepair.writeNote(p, body), [
    hugePath,
    hugeContent,
  ] as const);
  const status = await untilNotesSync(
    M1,
    (s) => s.state === "synced" && s.oversized.some((o) => o.path === hugePath),
    "M1 reports huge.md oversized",
  );
  assert.equal(status.state, "synced");
  const warning = status.oversized.find((o) => o.path === hugePath);
  assert.ok(warning && warning.bytes > 512 * 1024 && warning.limitBytes === 512 * 1024);
  assert.equal(readFileSync(join(notesFolderOf(M1), hugePath), "utf8"), hugeContent);
  assert.equal(
    existsSync(join(notesFolderOf(M2), hugePath)),
    false,
    "oversized note never synced to M2",
  );
  assert.equal(
    (await serverNotesOf("ivy")).some((n) => n.path === hugePath),
    false,
    "oversized note never uploaded to Convex",
  );
  // A normal note written afterwards still syncs cleanly.
  const okPath = "custom/after-huge.md";
  const okBody = "# Still Syncing\n\nNormal note.\n";
  await pageOf(M1).evaluate(([p, b]) => window.prepair.writeNote(p, b), [okPath, okBody] as const);
  await untilCondition(
    () => existsSync(join(notesFolderOf(M2), okPath)),
    "normal note after oversized note synced to M2",
  );
  passed(
    "notes-size-cap",
    `540 KiB note stayed intact locally, did not upload, reported ${warning.bytes} B > ${warning.limitBytes} B in status, and did not block other notes`,
  );
});

test("partner lists and reads notes live on Pair screen, cannot write them, and signed-out callers get nothing", async () => {
  // Ada writes two notes; Bo sees Ada's latest note live on Pair screen and can list/read both.
  await nav(B, "Pair");
  const adaHash = await pageOf(A).evaluate((p) => window.prepair.readNote(p), HASH_NOTE);
  assert.ok(adaHash, "Ada has hash-tracking.md");
  const adaEdited = `${adaHash}\nUse a set for O(1) membership checks.\n`;
  await pageOf(A).evaluate(([p, body]) => window.prepair.writeNote(p, body), [
    HASH_NOTE,
    adaEdited,
  ] as const);
  const adaPlanPath = "custom/study-plan.md";
  const adaPlanBody = "# Study Plan\n\nReview arrays and graphs before Friday.\n";
  await pageOf(A).evaluate(([p, body]) => window.prepair.writeNote(p, body), [
    adaPlanPath,
    adaPlanBody,
  ] as const);
  await untilNotesSync(A, (s) => s.state === "synced" && s.pending === 0, "Ada synced notes");

  // Bo's Pair screen shows Ada's real notes card live with no reload.
  await pageOf(B).locator(".notes-card").waitFor({ timeout: 20_000 });
  const cardText = (await pageOf(B).locator(".notes-card").textContent()) ?? "";
  assert.match(cardText, /Ada's notes:/);
  assert.ok(
    cardText.includes("Review arrays and graphs") || cardText.includes("O(1) membership checks"),
    `partner card showed real note text: ${cardText}`,
  );
  await capture(B, "pair-partner-notes");

  const tree = await pageOf(B).evaluate(() => window.prepair.listPartnerNotes());
  assert.ok(tree, "Bo listed Ada's notes tree");
  const readPlan = await pageOf(B).evaluate((p) => window.prepair.readPartnerNote(p), adaPlanPath);
  assert.equal(readPlan, adaPlanBody);
  const readHash = await pageOf(B).evaluate((p) => window.prepair.readPartnerNote(p), HASH_NOTE);
  assert.equal(readHash, adaEdited);

  // Bo cannot write Ada's notes: a player arg is rejected, and upsertBatch writes only under Bo.
  const boClient = await clientFor("bo", "turtle");
  await assert.rejects(
    boClient.http.mutation(makeFunctionReference<"mutation">("notes:upsertBatch"), {
      player: (await playerRowOf("ada"))._id,
      deviceId: "bo-forge",
      items: [],
    }),
    /player/,
  );
  const boAttemptedOverwrite = "# Hijack\n\nShould only belong to Bo.\n";
  await boClient.http.mutation(api.notes.upsertBatch, {
    deviceId: "bo-own",
    items: [
      {
        path: adaPlanPath,
        expectedRev: 0,
        deleted: false,
        hash: createHash("sha256").update(boAttemptedOverwrite, "utf8").digest("hex"),
        words: 5,
        title: "Hijack",
        updatedAt: Date.now(),
        content: boAttemptedOverwrite,
      },
    ],
  });
  assert.equal(
    await pageOf(B).evaluate((p) => window.prepair.readPartnerNote(p), adaPlanPath),
    adaPlanBody,
    "Ada's note is untouched by Bo's write",
  );
  assert.equal(readFileSync(join(notesFolderOf(A), adaPlanPath), "utf8"), adaPlanBody);

  // Signed-out caller gets nothing from partner queries and is refused on private note calls.
  const anon = new ConvexHttpClient(backendUrl);
  assert.equal(await anon.query(api.notes.partnerLatest, {}), null);
  assert.deepEqual(await anon.query(api.notes.partnerList, {}), []);
  assert.equal(await anon.query(api.notes.partnerRead, { path: adaPlanPath }), null);
  await assert.rejects(anon.query(api.notes.changes, { afterTs: 0n }), /signed-out/);
  await assert.rejects(anon.query(api.notes.getBodies, { ids: [] }), /signed-out/);
  await assert.rejects(
    anon.mutation(api.notes.upsertBatch, { deviceId: "anon", items: [] }),
    /signed-out/,
  );

  writeFileSync(
    join(artifactDir, "notes-sync-summary.json"),
    `${JSON.stringify(
      {
        adaServerNotes: await serverNotesOf("ada"),
        ivyServerNotes: await serverNotesOf("ivy"),
        partnerTree: tree,
      },
      null,
      2,
    )}\n`,
  );
  passed(
    "notes-partner",
    "Bo saw Ada's real note live on Pair screen and read both notes; Bo could not modify Ada's notes; signed-out callers got nothing",
  );
});

test("signing out mid-sync and switching accounts leaks nothing", async () => {
  const ivyDir = await accountDir(M1, "ivy");
  await proxyM1.down();
  await untilLadder(M1, (s) => s.sync.state === "offline", "M1 offline before mid-sync sign-out");
  await playDrill(M1, "drills/exactly-twice");
  await untilLadder(M1, (s) => pendingOf(s) === 1, "Ivy has 1 pending drill");

  // Reconnect and immediately sign out mid-sync, then switch to Jay on the same machine.
  await proxyM1.up();
  await pageOf(M1).evaluate(() => window.prepair.signOut());
  await untilLadder(M1, (s) => s.sync.state === "signed-out", "M1 signed out mid-sync");
  await signIn(M1, "jay");
  await untilLadder(
    M1,
    (s) => s.sync.state === "synced" && s.account?.email === email("jay"),
    "Jay signed in on M1",
  );

  // Jay has none of Ivy's drills or notes; notes sync pauses on the shared folder with no deleted files.
  assert.equal(rrOf(await ladder(M1)), 0);
  const jayNotesStatus = await untilNotesSync(
    M1,
    (s) => s.state === "paused" && s.reason === "different-account",
    "Jay notes sync paused on Ivy's machine folder",
  );
  assert.deepEqual(jayNotesStatus, { state: "paused", reason: "different-account" });
  assert.equal((await serverNotesOf("jay")).length, 0, "none of Ivy's notes uploaded to Jay");
  assert.ok(
    existsSync(join(notesFolderOf(M1), "custom/shared.md")),
    "Ivy's local notes were not deleted on account switch",
  );
  await playDrill(M1, "drills/missing");
  await untilLadder(
    M1,
    (s) => s.sync.state === "synced" && pendingOf(s) === 0 && rrOf(s) === 2,
    "Jay synced own drill",
  );
  const jayRows = await serverAttemptsOf("jay");
  assert.equal(jayRows.length, 1);
  assert.equal(attemptOf(jayRows[0]?.attempt).kind, "item");
  assert.equal(
    (attemptOf(jayRows[0]?.attempt) as Extract<Attempt, { kind: "item" }>).itemId,
    "missing",
  );
  const jayDir = await accountDir(M1, "jay");
  assert.equal(
    readFileSync(join(jayDir, "ladder-attempts.jsonl"), "utf8").trim().split("\n").length,
    1,
  );
  assert.deepEqual(JSON.parse(readFileSync(join(jayDir, "sync.json"), "utf8")), { lastSeq: 1 });
  const jayComp = await pageOf(M1).evaluate(
    (id) => window.prepair.getDrillCompletion(id),
    HASH_TRACKING,
  );
  assert.equal(jayComp.completed, 1);
  assert.equal(jayComp.items.find((i) => i.ref.id === "missing")?.completed, true);

  // Ivy's server and local logs contain none of Jay's drill.
  const ivyRowsBeforeReturn = await serverAttemptsOf("ivy");
  assert.ok(
    ivyRowsBeforeReturn.every((r) => {
      const a = attemptOf(r.attempt);
      return a.kind !== "item" || a.itemId !== "missing";
    }),
    "Ivy has none of Jay's attempts on the server",
  );
  assert.doesNotMatch(
    readFileSync(join(ivyDir, "ladder-attempts.jsonl"), "utf8"),
    /"itemId":"missing"/,
  );
  assert.doesNotMatch(
    readFileSync(join(ivyDir, "pending-attempts.jsonl"), "utf8"),
    /"itemId":"missing"/,
  );

  // Signing back in as Ivy finishes syncing Ivy's queued drill cleanly to both machines.
  await pageOf(M1).evaluate(() => window.prepair.signOut());
  await untilLadder(M1, (s) => s.sync.state === "signed-out", "Jay signed out");
  await signIn(M1, "ivy");
  await Promise.all([
    untilLadder(
      M1,
      (s) => s.sync.state === "synced" && pendingOf(s) === 0 && rrOf(s) === 18,
      "Ivy finished syncing queued drill on return",
      90_000,
    ),
    untilLadder(
      M2,
      (s) => s.sync.state === "synced" && rrOf(s) === 18,
      "M2 pulled Ivy's returned drill",
      90_000,
    ),
  ]);
  assert.equal((await serverAttemptsOf("ivy")).length, 11);
  assert.equal((await serverAttemptsOf("jay")).length, 1);
  assert.equal((await serverNotesOf("jay")).length, 0, "Jay still has 0 leaked notes");
  await untilNotesSync(
    M1,
    (s) => s.state === "synced" && s.pending === 0,
    "Ivy notes sync resumed on return",
  );
  assert.ok(existsSync(join(notesFolderOf(M1), "custom/shared.md")), "Ivy's note still intact");

  await Promise.all([quit(M1), quit(M2)]);
  await Promise.all([proxyM1.down(), proxyM2.down()]);
  passed(
    "mid-sync-switch",
    "signing out mid-sync and switching to Jay leaked nothing into Jay or Ivy; returning to Ivy synced its queued drill cleanly to both machines",
  );
});

test("active session: sole computer, write blocking, graceful handoff, switch back, normal quit, and crash recovery", async () => {
  const K1: Player = {
    name: "Kim",
    notesName: "Kim-1",
    deviceName: "Mac mini",
    person: "kim",
    character: "crab",
    userData: join(work, "kim-1"),
    url: () => backendUrl,
  };
  const K2: Player = {
    name: "Kim",
    notesName: "Kim-2",
    deviceName: "MacBook Pro",
    person: "kim",
    character: "crab",
    userData: join(work, "kim-2"),
    url: () => backendUrl,
  };

  try {
    await launch(K1);
    const dev1 = JSON.parse(readFileSync(join(K1.userData, "device.json"), "utf8")) as {
      id: string;
      name: string;
    };
    assert.equal(dev1.name, "Mac mini");
    assert.ok(dev1.id.length > 0);

    // 1. Sole computer becomes active immediately with nothing shown.
    await signIn(K1);
    const k1Active = await untilSession(
      K1,
      (s) => s.state === "active",
      "K1 active as sole computer",
    );
    assert.equal(k1Active.state, "active");
    assert.equal(k1Active.device.name, "Mac mini");

    // 2. Second live computer arrives -> inactive naming "Mac mini", all writes blocked in main.
    await launch(K2);
    await signIn(K2);
    const k2Inactive = await untilSession(
      K2,
      (s) => s.state === "inactive",
      "K2 inactive while K1 is live",
    );
    assert.equal(k2Inactive.state, "inactive");
    assert.equal(k2Inactive.activeDevice.name, "Mac mini");

    const blockedChecks: [string, () => Promise<unknown>][] = [
      [
        "submitDrillAttempt",
        () =>
          pageOf(K2).evaluate((req) => window.prepair.submitDrillAttempt(req), {
            subconceptId: HASH_TRACKING,
            ref: { section: "drills" as const, id: "first-repeat" },
            answer: right("drills/first-repeat"),
            durationMs: 10_000,
          }),
      ],
      [
        "startMatch",
        () => pageOf(K2).evaluate((id) => window.prepair.startMatch(id), HASH_TRACKING),
      ],
      [
        "writeNote",
        () =>
          pageOf(K2).evaluate(() => window.prepair.writeNote("custom/blocked.md", "# Blocked\n")),
      ],
      ["createNote", () => pageOf(K2).evaluate(() => window.prepair.createNote("", "blocked-new"))],
      [
        "updateAccount",
        () =>
          pageOf(K2).evaluate(() =>
            window.prepair.updateAccount({ name: "Blocked Kim", character: "turtle" }),
          ),
      ],
      ["createInvite", () => pageOf(K2).evaluate(() => window.prepair.createInvite())],
      ["joinPair", () => pageOf(K2).evaluate(() => window.prepair.joinPair("AAAA-BBBB"))],
    ];
    for (const [label, call] of blockedChecks) {
      await assert.rejects(call, /inactive/, `inactive K2 refused ${label}`);
    }
    assert.equal(existsSync(join(notesFolderOf(K2), "custom/blocked.md")), false);

    // 3. Graceful handoff: K1 types into Note.tsx (real 500 ms debounce!) + plays a drill, then
    //    K2 takes over. Both report intermediate states and K2 receives the debounced edit + drill.
    await nav(K1, "Ladder");
    await pageOf(K1)
      .getByRole("button", { name: /Hash Tracking/ })
      .click();
    await pageOf(K1).getByRole("heading", { level: 1, name: "Hash Tracking" }).waitFor();
    const sidebarK1 = pageOf(K1).getByRole("complementary", { name: "Sidebar" });
    const openBtn = sidebarK1.getByRole("button", { name: "Open sidebar" });
    if (await openBtn.count()) await openBtn.click();
    await sidebarK1.getByRole("tab", { name: "hash-tracking.md" }).click();
    const modeBtn = sidebarK1.getByRole("button", { name: "Edit", exact: true });
    if ((await modeBtn.getAttribute("aria-pressed")) !== "true") await modeBtn.click();
    const editorK1 = sidebarK1.getByLabel("Note editor");
    await editorK1.waitFor();

    // Record every sessionStatusChanged transition on both windows during handoff.
    const installRecorder = (player: Player) =>
      pageOf(player).evaluate(() => {
        const w = window as Window & { __sessionLog?: SessionStatus[] };
        w.__sessionLog = [];
        window.prepair.on("sessionStatusChanged", (s) => {
          w.__sessionLog?.push(s);
        });
      });
    await Promise.all([installRecorder(K1), installRecorder(K2)]);

    const debouncedLine = "Typed inside Note.tsx right before handoff!";
    const prevNote = readFileSync(join(notesFolderOf(K1), HASH_NOTE), "utf8").replace(
      /^---\n[\s\S]*?\n---\n/,
      "",
    );
    // Play a drill and type into the debounced editor, then trigger K2 takeover IMMEDIATELY (inside
    // Note.tsx's 500 ms debounce window) so the handoff grace window + flush must carry it over.
    await playDrill(K1, "drills/first-repeat");
    await editorK1.fill(`${prevNote}\n${debouncedLine}\n`);
    await pageOf(K2).evaluate(() => window.prepair.takeOverSession());

    await Promise.all([
      untilSession(K2, (s) => s.state === "active", "K2 active after graceful handoff"),
      untilSession(
        K1,
        (s) => s.state === "inactive" && s.activeDevice.name === "MacBook Pro",
        "K1 inactive naming MacBook Pro",
      ),
    ]);
    const k1Log = await pageOf(K1).evaluate(
      () => (window as Window & { __sessionLog?: SessionStatus[] }).__sessionLog ?? [],
    );
    const k2Log = await pageOf(K2).evaluate(
      () => (window as Window & { __sessionLog?: SessionStatus[] }).__sessionLog ?? [],
    );
    assert.ok(
      k1Log.some((s) => s.state === "handing-off" && s.toDevice.name === "MacBook Pro"),
      `K1 reported handing-off state: ${JSON.stringify(k1Log)}`,
    );
    assert.ok(
      k2Log.some((s) => s.state === "taking-over" && s.fromDevice.name === "Mac mini"),
      `K2 reported taking-over state: ${JSON.stringify(k2Log)}`,
    );
    // By the time K2 became active, it already pulled K1's drill and debounced note.
    assert.equal(rrOf(await ladder(K2)), 2, "K2 pulled K1's drill before activating");
    assert.ok(
      readFileSync(join(notesFolderOf(K2), HASH_NOTE), "utf8").includes(debouncedLine),
      "K2 pulled K1's 500 ms debounced note before activating",
    );

    // 4. Switch back: K1 takes over from K2 cleanly.
    await playDrill(K2, "drills/set-operations");
    await takeOver(K1);
    await untilSession(
      K2,
      (s) => s.state === "inactive" && s.activeDevice.name === "Mac mini",
      "K2 inactive after K1 switch back",
    );
    assert.equal(rrOf(await ladder(K1)), 4, "K1 pulled K2's drill on switch back");

    // 5. Normal quit releases immediately: K2 becomes active without calling takeOverSession.
    await quit(K1);
    await untilSession(K2, (s) => s.state === "active", "K2 auto-active after K1 normal quit");

    // 6. Crash (SIGKILL, no normal quit) does not hold the session: K1 relaunches and auto-claims
    //    after the probe times out without asking.
    await crashApp(K2);
    await launch(K1);
    await untilSession(
      K1,
      (s) => s.state === "active",
      "K1 auto-claimed after K2 crash via probe timeout",
    );

    writeFileSync(
      join(artifactDir, "session-handoff.json"),
      `${JSON.stringify({ k1Transitions: k1Log, k2Transitions: k2Log }, null, 2)}\n`,
    );
    passed(
      "session-handoff",
      "sole computer active; inactive blocked all 7 write IPCs; graceful handoff preserved 500 ms debounced note and drill with intermediate states; switch back, normal quit release, and SIGKILL crash recovery all succeeded",
    );
  } finally {
    await Promise.all([quit(K1).catch(() => undefined), quit(K2).catch(() => undefined)]);
  }
});

test("active session races: simultaneous start, three computers, simultaneous takeover, mid-upload, network drop, and sign-out", async () => {
  const proxyL1 = await createProxy();
  const proxyL2 = await createProxy();
  const proxyL3 = await createProxy();
  await Promise.all([proxyL1.up(), proxyL2.up(), proxyL3.up()]);
  const L1: Player = {
    name: "Leo",
    notesName: "Leo-1",
    deviceName: "Mac mini",
    person: "leo",
    character: "crab",
    userData: join(work, "leo-1"),
    url: () => proxyL1.url(),
  };
  const L2: Player = {
    name: "Leo",
    notesName: "Leo-2",
    deviceName: "MacBook Pro",
    person: "leo",
    character: "crab",
    userData: join(work, "leo-2"),
    url: () => proxyL2.url(),
  };
  const L3: Player = {
    name: "Leo",
    notesName: "Leo-3",
    deviceName: "Mac Studio",
    person: "leo",
    character: "crab",
    userData: join(work, "leo-3"),
    url: () => proxyL3.url(),
  };
  const all: { p: Player; proxy: TcpProxy }[] = [
    { p: L1, proxy: proxyL1 },
    { p: L2, proxy: proxyL2 },
    { p: L3, proxy: proxyL3 },
  ];

  const settled = (s: SessionStatus) => s.state === "active" || s.state === "inactive";
  const pickRoles = async (group: { p: Player; proxy: TcpProxy }[]) => {
    const statuses = await Promise.all(
      group.map(async (item) => ({
        ...item,
        status: await untilSession(item.p, settled, `${item.p.deviceName} settled`),
      })),
    );
    const activeOnes = statuses.filter((s) => s.status.state === "active");
    const inactiveOnes = statuses.filter((s) => s.status.state === "inactive");
    assert.equal(
      activeOnes.length,
      1,
      `exactly 1 active: ${JSON.stringify(statuses.map((s) => s.status))}`,
    );
    const [winner] = activeOnes;
    assert.ok(winner, "winner exists");
    for (const other of inactiveOnes) {
      assert.equal(other.status.state, "inactive");
      assert.equal(
        other.status.activeDevice.name,
        winner.p.deviceName,
        `${other.p.deviceName} names winner ${winner.p.deviceName}`,
      );
    }
    return { active: winner, inactive: inactiveOnes };
  };

  try {
    // Race 1: Two computers start and sign in at the exact same moment.
    await Promise.all([launch(L1), launch(L2), launch(L3)]);
    await Promise.all([signIn(L1), signIn(L2)]);
    await Promise.all([
      untilLadder(L1, (s) => s.sync.state === "synced", "L1 synced"),
      untilLadder(L2, (s) => s.sync.state === "synced", "L2 synced"),
    ]);
    const [entry1, entry2] = all;
    assert.ok(entry1 && entry2);
    const afterRace1 = await pickRoles([entry1, entry2]);

    // Race 2: Third computer joins, then both inactive computers request takeover simultaneously.
    await signIn(L3);
    await untilLadder(L3, (s) => s.sync.state === "synced", "L3 synced");
    const beforeRace2 = await pickRoles(all);
    const [reqA, reqB] = beforeRace2.inactive;
    assert.ok(reqA && reqB, "two inactive computers exist");
    const takeoverResults = await Promise.allSettled([
      pageOf(reqA.p).evaluate(() => window.prepair.takeOverSession()),
      pageOf(reqB.p).evaluate(() => window.prepair.takeOverSession()),
    ]);
    const succeeded = takeoverResults.filter((r) => r.status === "fulfilled").length;
    assert.ok(
      succeeded >= 1,
      `at least one simultaneous takeover succeeded: ${JSON.stringify(takeoverResults)}`,
    );
    // Wait for the winning takeover to complete and all three computers to agree.
    await untilCondition(async () => {
      const states = await Promise.all(all.map((x) => sessionStatus(x.p)));
      const actives = states.filter((s) => s.state === "active");
      const inactives = states.filter((s) => s.state === "inactive");
      return (
        actives.length === 1 &&
        inactives.length === 2 &&
        actives[0]?.device.name !== beforeRace2.active.p.deviceName
      );
    }, "all 3 computers converged after simultaneous takeover");
    const afterRace2 = await pickRoles(all);

    // Race 3: Takeover while active computer is mid-upload (multiple notes + drill right before takeover).
    const midActive = afterRace2.active;
    const [midNext, dropNext] = afterRace2.inactive;
    assert.ok(midNext && dropNext, "two inactive peers after race 2");
    await pageOf(midActive.p).evaluate(async () => {
      await window.prepair.writeNote("custom/mid-1.md", "# Mid 1\n\nAlpha\n");
      await window.prepair.writeNote("custom/mid-2.md", "# Mid 2\n\nBeta\n");
      await window.prepair.writeNote("custom/mid-3.md", "# Mid 3\n\nGamma\n");
    });
    await playDrill(midActive.p, "drills/first-repeat");
    await takeOver(midNext.p);
    await untilSession(midActive.p, (s) => s.state === "inactive", "midActive handed off");
    for (const [file, text] of [
      ["custom/mid-1.md", "Alpha"],
      ["custom/mid-2.md", "Beta"],
      ["custom/mid-3.md", "Gamma"],
    ] as const) {
      assert.ok(
        readFileSync(join(notesFolderOf(midNext.p), file), "utf8").includes(text),
        `${file} landed on new active before activation`,
      );
    }
    assert.equal(rrOf(await ladder(midNext.p)), 2);
    assert.equal(
      (await serverAttemptsOf("leo")).length,
      1,
      "no duplicate attempt during mid-upload takeover",
    );

    // Race 4: Active computer loses network during handoff -> timeout takeover, offline work
    //         merges / conflict-copies on reconnect, and reconnecting computer ends inactive.
    const dropActive = midNext;
    await dropActive.proxy.down();
    await untilLadder(dropActive.p, (s) => s.sync.state === "offline", "dropActive offline");
    await takeOver(dropNext.p);
    assert.equal((await sessionStatus(dropNext.p)).state, "active");
    // Diverge while dropActive is offline.
    await playDrill(dropActive.p, "drills/set-operations");
    await pageOf(dropActive.p).evaluate(() =>
      window.prepair.writeNote("custom/mid-1.md", "# Mid 1\n\nOffline dropActive edit\n"),
    );
    await pageOf(dropNext.p).evaluate(() =>
      window.prepair.writeNote("custom/mid-1.md", "# Mid 1\n\nOnline dropNext edit\n"),
    );
    await untilNotesSync(
      dropNext.p,
      (s) => s.state === "synced" && s.pending === 0,
      "dropNext synced",
    );
    // Reconnect dropActive: offline drill merges, offline note creates conflict copy, ends inactive.
    await dropActive.proxy.up();
    await Promise.all([
      untilLadder(
        dropActive.p,
        (s) => s.sync.state === "synced" && pendingOf(s) === 0 && rrOf(s) === 4,
        "dropActive merged drill",
        90_000,
      ),
      untilLadder(
        dropNext.p,
        (s) => s.sync.state === "synced" && rrOf(s) === 4,
        "dropNext got drill",
        90_000,
      ),
      untilNotesSync(
        dropActive.p,
        (s) => s.state === "synced" && s.pending === 0 && s.conflicts.length >= 1,
        "dropActive conflict synced",
        90_000,
      ),
      untilNotesSync(
        dropNext.p,
        (s) => s.state === "synced" && s.pending === 0 && s.conflicts.length >= 1,
        "dropNext got conflict copy",
        90_000,
      ),
    ]);
    await untilSession(
      dropActive.p,
      (s) => s.state === "inactive" && s.activeDevice.name === dropNext.p.deviceName,
      "reconnected dropActive ends inactive",
    );

    // Race 5a: Active computer signs out and switches to Ora mid-handoff -> target activates cleanly.
    const signOutActive = dropNext;
    const signOutTarget = dropActive;
    const remaining = midActive;
    await pageOf(signOutTarget.p).evaluate(() => window.prepair.takeOverSession());
    await pageOf(signOutActive.p).evaluate(() => window.prepair.signOut());
    await untilLadder(
      signOutActive.p,
      (s) => s.sync.state === "signed-out",
      "active signed out mid-handoff",
    );
    await signIn(signOutActive.p, "ora");
    await untilLadder(
      signOutActive.p,
      (s) => s.sync.state === "synced" && s.account?.email === email("ora"),
      "switched to Ora",
    );
    await untilSession(signOutActive.p, (s) => s.state === "active", "Ora active");
    assert.equal(rrOf(await ladder(signOutActive.p)), 0, "no Leo attempts leaked into Ora");
    await untilSession(
      signOutTarget.p,
      (s) => s.state === "active",
      "target activated after active signed out",
    );

    // Race 5b: Taking-over computer signs out mid-handoff -> active computer returns to active (never stuck).
    await pageOf(remaining.p).evaluate(() => window.prepair.takeOverSession());
    await pageOf(remaining.p).evaluate(() => window.prepair.signOut());
    await untilLadder(
      remaining.p,
      (s) => s.sync.state === "signed-out",
      "taking-over signed out mid-handoff",
    );
    await untilSession(
      signOutTarget.p,
      (s) => s.state === "active",
      "active returned to active after taking-over signed out",
    );
    // Confirm active computer is fully usable after cancelled handoff.
    await playDrill(signOutTarget.p, "drills/add-before-check");
    await untilLadder(
      signOutTarget.p,
      (s) => s.sync.state === "synced" && pendingOf(s) === 0 && rrOf(s) === 6,
      "active still records drills after cancelled handoff",
    );

    writeFileSync(
      join(artifactDir, "session-races.json"),
      `${JSON.stringify(
        {
          race1Winner: afterRace1.active.p.deviceName,
          race2Winner: afterRace2.active.p.deviceName,
          finalLeoAttempts: (await serverAttemptsOf("leo")).length,
          oraAttempts: (await serverAttemptsOf("ora")).length,
        },
        null,
        2,
      )}\n`,
    );
    passed(
      "session-races",
      "simultaneous start, 3-computer simultaneous takeover, mid-upload takeover, network drop mid-handoff + reconnect merge/conflict, and sign-out/account-switch in both directions during handoff all converged cleanly",
    );
  } finally {
    await Promise.all(all.map((x) => quit(x.p).catch(() => undefined)));
    await Promise.all(all.map((x) => x.proxy.down().catch(() => undefined)));
  }
});

test("account identity: pre-ensure race, local seeding, live sync across computers, and sign-out restore", async () => {
  // MiaA launches WITHOUT identity.json seeded (simulating the pre-ensure race the screens agent saw).
  const MiaA: Player = {
    name: "Mia PreEnsure",
    notesName: "Mia-A",
    deviceName: "Mia Desktop",
    person: "mia",
    character: "turtle",
    skipSeedIdentity: true,
    userData: join(work, "mia-a"),
    url: () => backendUrl,
  };
  // MiaB has a completely different local name & character.
  const MiaB: Player = {
    name: "Wrong Local Name",
    notesName: "Mia-B",
    deviceName: "Mia Laptop",
    person: "mia",
    character: "crab",
    userData: join(work, "mia-b"),
    url: () => backendUrl,
  };
  // Nina seeds local identity while signed out, then signs in and pairs with Mia.
  const Nina: Player = {
    name: "Nina Solo",
    notesName: "Nina-1",
    deviceName: "Nina Mac",
    person: "nina",
    character: "turtle",
    userData: join(work, "nina-1"),
    url: () => backendUrl,
  };

  try {
    await Promise.all([launch(MiaA), launch(MiaB), launch(Nina)]);

    // 1. Pre-ensure race: MiaA has NO identity.json on disk; signIn completes auth while
    //    players.ensure is still in flight, and updateAccount fires right in that pre-ensure window.
    assert.equal(existsSync(join(MiaA.userData, "identity.json")), false);
    await signIn(MiaA);
    await pageOf(MiaA).evaluate(() =>
      window.prepair.updateAccount({ name: "Mia PreEnsure", character: "turtle" }),
    );
    // The LeetCode username is saved in the same window; LeetCode (the stub) has no such user.
    assert.deepEqual(await pageOf(MiaA).evaluate(() => window.prepair.setLeetcode("mia_pre")), {
      state: "not-found",
    });
    const miaASynced = await untilLadder(
      MiaA,
      (s) => s.sync.state === "synced" && s.account?.name === "Mia PreEnsure",
      "MiaA synced with pre-ensure identity",
    );
    assert.equal(miaASynced.account?.character, "turtle");
    await untilSession(MiaA, (s) => s.state === "active", "MiaA active");
    const miaRow = await playerRowOf("mia");
    assert.equal(miaRow.name, "Mia PreEnsure");
    assert.equal(miaRow.character, "turtle");
    assert.equal(miaRow.leetcode, "mia_pre");
    await untilLadder(MiaA, (s) => s.leetcode === "mia_pre", "MiaA shows mia_pre");

    // 2. First sign-in seeds a brand-new account directly from signed-out identity.json (no
    //    updateAccount call needed after sign-in), and partner sees Mia as turtle. Nina's own
    //    LeetCode username, saved signed out, seeds it too.
    await pageOf(Nina).evaluate(() => window.prepair.setLeetcode("nina_solo"));
    assert.equal(
      (await untilLadder(Nina, (s) => s.leetcode !== null, "Nina's own")).leetcode,
      "nina_solo",
    );
    await signIn(Nina);
    const ninaSynced = await untilLadder(Nina, (s) => s.sync.state === "synced", "Nina synced");
    await untilSession(Nina, (s) => s.state === "active", "Nina active");
    assert.equal(ninaSynced.account?.name, "Nina Solo");
    assert.equal(ninaSynced.account?.character, "turtle");
    const ninaRow = await playerRowOf("nina");
    assert.equal(ninaRow.name, "Nina Solo");
    assert.equal(ninaRow.character, "turtle");
    assert.equal(ninaRow.leetcode, "nina_solo");
    const invite = await pageOf(MiaA).evaluate(() => window.prepair.createInvite());
    await pageOf(Nina).evaluate((code) => window.prepair.joinPair(code), invite.code);
    const ninaPaired = await untilLadder(
      Nina,
      (s) => s.pair?.partner.name === "Mia PreEnsure",
      "Nina paired with Mia",
    );
    assert.equal(ninaPaired.pair?.partner.character, "turtle", "partner sees Mia as turtle");

    // 3. Second machine MiaB signs into Mia's existing account: shows account's identity, NOT local.
    await signIn(MiaB);
    const miaBSynced = await untilLadder(
      MiaB,
      (s) => s.sync.state === "synced" && s.account !== null,
      "MiaB synced",
    );
    await untilSession(MiaB, (s) => s.state === "inactive", "MiaB inactive");
    assert.equal(miaBSynced.account?.name, "Mia PreEnsure");
    assert.equal(miaBSynced.account?.character, "turtle");
    await untilLadder(MiaB, (s) => s.leetcode === "mia_pre", "MiaB shows the account's username");
    assert.equal((await playerRowOf("mia")).name, "Mia PreEnsure");

    // 4. Live rename on active MiaA propagates to MiaB and partner Nina without reload.
    await pageOf(MiaA).evaluate(() =>
      window.prepair.updateAccount({ name: "Mia Live", character: "crab" }),
    );
    await Promise.all([
      untilLadder(
        MiaB,
        (s) => s.account?.name === "Mia Live" && s.account?.character === "crab",
        "MiaB saw live rename",
      ),
      untilLadder(
        Nina,
        (s) => s.pair?.partner.name === "Mia Live" && s.pair?.partner.character === "crab",
        "Nina saw live partner rename",
      ),
    ]);

    // 5. MiaB takes over, renames to "Mia Everywhere" / "turtle" -> MiaA updates live.
    await takeOver(MiaB);
    await pageOf(MiaB).evaluate(() =>
      window.prepair.updateAccount({ name: "Mia Everywhere", character: "turtle" }),
    );
    await untilLadder(
      MiaA,
      (s) => s.account?.name === "Mia Everywhere" && s.account?.character === "turtle",
      "MiaA saw MiaB's live rename",
    );

    // Two computers save different usernames one after the other: both end on the last one.
    await pageOf(MiaB).evaluate(() => window.prepair.setLeetcode("mia_b"));
    await untilLadder(MiaA, (s) => s.leetcode === "mia_b", "MiaA saw MiaB's username");
    await takeOver(MiaA);
    await pageOf(MiaA).evaluate(() => window.prepair.setLeetcode("mia_a"));
    await Promise.all([
      untilLadder(MiaA, (s) => s.leetcode === "mia_a", "MiaA kept its own save"),
      untilLadder(MiaB, (s) => s.leetcode === "mia_a", "MiaB saw MiaA's username"),
    ]);
    assert.equal((await playerRowOf("mia")).leetcode, "mia_a");
    await takeOver(MiaB);

    // 6. Sign out on MiaB restores solo local identity without erasing local identity.json.
    await pageOf(MiaB).evaluate(() => window.prepair.signOut());
    const miaBSolo = await untilLadder(
      MiaB,
      (s) => s.sync.state === "signed-out",
      "MiaB signed out",
    );
    assert.equal(miaBSolo.account, null);
    assert.equal(miaBSolo.leetcode, null, "signed out, this computer's own: none");
    assert.deepEqual(await sessionStatus(MiaB), { state: "solo" });
    const localSaved = JSON.parse(readFileSync(join(MiaB.userData, "identity.json"), "utf8")) as {
      name: string;
      character: string;
    };
    assert.deepEqual(localSaved, { name: "Wrong Local Name", character: "crab" });

    passed(
      "account-identity",
      "pre-ensure character/name and LeetCode username race closed (partner saw turtle); local identity and username seeded a new account; second computer inherited account identity instead of local; live renames and username changes synced across devices and partner; sign-out restored local solo identity",
    );
  } finally {
    await Promise.all([
      quit(MiaA).catch(() => undefined),
      quit(MiaB).catch(() => undefined),
      quit(Nina).catch(() => undefined),
    ]);
  }
});
