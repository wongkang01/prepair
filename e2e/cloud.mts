// The cloud the account suites run against, shared by pair.e2e.mts and account.e2e.mts: the
// WorkOS emulator (@workos/emulate, in this process) standing in for WorkOS AuthKit, an isolated
// Convex backend (the open-source local backend binary, started on free ports with a temporary
// database and removed afterwards; nothing touches the dev deployment), cuttable TCP proxies to
// play offline, and built app instances ("players"), each with its own user data and notes
// folders. A window signs in the way a player does: `browser` replaces shell.openExternal in its
// main process with a stand-in that asks the emulator to sign in a seeded person (login_hint) and
// follows the redirect into the app's loopback listener. LeetCode is the stub of
// ./leetcode-stub.mts, so no player asks leetcode.com.
// Call startCloud() in a suite's before() and stopCloud() in its after().
import assert from "node:assert/strict";
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import {
  chmodSync,
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createServer, type Server, type Socket, connect as tcpConnect } from "node:net";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { createEmulator, type Emulator } from "@workos/emulate";
import { _electron, type ElectronApplication, type Page } from "playwright-core";
import type { LadderSnapshot, NotesSyncStatus, PrepairApi, SessionStatus } from "../src/shared/ipc";
import { type LeetcodeStub, startLeetcodeStub } from "./leetcode-stub.mts";

declare global {
  interface Window {
    readonly prepair: PrepairApi;
  }
}

export const root = join(import.meta.dirname, "..");
/** This run's scratch folder: backend data, user data and notes folders. stopCloud() removes it. */
export const work = mkdtempSync(join(tmpdir(), "prepair-e2e-"));
export const freePort = () =>
  new Promise<number>((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() =>
        typeof address === "object" && address ? resolve(address.port) : reject(new Error("port")),
      );
    });
  });

/**
 * The environment children start with: this process's, without the WorkOS secrets `bun run` loads
 * from .env.local. The app never reads them; no child gets them.
 */
export function baseEnv(): NodeJS.ProcessEnv {
  const {
    WORKOS_API_KEY: _key,
    WORKOS_CLAIM_TOKEN: _claim,
    WORKOS_COOKIE_PASSWORD: _cookie,
    ...rest
  } = process.env;
  return rest;
}

// ---------------------------------------------------------------------------------------------
// WorkOS, emulated

/** The test's WorkOS client. Only its shape matters to the emulator. */
export const CLIENT_ID = "client_01PREPAIRTEST000000000000000";
/** Everyone the test signs in. The emulator signs in only users it knows. */
export const PEOPLE = [
  "ada",
  "bo",
  "cy",
  "carol",
  "dan",
  "eve",
  "fay",
  "gus",
  "hal",
  "ivy",
  "jay",
  "kim",
  "leo",
  "mia",
  "nina",
  "ora",
  "pia",
  "quin",
] as const;
export type Person = (typeof PEOPLE)[number];
export const email = (person: Person) => `${person}@prepair.test`;

export let emulator: Emulator;
export let workosUrl = "";

export async function startWorkos(): Promise<void> {
  const port = await freePort();
  workosUrl = `http://127.0.0.1:${port}`;
  emulator = await createEmulator({
    port,
    // The issuer Convex checks and fetches the JWKS from: the emulator itself.
    issuer: workosUrl,
    seed: {
      users: PEOPLE.map((person) => ({
        email: email(person),
        first_name: person.charAt(0).toUpperCase() + person.slice(1),
        email_verified: true,
      })),
    },
  });
}

