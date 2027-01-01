// End-to-end test of the in-app updater (src/main/updates.ts and update-install.sh) on real
// packaged builds. Version 1.0.0 ("A") is installed in a temporary Applications folder and
// version 1.0.1 ("B") is served from a local server; both are built here, for this Mac's
// architecture only, with MAIN_VITE_UPDATE_FEED pointing at that server. The app runs with
// launchd's minimal environment, and its native dialogs are answered by a stub.
// Each scenario's update.log, the screenshots and result.json go to
// artifacts/update/<timestamp>/. Run with `bun run test:update` (about five minutes).
//
// Ways an update can fail, and the scenario that covers each:
// - The feed offers the same or an older version: nothing is downloaded and nothing offered.
// - The download's checksum is wrong: it is deleted, nothing is offered, A is untouched.
// - The connection drops mid-download: the same.
// - The folder holding the app is not writable: nothing is downloaded; the download page is
//   offered instead.
// - The app runs translocated or from the read-only DMG: the same, run from a mounted DMG.
// - The app is killed after the update is staged: nothing is installed, the next launch cleans up.
// - The old bundle cannot be moved aside at install time: the update is dropped and A relaunches.
// - The installer is killed mid-install, while copying the update next to the app (user data on
//   another volume makes that a slow copy): A stays, and the next launch removes the leftovers.
// - The sidebar's update button: it shows once an update is staged and stays after Later; in the
//   unwritable and read-only cases it leads to the download page; a staged update removed before
//   the click is dropped and the button goes, leaving A running; a double click installs once. A build
//   without an update feed shows no row (e2e/games.e2e.mts). A click during a recall match or a
//   ranked game cannot happen: the button is locked with the rest of the sidebar, and main refuses
//   it (installUpdate's guard); neither is driven here, as a packaged game needs Claude Code.
// Then the happy path: Later, then the update button's Restart replaces A with B in place and
// relaunches it as B, with no quarantine flag, and B opens again through Launch Services as Finder
// would open it.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  createReadStream,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { homedir, tmpdir, userInfo } from "node:os";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import type { MessageBoxOptions, MessageBoxReturnValue } from "electron";
import { _electron, chromium, type ElectronApplication } from "playwright-core";
import type { PrepairApi } from "../src/shared/ipc";

declare global {
  interface Window {
    readonly prepair: PrepairApi;
  }
  // Set in the app's main process by stubDialogs.
  var shownDialogs: Shown[] | undefined;
  var answerDialog: ((response: number) => void) | undefined;
  var openedUrls: string[] | undefined;
}

interface Shown {
  message: string;
  buttons: string[];
}

const root = join(import.meta.dirname, "..");
const artifactDir = join(
  root,
  "artifacts",
  "update",
  new Date().toISOString().replace(/[:.]/g, "-"),
);
const port = 47812;
const feedUrl = `http://127.0.0.1:${port}/latest.json`;
// The real path (/private/var, not /var): an app that relaunches itself, or that the installer
// relaunches, runs from its real path, and pids() must match those copies too.
const work = realpathSync(mkdtempSync(join(tmpdir(), "prepair-update-")));
const buildA = join(work, "build-a");
const feedDir = join(work, "feed");
// PREPAIR_UPDATE_TEST_APPS runs it in another folder, such as /Applications/prepair-update-test,
// to see whether macOS's App Management protection stops the swap there. It is deleted afterwards.
const apps = process.env.PREPAIR_UPDATE_TEST_APPS ?? join(work, "Applications");
const bundle = join(apps, "prepair.app");
const notesDir = join(work, "notes", "prepair");
let appA = "";
const results: Record<string, unknown> = {};

// --- The feed server -------------------------------------------------------------------------

interface Manifest {
  version: string;
  zip: string;
  sha512: string;
  size: number;
}
let real: Manifest;
let manifest: Manifest;
let truncate = false;
const requests: string[] = [];

const server = createServer((req, res) => {
  const name = new URL(req.url ?? "/", "http://localhost").pathname.slice(1);
  requests.push(name);
  if (name === "latest.json") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(manifest));
    return;
  }
  const path = join(feedDir, name);
  if (!name || !existsSync(path)) {
    res.writeHead(404).end();
    return;
  }
  const { size } = statSync(path);
  res.writeHead(200, { "content-length": size });
  if (truncate) {
    // Half the file, then the connection drops.
    createReadStream(path, { end: Math.floor(size / 2) })
      .on("end", () => res.destroy())
      .pipe(res, { end: false });
    return;
  }
  createReadStream(path).pipe(res);
});