/** An access token for a person, by the same PKCE exchange the app makes, without a window. */
export async function tokenFor(person: Person): Promise<{ token: string; userId: string }> {
  const verifier = randomBytes(32).toString("base64url");
  const authorize = new URL(`${workosUrl}/user_management/authorize`);
  authorize.search = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: "http://127.0.0.1:9/callback",
    response_type: "code",
    provider: "authkit",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    state: "test",
    login_hint: email(person),
  }).toString();
  const redirect = await fetch(authorize, { redirect: "manual" });
  const code = new URL(redirect.headers.get("location") ?? "").searchParams.get("code") ?? "";
  const response = await fetch(`${workosUrl}/user_management/authenticate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: CLIENT_ID,
      grant_type: "authorization_code",
      code,
      code_verifier: verifier,
    }),
  });
  const body: unknown = await response.json();
  assert.equal(response.status, 200, `${person} signs in: ${JSON.stringify(body)}`);
  assert.ok(typeof body === "object" && body && "access_token" in body && "user" in body);
  const { access_token: token, user } = body as { access_token: string; user: { id: string } };
  return { token, userId: user.id };
}

// ---------------------------------------------------------------------------------------------
// The isolated backend

/** The backend release asset for this machine, as the Convex CLI names it. */
export function backendAsset(): string {
  const arch = process.arch === "arm64" ? "aarch64" : "x86_64";
  if (process.platform === "darwin") return `convex-local-backend-${arch}-apple-darwin.zip`;
  if (process.platform === "win32") return "convex-local-backend-x86_64-pc-windows-msvc.zip";
  return `convex-local-backend-${arch}-unknown-linux-gnu.zip`;
}

/** The local backend binary, downloaded into the Convex CLI's cache the first time. */
export async function backendBinary(): Promise<string> {
  const windows = process.platform === "win32";
  const cache = join(
    windows
      ? (process.env.LOCALAPPDATA ?? join(homedir(), "AppData", "Local"))
      : join(homedir(), ".cache"),
    "convex",
    "binaries",
  );
  const binary = (version: string) =>
    join(cache, version, windows ? "convex-local-backend.exe" : "convex-local-backend");
  let version: string | null = null;
  try {
    const response = await fetch("https://version.convex.dev/v1/local_backend_version");
    const body: unknown = await response.json();
    if (typeof body === "object" && body && "version" in body && typeof body.version === "string") {
      version = body.version;
    }
  } catch {
    // Offline: use the newest binary already downloaded.
  }
  if (!version) {
    const cached = existsSync(cache) ? readdirSync(cache).sort() : [];
    version = cached.findLast((v) => existsSync(binary(v))) ?? null;
    if (!version) throw new Error("No Convex local backend binary, and no network to fetch one");
  }
  if (existsSync(binary(version))) return binary(version);
  const url = `https://github.com/convex/convex-backend/releases/download/${version}/${backendAsset()}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Downloading ${url} failed: ${response.status}`);
  const zip = join(work, "backend.zip");
  writeFileSync(zip, Buffer.from(await response.arrayBuffer()));
  mkdirSync(join(cache, version), { recursive: true });
  // bsdtar reads zip files, and ships with macOS and Windows 10 and later. Windows needs its path:
  // Git Bash puts GNU tar first, which cannot read zip files or a drive letter.
  const tar = windows
    ? join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe")
    : "tar";
  execFileSync(tar, ["-xf", zip, "-C", join(cache, version)]);
  if (!windows) chmodSync(binary(version), 0o755);
  return binary(version);
}

export let backend: ChildProcess | null = null;
export let backendUrl = "";
export let adminEnv: Record<string, string> = {};
/**
 * The Convex CLI's environment: the local backend's URL and admin key, and never the dev
 * deployment (`bun run` loads .env.local, whose CONVEX_DEPLOYMENT the CLI would refuse beside them).
 */
export const cliEnv = () => {
  const { CONVEX_DEPLOYMENT: _dev, ...rest } = baseEnv();
  return { ...rest, ...adminEnv };
};
/** A project folder outside the repo for the Convex CLI, which writes .env.local where it runs. */
export const project = join(work, "project");

export async function startBackend(): Promise<void> {
  const binary = await backendBinary();
  const [port, sitePort] = [await freePort(), await freePort()];
  const instanceName = "prepair-e2e";
  const instanceSecret = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("hex");
  const adminKey = execFileSync(binary, [
    "keygen",
    "admin-key",
    "--instance-name",
    instanceName,
    "--instance-secret",
    instanceSecret,
  ])
    .toString()
    .trim();
  const data = join(work, "backend");
  mkdirSync(data);
  backend = spawn(
    binary,
    [
      "--port",
      String(port),
      "--site-proxy-port",
      String(sitePort),
      "--instance-name",
      instanceName,
      "--instance-secret",
      instanceSecret,
      "--local-storage",
      join(data, "storage"),
      "--disable-beacon",
      join(data, "db.sqlite3"),
    ],
    { stdio: "ignore", env: baseEnv() },
  );
  backendUrl = `http://127.0.0.1:${port}`;
  for (let i = 0; ; i++) {
    const up = await fetch(`${backendUrl}/version`).then(
      (r) => r.ok,
      () => false,
    );
    if (up) break;
    if (i > 100) throw new Error("The local backend did not start");
    await new Promise((r) => setTimeout(r, 200));
  }
  adminEnv = { CONVEX_SELF_HOSTED_URL: backendUrl, CONVEX_SELF_HOSTED_ADMIN_KEY: adminKey };
  mkdirSync(project);
  // convex/ is copied: the CLI cannot bundle an app (convex.config.ts) through a link. Its imports
  // of ../src resolve through a link. Junctions need no admin rights on Windows; elsewhere the
  // type is ignored.
  cpSync(join(root, "convex"), join(project, "convex"), { recursive: true });
  symlinkSync(join(root, "src"), join(project, "src"), "junction");
  symlinkSync(join(root, "node_modules"), join(project, "node_modules"), "junction");
  copyFileSync(join(root, "package.json"), join(project, "package.json"));
  // The deployment trusts the emulator's tokens for the test's client.
  convexCli(["env", "set", "WORKOS_CLIENT_ID", CLIENT_ID]);
  convexCli(["env", "set", "WORKOS_API_URL", workosUrl]);
  convexCli(["dev", "--once", "--codegen", "disable", "--typecheck", "disable"]);
}

/** Runs the Convex CLI in the project folder with Node, which needs no shell on any platform. */
export function convexCli(args: string[]): string {
  const cli = join(root, "node_modules", "convex", "bin", "main.js");
  return execFileSync(process.execPath, [cli, ...args], {
    cwd: project,
    env: cliEnv(),
    stdio: ["ignore", "pipe", "pipe"],
  }).toString();
}

/** Every row of a table, read with the admin key. Int64 fields (commitTs) arrive with an `n` suffix. */
export function table(name: string): Record<string, unknown>[] {
  const out = convexCli(["data", name, "--format", "jsonLines", "--limit", "10000"]);
  return out
    .split("\n")
    .filter((line) => line.startsWith("{"))
    .map((line) => JSON.parse(line.replace(/(:\s*)(-?\d+)n(?=[,}\]])/g, '$1"$2"')));
}

// ---------------------------------------------------------------------------------------------
// Cuttable TCP proxies for simulating offline devices

export interface TcpProxy {
  port: number;
  url: () => string;
  up: () => Promise<void>;
  down: () => Promise<void>;
}

export const proxies = new Set<TcpProxy>();

export async function createProxy(): Promise<TcpProxy> {
  const port = await freePort();
  let server: Server | null = null;
  const sockets = new Set<Socket>();
  const p: TcpProxy = {
    port,
    url: () => `http://127.0.0.1:${port}`,
    up() {
      const target = Number(new URL(backendUrl).port);
      server = createServer((client) => {
        const upstream = tcpConnect(target, "127.0.0.1");
        for (const socket of [client, upstream]) {
          sockets.add(socket);
          socket.on("close", () => sockets.delete(socket));
          socket.on("error", () => {
            client.destroy();
            upstream.destroy();
          });
        }
        client.pipe(upstream).pipe(client);
      });
      return new Promise((resolve) => server?.listen(port, "127.0.0.1", resolve));
    },
    down() {
      for (const socket of sockets) socket.destroy();
      const s = server;
      server = null;
      return new Promise((resolve) => (s ? s.close(() => resolve()) : resolve()));
    },
  };
  proxies.add(p);
  return p;
}

// ---------------------------------------------------------------------------------------------
// The players with windows

export interface Player {
  name: string;
  person: Person;
  character: "crab" | "turtle";
  userData: string;
  url: () => string;
  /** Folder name under notesDir when two Player instances share the same display name. */
  notesName?: string;
  /** Override OS hostname for deterministic device display names in session tests. */
  deviceName?: string;
  /** Skip seeding main-process local identity.json during launch (for explicit setup tests). */
  skipSeedIdentity?: boolean;
  /** Leave first-run setup to the test: nothing is seeded and launch waits on setup's first step. */
  firstRun?: boolean;
  app?: ElectronApplication;
  page?: Page;
}

export const notesDir = join(work, "notes");

/** Every app launched, so a failed test cannot leave one running. */
export const launched = new Set<ElectronApplication>();