// --- Helpers ---------------------------------------------------------------------------------

function run(command: string, args: string[], env: Record<string, string> = {}): string {
  return execFileSync(command, args, {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, ...env },
  });
}

async function until<T>(
  what: string,
  poll: () => T | undefined | false,
  timeout = 90_000,
): Promise<T> {
  const end = Date.now() + timeout;
  for (;;) {
    const value = poll();
    if (value !== undefined && value !== false) return value;
    if (Date.now() > end) assert.fail(`timed out waiting for ${what}`);
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

/** launchd's environment for a GUI app: no shell PATH. */
function finderEnv(): Record<string, string> {
  return {
    HOME: homedir(),
    USER: userInfo().username,
    LOGNAME: userInfo().username,
    SHELL: "/bin/zsh",
    TMPDIR: tmpdir(),
    PATH: "/usr/bin:/bin:/usr/sbin:/sbin",
    PREPAIR_BACKGROUND: "1",
    PREPAIR_NOTES_DIR: notesDir,
  };
}

function version(app: string): string {
  return run("plutil", [
    "-extract",
    "CFBundleShortVersionString",
    "raw",
    "-o",
    "-",
    join(app, "Contents", "Info.plist"),
  ]).trim();
}

/** A's bundle is where it was, whole, and still version 1.0.0. */
function assertAIntact(app = bundle): void {
  assert.equal(version(app), "1.0.0");
  run("codesign", ["--verify", "--deep", "--strict", app]);
}

function installA(): void {
  rmSync(apps, { recursive: true, force: true });
  mkdirSync(apps, { recursive: true });
  run("ditto", [appA, bundle]);
}

function updateLog(userData: string): string {
  const path = join(userData, "update.log");
  return existsSync(path) ? readFileSync(path, "utf8") : "";
}

function untilLog(userData: string, pattern: RegExp, timeout?: number): Promise<string> {
  return until(
    `update.log to match ${pattern}`,
    () => {
      const text = updateLog(userData);
      return pattern.test(text) ? text : undefined;
    },
    timeout,
  );
}

/** Each scenario's profile folder, so after() can keep every update.log, failed or not. */
const profiles = new Map<string, string>();

function profile(scenario: string, parent = work): string {
  const dir = join(parent, `profile-${scenario}`);
  mkdirSync(dir, { recursive: true });
  profiles.set(scenario, dir);
  return dir;
}

/**
 * Main processes of this test's own copy of the app: its executable starts the command line. The
 * test's copies live in its own folders, so the player's own prepair is never matched.
 */
function pids(app: string): number[] {
  const executable = join(app, "Contents", "MacOS", "prepair");
  const ps = execFileSync("ps", ["-axo", "pid=,command="], { encoding: "utf8" });
  return ps.split("\n").flatMap((line) => {
    const [, pid, command] = /^\s*(\d+) (.*)$/.exec(line) ?? [];
    return command === executable || command?.startsWith(`${executable} `) ? [Number(pid)] : [];
  });
}

function running(app: string): boolean {
  return pids(app).length > 0;
}

/** Stops this test's copy of the app by its pids, and waits for it to exit. */
async function stop(app: string): Promise<void> {
  for (const pid of pids(app)) process.kill(pid, "SIGTERM");
  await until("the app to exit", () => !running(app), 20_000);
}

/** Starts an app bundle with Playwright and replaces its message boxes with a stub. */
async function launch(app: string, userData: string): Promise<ElectronApplication> {
  const electron = await _electron.launch({
    executablePath: join(app, "Contents", "MacOS", "prepair"),
    args: [`--user-data-dir=${userData}`],
    env: finderEnv(),
  });
  await electron.evaluate(({ dialog }) => {
    const shown: Shown[] = [];
    const waiting: ((response: number) => void)[] = [];
    globalThis.shownDialogs = shown;
    globalThis.answerDialog = (response) => waiting.shift()?.(response);
    const stub = (options: MessageBoxOptions) =>
      new Promise<MessageBoxReturnValue>((resolve) => {
        shown.push({ message: options.message, buttons: options.buttons ?? [] });
        waiting.push((response) => resolve({ response, checkboxChecked: false }));
      });
    dialog.showMessageBox = stub as typeof dialog.showMessageBox;
  });
  // The download page is recorded, not opened.
  await electron.evaluate(({ shell }) => {
    const opened: string[] = [];
    globalThis.openedUrls = opened;
    shell.openExternal = async (url: string) => {
      opened.push(url);
    };
  });
  await (await electron.firstWindow()).waitForSelector("h1");
  return electron;
}

function dialogs(electron: ElectronApplication): Promise<Shown[]> {
  return electron.evaluate(() => globalThis.shownDialogs ?? []);
}

async function untilDialog(electron: ElectronApplication, message: RegExp): Promise<Shown> {
  const end = Date.now() + 90_000;
  for (;;) {
    const found = (await dialogs(electron)).find((shown) => message.test(shown.message));
    if (found) return found;
    if (Date.now() > end) assert.fail(`timed out waiting for a dialog matching ${message}`);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

function answer(electron: ElectronApplication, response: number): Promise<void> {
  return electron.evaluate((_, n) => globalThis.answerDialog?.(n), response);
}

/**
 * The sidebar's update button, once it shows in the given state. A new profile opens on Setup,
 * which has no sidebar, so setup is marked done first.
 */
async function updateButton(electron: ElectronApplication, state: "ready" | "download") {
  const page = await electron.firstWindow();
  if ((await page.getByRole("navigation", { name: "Main" }).count()) === 0) {
    await page.evaluate(() =>
      localStorage.setItem("prepair.profile.v1", JSON.stringify({ setupComplete: true })),
    );
    await page.reload();
    await page.getByRole("navigation", { name: "Main" }).waitFor();
  }
  const row = page.locator(`[data-testid="update-button"][data-state="${state}"]`);
  await row.waitFor({ timeout: 90_000 });
  return row;
}

/** Attaches to an app the test did not start, through the DevTools port in its profile. */
async function attach(userData: string, shot: string): Promise<string> {
  const portFile = join(userData, "DevToolsActivePort");
  const devtools = await until("the DevTools port", () =>
    existsSync(portFile) ? readFileSync(portFile, "utf8").split("\n")[0] || undefined : undefined,
  );
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${devtools}`);
  try {
    const context = browser.contexts()[0];
    assert.ok(context);
    const page = context.pages()[0] ?? (await context.waitForEvent("page"));
    await page.waitForSelector("h1");
    await page.screenshot({ path: join(artifactDir, shot) });
    return (await page.evaluate(() => window.prepair.getAppInfo())).version;
  } finally {
    await browser.close();
  }
}

/** Runs A in a scenario where the update must not install, and checks A afterwards. */
async function expectNoInstall(
  scenario: string,
  setup: { app?: string; pattern: RegExp; dialog?: RegExp; row?: boolean },
): Promise<void> {
  const userData = profile(scenario);
  const app = setup.app ?? bundle;
  const electron = await launch(app, userData);
  try {
    await untilLog(userData, setup.pattern);
    const shown = setup.dialog ? await untilDialog(electron, setup.dialog) : null;
    if (shown) await answer(electron, 1);
    if (!shown) assert.deepEqual(await dialogs(electron), []);
    if (setup.row) {
      // After Later, the button stays and leads to the download page.
      const row = await updateButton(electron, "download");
      assert.equal(await row.getAttribute("aria-label"), "Download prepair 1.0.1");
      await (await electron.firstWindow()).screenshot({
        path: join(artifactDir, `${scenario}-update-button.png`),
      });
      await row.click();
      let opened: string[] = [];
      for (const end = Date.now() + 10_000; opened.length === 0 && Date.now() < end; ) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        opened = await electron.evaluate(() => globalThis.openedUrls ?? []);
      }
      assert.equal(opened.length, 1, "the button opened the download page");
      assert.match(opened[0] ?? "", /\/releases\/latest$/);
    } else {
      assert.equal(
        await (await electron.firstWindow()).locator('[data-testid="update-button"]').count(),
        0,
      );
    }
    // A keeps working.
    assert.equal(await electron.evaluate(({ app }) => app.getVersion()), "1.0.0");
    await electron.close();
    assert.equal(existsSync(join(userData, "updates")), false, "no download is kept");
    assertAIntact(app);
    results[scenario] = { dialogs: shown ? [shown] : [] };
  } finally {
    await electron.close().catch(() => {});
  }
}

// --- Setup -----------------------------------------------------------------------------------

before(async () => {
  mkdirSync(artifactDir, { recursive: true });
  run("node_modules/.bin/electron-vite", ["build"], { MAIN_VITE_UPDATE_FEED: feedUrl });
  const arch = "--arm64";
  const builder = "node_modules/.bin/electron-builder";
  run(builder, [
    "--mac",
    "dir",
    arch,
    "-c.extraMetadata.version=1.0.0",
    `-c.directories.output=${buildA}`,
  ]);
  run(builder, [
    "--mac",
    "zip",
    arch,
    "-c.extraMetadata.version=1.0.1",
    `-c.directories.output=${feedDir}`,
  ]);
  run("bun", ["scripts/release/manifest.ts", feedDir]);
  real = JSON.parse(readFileSync(join(feedDir, "latest.json"), "utf8"));
  assert.equal(real.version, "1.0.1");
  const macDir = readdirSync(buildA).find((name) => name.startsWith("mac"));
  assert.ok(macDir, "electron-builder made an app folder");
  appA = join(buildA, macDir, "prepair.app");
  assert.equal(version(appA), "1.0.0");
  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
});

after(async () => {
  server.close();
  for (const [scenario, dir] of profiles) {
    writeFileSync(join(artifactDir, `${scenario}.update.log`), updateLog(dir));
  }
  for (const app of [bundle, join(work, "ro", "prepair.app")]) await stop(app).catch(() => {});
  for (const mount of [join(work, "ro"), join(work, "data")]) {
    try {
      execFileSync("hdiutil", ["detach", "-force", mount], { stdio: "ignore" });
    } catch {
      // Not mounted.
    }
  }
  writeFileSync(
    join(artifactDir, "result.json"),
    `${JSON.stringify({ feed: real, requests, results }, null, 2)}\n`,
  );
  if (existsSync(apps)) chmodSync(apps, 0o755);
  if (existsSync(bundle)) execFileSync("chflags", ["-R", "nouchg", bundle]);
  rmSync(apps, { recursive: true, force: true });
  rmSync(work, { recursive: true, force: true });
  console.log(`Artifacts: ${artifactDir}`);
});

// --- Scenarios -------------------------------------------------------------------------------

test("the same or an older version is not downloaded or offered", async () => {
  installA();
  for (const [scenario, v] of [
    ["same-version", "1.0.0"],
    ["older-version", "0.9.0"],
  ] as const) {
    manifest = { ...real, version: v };
    const before = requests.length;
    await expectNoInstall(scenario, { pattern: new RegExp(`up to date: 1\\.0\\.0, latest ${v}`) });
    assert.deepEqual(requests.slice(before), ["latest.json"]);
  }
});

test("a download with the wrong checksum is deleted and not offered", async () => {
  installA();
  manifest = { ...real, sha512: "0".repeat(128) };
  await expectNoInstall("bad-checksum", { pattern: /update check failed: .*checksum mismatch/ });
});

test("a download cut off half way is deleted and not offered", async () => {
  installA();
  manifest = real;
  truncate = true;
  try {
    await expectNoInstall("partial-download", {
      pattern: /update check failed: net::ERR_CONTENT_LENGTH_MISMATCH/,
    });
  } finally {
    truncate = false;
  }
});

test("without write access to the app's folder, the download page is offered", async () => {
  installA();
  manifest = real;
  chmodSync(apps, 0o555);
  try {
    await expectNoInstall("no-write-permission", {
      pattern: /1\.0\.1 available, but .* cannot be replaced/,
      dialog: /prepair 1\.0\.1 is available/,
      row: true,
    });
  } finally {
    chmodSync(apps, 0o755);
  }
});

test("running from the read-only DMG, the download page is offered", async () => {
  manifest = real;
  const dmg = join(work, "a.dmg");
  const mount = join(work, "ro");
  // The folder holding only prepair.app, so the volume holds it at its root like the real DMG.
  run("hdiutil", [
    "create",
    "-quiet",
    "-srcfolder",
    dirname(appA),
    "-volname",
    "prepair-update-test",
    "-format",
    "UDZO",
    dmg,
  ]);
  run("hdiutil", ["attach", "-quiet", "-readonly", "-nobrowse", "-mountpoint", mount, dmg]);
  try {
    await expectNoInstall("read-only-dmg", {
      app: join(mount, "prepair.app"),
      pattern: /1\.0\.1 available, but .*\/ro\/prepair\.app cannot be replaced/,
      dialog: /prepair 1\.0\.1 is available/,
      row: true,
    });
  } finally {
    run("hdiutil", ["detach", "-quiet", mount]);
  }
});

test("if the app is killed once the update is staged, nothing is installed", async () => {
  installA();
  manifest = real;
  const userData = profile("killed-after-staging");
  const electron = await launch(bundle, userData);
  await untilDialog(electron, /prepair 1\.0\.1 is ready/);
  assert.ok(existsSync(join(userData, "updates")), "the update is staged");
  electron.process().kill("SIGKILL");
  await until("A to exit", () => !running(bundle));
  assertAIntact();
  assert.doesNotMatch(updateLog(userData), /install:/);
  // The next launch removes the staged update and runs A.
  manifest = { ...real, version: "1.0.0" };
  const again = await launch(bundle, userData);
  await untilLog(userData, /started 1\.0\.0[^\n]*\n[\s\S]*started 1\.0\.0/);
  assert.equal(existsSync(join(userData, "updates")), false);
  await again.close();
  assertAIntact();
});

test("a staged update removed before the button is clicked is dropped, and A keeps running", async () => {
  installA();
  manifest = real;
  const userData = profile("staged-removed");
  const electron = await launch(bundle, userData);
  try {
    await untilDialog(electron, /prepair 1\.0\.1 is ready/);
    await answer(electron, 1);
    const row = await updateButton(electron, "ready");
    rmSync(join(userData, "updates"), { recursive: true, force: true });
    await row.click();
    await untilLog(userData, /the staged 1\.0\.1 has gone; dropped it/);
    await (await electron.firstWindow())
      .locator('[data-testid="update-button"]')
      .waitFor({ state: "detached" });
    assert.equal(await electron.evaluate(({ app }) => app.getVersion()), "1.0.0");
    manifest = { ...real, version: "1.0.0" };
  } finally {
    await electron.close().catch(() => {});
  }
  assert.doesNotMatch(updateLog(userData), /install:/);
  assertAIntact();
});

test("if the old bundle cannot be moved aside, the update is dropped and A relaunches", async () => {
  installA();
  manifest = real;
  const userData = profile("swap-fails");
  const electron = await launch(bundle, userData);
  const shown = await untilDialog(electron, /prepair 1\.0\.1 is ready/);
  // An immutable bundle cannot be renamed.
  execFileSync("chflags", ["uchg", bundle]);
  manifest = { ...real, version: "1.0.0" };
  rmSync(join(userData, "DevToolsActivePort"), { force: true });
  try {
    await answer(electron, 0);
    await untilLog(userData, /could not move the old app aside; kept it\n.*relaunching/);
    assert.equal(await attach(userData, "swap-fails-relaunched-a.png"), "1.0.0");
    await stop(bundle);
  } finally {
    execFileSync("chflags", ["nouchg", bundle]);
  }
  assertAIntact();
  assert.deepEqual(readdirSync(apps), ["prepair.app"], "no leftovers next to the app");
  results.swapFails = { dialogs: [shown] };
});

test("if the installer is killed while copying the update next to the app, A stays", async () => {
  installA();
  manifest = real;
  // User data on its own volume, so moving the staged update next to the app is a slow copy.
  const image = join(work, "data.sparseimage");
  const mount = join(work, "data");
  run("hdiutil", [
    "create",
    "-quiet",
    "-size",
    "2g",
    "-type",
    "SPARSE",
    "-fs",
    "APFS",
    "-volname",
    "prepair-update-data",
    image,
  ]);
  run("hdiutil", ["attach", "-quiet", "-nobrowse", "-mountpoint", mount, image]);
  try {
    const userData = profile("installer-killed", mount);
    const electron = await launch(bundle, userData);
    await untilDialog(electron, /prepair 1\.0\.1 is ready/);
    manifest = { ...real, version: "1.0.0" };
    await answer(electron, 0);
    const copying = join(apps, ".prepair-new.app");
    // Catch update-install.sh's `mv` while it copies the update across volumes, and kill the
    // installer's process group (it is detached, so its own group) with the copy half done.
    const group = await until(
      "the installer's copy to start",
      () => {
        const ps = execFileSync("ps", ["-axo", "pgid=,command="], { encoding: "utf8" });
        const line = ps.split("\n").find((l) => /\s(mv|cp)\s.*\.prepair-new\.app\s*$/.test(l));
        return line ? Number(line.trim().split(/\s+/)[0]) : undefined;
      },
      60_000,
    );
    process.kill(-group, "SIGKILL");
    assert.ok(existsSync(copying), "killed mid-copy");
    assert.equal(running(bundle), false, "nothing relaunched");
    assertAIntact();
    const again = await launch(bundle, userData);
    await untilLog(userData, /started 1\.0\.0[\s\S]*started 1\.0\.0/);
    assert.deepEqual(
      readdirSync(apps),
      ["prepair.app"],
      "the next launch removed the partial copy",
    );
    await again.close();
    assertAIntact();
  } finally {
    await stop(bundle).catch(() => {});
    // The profile goes with the volume.
    writeFileSync(
      join(artifactDir, "installer-killed.update.log"),
      updateLog(join(mount, "profile-installer-killed")),
    );
    profiles.delete("installer-killed");
    run("hdiutil", ["detach", "-quiet", "-force", mount]);
  }
});

test("the update button's Restart replaces A with B in place and relaunches it as B", async () => {
  installA();
  manifest = real;
  const userData = profile("happy-path");
  const electron = await launch(bundle, userData);
  const shown = await untilDialog(electron, /prepair 1\.0\.1 is ready/);
  assert.deepEqual(shown.buttons, ["Restart", "Later"]);
  await (await electron.firstWindow()).screenshot({
    path: join(artifactDir, "happy-1-a-before.png"),
  });
  // Later: the button stays at the foot of the sidebar, and restarts into the update.
  await answer(electron, 1);
  const row = await updateButton(electron, "ready");
  assert.equal(await row.getAttribute("aria-label"), "Restart to update to 1.0.1");
  await (await electron.firstWindow()).screenshot({
    path: join(artifactDir, "happy-2-update-button.png"),
  });
  rmSync(join(userData, "DevToolsActivePort"), { force: true });
  // A double click installs once.
  await row.dblclick({ noWaitAfter: true }).catch(() => {});
  await untilLog(userData, /install: installed[^\n]*\n.*relaunching/);
  assert.equal(
    updateLog(userData).match(/restarting into 1\.0\.1 from the sidebar/g)?.length,
    1,
    "a double click restarted once",
  );
  assert.equal(await attach(userData, "happy-3-b-relaunched.png"), "1.0.1");
  await untilLog(userData, /started 1\.0\.1/);

  assert.equal(version(bundle), "1.0.1");
  run("codesign", ["--verify", "--deep", "--strict", bundle]);
  const xattrs = run("xattr", ["-r", bundle]);
  assert.doesNotMatch(xattrs, /com\.apple\.quarantine/, "the update carries no quarantine flag");
  assert.deepEqual(readdirSync(apps), ["prepair.app"], "no leftovers next to the app");
  assert.equal(existsSync(join(userData, "updates")), false);
  await stop(bundle);

  // B opens through Launch Services, the way Finder opens it, with no Gatekeeper prompt: a
  // blocked app never starts.
  rmSync(join(userData, "DevToolsActivePort"), { force: true });
  run("open", [
    "-n",
    "-g",
    "--env",
    "PREPAIR_BACKGROUND=1",
    "--env",
    "PREPAIR_NO_UPDATES=1",
    "--env",
    `PREPAIR_NOTES_DIR=${notesDir}`,
    bundle,
    "--args",
    `--user-data-dir=${userData}`,
    "--remote-debugging-port=0",
  ]);
  assert.equal(await attach(userData, "happy-4-b-opened-by-launch-services.png"), "1.0.1");
  await stop(bundle);
  let spctl: string;
  try {
    spctl = run("spctl", ["--assess", "-vv", "--type", "exec", bundle]);
  } catch (error) {
    spctl = String((error as { stderr?: string }).stderr ?? error);
  }
  copyFileSync(join(feedDir, "latest.json"), join(artifactDir, "latest.json"));
  results.happyPath = {
    dialogs: [shown],
    installedVersion: version(bundle),
    quarantineFlags: xattrs.split("\n").filter((line) => line.includes("quarantine")),
    spctl: spctl.trim(),
  };
});