/**
 * Launches a player's app with setup already done: this computer's name and character saved in
 * main (unless `skipSeedIdentity`) and setup marked complete, unless `firstRun`. It waits for
 * Today, or with `until: "window"` for any first screen (a ranked game or its result covers Today).
 */
export async function launch(
  player: Player,
  env: Record<string, string> = {},
  until: "today" | "window" = "today",
): Promise<Page> {
  const app = await _electron.launch({
    args: [root, `--user-data-dir=${player.userData}`, "--force-color-profile=srgb"],
    cwd: root,
    env: {
      ...baseEnv(),
      PREPAIR_BACKGROUND: "1",
      PREPAIR_NOTES_DIR: join(notesDir, player.notesName ?? player.name),
      PREPAIR_NOTES_DEBOUNCE_MS: "250",
      // Near the app's own 2.5 s: a live computer on a loaded machine can take over half a second
      // to answer, and one that misses the probe loses its session.
      PREPAIR_SESSION_PROBE_MS: "2000",
      PREPAIR_SESSION_HANDOFF_MS: "1800",
      ...(player.deviceName ? { PREPAIR_DEVICE_NAME: player.deviceName } : {}),
      PREPAIR_CONVEX_URL: player.url(),
      PREPAIR_WORKOS_API: workosUrl,
      PREPAIR_WORKOS_CLIENT_ID: CLIENT_ID,
      ...(leetcode ? { PREPAIR_LEETCODE_URL: leetcode.url } : {}),
      ...env,
    },
  });
  launched.add(app);
  const page = await app.firstWindow();
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0]?.setContentSize(1280, 800),
  );
  await page.waitForLoadState("domcontentloaded");
  if (player.firstRun) {
    await page.getByRole("heading", { level: 1, name: "Claude Code" }).waitFor();
    player.app = app;
    player.page = page;
    return page;
  }
  const profile = { setupComplete: true };
  const saved = await page.evaluate(() => localStorage.getItem("prepair.profile.v1"));
  if (!saved) {
    if (!player.skipSeedIdentity) {
      await page.evaluate((id) => window.prepair.updateAccount(id), {
        name: player.name,
        character: player.character,
      });
    }
    await page.evaluate(
      (p) => localStorage.setItem("prepair.profile.v1", JSON.stringify(p)),
      profile,
    );
    await page.reload();
  }
  if (until === "window") {
    await page.waitForSelector('[data-testid="game"], [data-testid="game-result"], h1');
  } else {
    await page.getByRole("heading", { level: 1, name: "Today" }).waitFor();
  }
  player.app = app;
  player.page = page;
  return page;
}

export function pageOf(player: Player): Page {
  if (!player.page) throw new Error(`${player.name} is not running`);
  return player.page;
}

export function appOf(player: Player): ElectronApplication {
  if (!player.app) throw new Error(`${player.name} is not running`);
  return player.app;
}

export async function quit(player: Player): Promise<void> {
  const app = player.app;
  delete player.app;
  delete player.page;
  if (app) {
    launched.delete(app);
    await app.close();
  }
}

/** Hard-kills only this player's Electron process by PID, simulating a crash without normal quit. */
export async function crashApp(player: Player): Promise<void> {
  const app = player.app;
  delete player.app;
  delete player.page;
  if (!app) return;
  launched.delete(app);
  const proc = app.process();
  const exited = new Promise<void>((resolve) => {
    if (proc.exitCode !== null || proc.signalCode !== null) {
      resolve();
      return;
    }
    proc.once("exit", () => resolve());
  });
  if (proc.pid) {
    try {
      // On Windows the process is a shell around Electron, so its whole tree has to go.
      if (process.platform === "win32") {
        execFileSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" });
      } else process.kill(proc.pid, "SIGKILL");
    } catch {
      // Already exited.
    }
  }
  await exited;
}

export const sessionStatus = (player: Player) =>
  pageOf(player).evaluate(() => window.prepair.getSessionStatus());

export async function untilSession(
  player: Player,
  check: (s: SessionStatus) => boolean,
  what: string,
  timeout = 30_000,
): Promise<SessionStatus> {
  const started = Date.now();
  for (;;) {
    const status = await sessionStatus(player);
    if (check(status)) return status;
    if (Date.now() - started > timeout) {
      throw new Error(
        `${player.name}: timed out waiting for session ${what}: ${JSON.stringify(status)}`,
      );
    }
    await new Promise((r) => setTimeout(r, 100));
  }
}

export async function takeOver(player: Player, timeout = 30_000): Promise<SessionStatus> {
  await pageOf(player).evaluate(() => window.prepair.takeOverSession());
  return untilSession(player, (s) => s.state === "active", "active after takeover", timeout);
}

/**
 * What the system browser does when the app opens the sign-in page: sign in `person` (the
 * emulator signs in whoever `login_hint` names, then redirects to the app's listener), come back
 * with someone else's `state`, or nothing at all.
 */
export type BrowserStandIn =
  { kind: "sign-in"; email: string } | { kind: "wrong-state"; email: string } | { kind: "nothing" };

export async function browser(player: Player, behaviour: BrowserStandIn): Promise<void> {
  await appOf(player).evaluate(({ shell }, b) => {
    shell.openExternal = async (url: string) => {
      if (b.kind === "nothing") return;
      const authorize = new URL(url);
      authorize.searchParams.set("login_hint", b.email);
      if (b.kind === "sign-in") {
        void fetch(authorize);
        return;
      }
      const redirect = await fetch(authorize, { redirect: "manual" });
      const callback = new URL(redirect.headers.get("location") ?? "");
      callback.searchParams.set("state", "not-the-one-the-app-made");
      void fetch(callback);
    };
  }, behaviour);
}

/** Signs a player's window in as `person` (by default the player's own account). */
export async function signIn(player: Player, person: Person = player.person): Promise<void> {
  await browser(player, { kind: "sign-in", email: email(person) });
  await pageOf(player).evaluate(() => window.prepair.signIn());
}

export const ladder = (player: Player) => pageOf(player).evaluate(() => window.prepair.getLadder());

/** Waits until the player's ladder snapshot passes the check. */
export async function untilLadder(
  player: Player,
  check: (s: LadderSnapshot) => boolean,
  what: string,
  timeout = 60_000,
): Promise<LadderSnapshot> {
  const started = Date.now();
  for (;;) {
    const snapshot = await ladder(player);
    if (check(snapshot)) return snapshot;
    if (Date.now() - started > timeout) {
      throw new Error(`${player.name}: timed out waiting for ${what}: ${JSON.stringify(snapshot)}`);
    }
    await new Promise((r) => setTimeout(r, 250));
  }
}

export const notesFolderOf = (player: Player) => join(notesDir, player.notesName ?? player.name);

export const notesSyncStatus = (player: Player) =>
  pageOf(player).evaluate(() => window.prepair.getNotesSyncStatus());

export async function untilNotesSync(
  player: Player,
  check: (s: NotesSyncStatus) => boolean,
  what: string,
  timeout = 60_000,
): Promise<NotesSyncStatus> {
  const started = Date.now();
  for (;;) {
    const status = await notesSyncStatus(player);
    if (check(status)) return status;
    if (Date.now() - started > timeout) {
      throw new Error(`${player.name}: timed out waiting for ${what}: ${JSON.stringify(status)}`);
    }
    await new Promise((r) => setTimeout(r, 200));
  }
}

export async function untilCondition(
  check: () => boolean | Promise<boolean>,
  what: string,
  timeout = 30_000,
): Promise<void> {
  const started = Date.now();
  for (;;) {
    if (await check()) return;
    if (Date.now() - started > timeout) throw new Error(`Timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 150));
  }
}

/** Starts the emulator, then the backend that trusts it. */
/** The LeetCode stub every player asks, from startCloud() on. */
export let leetcode: LeetcodeStub | null = null;

export async function startCloud(): Promise<void> {
  await startWorkos();
  await startBackend();
  leetcode = await startLeetcodeStub();
}

/** Closes every app, proxy, the backend and the emulator, and removes the scratch folder. */
export async function stopCloud(): Promise<void> {
  await Promise.all([...launched].map((app) => app.close().catch(() => undefined)));
  await Promise.all([...proxies].map((p) => p.down().catch(() => undefined)));
  const server = backend;
  if (server && server.exitCode === null && server.signalCode === null) {
    const gone = new Promise((resolve) => server.once("exit", resolve));
    server.kill();
    await gone;
  }
  await emulator?.close();
  await leetcode?.close();
  // Windows lets go of a closed program's files a moment later.
  rmSync(work, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
}
