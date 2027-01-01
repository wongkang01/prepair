// End-to-end test of the built app through its window, using the player's own `claude` login.
// It goes through first-run setup, visits every sidebar screen, the Hash Tracking subconcept
// page and a system design subconcept page (outline, locks, rows opened in the split view, no
// drill answers shown before an attempt), plays every Hash Tracking drill through the drill
// engine (a wrong then a right answer for trace, predict and code, and a code run
// stopped in an endless loop) until the recall match opens and the notes nudge shows, plays a
// system design table, multiple-choice and form question right and wrong, and a written
// exercise right, checks that completion survives a restart, checks navigation (history, restored
// scroll and track, the rail, the app menu), drives the right sidebar's notes and threads over
// a notes folder in a temp directory (PREPAIR_NOTES_DIR), works the assistant's input box, picks
// its model, stops, copies and rewinds its replies, asks it a question in
// Learn answered from a seeded note (which it must cite) and verifies switching to Practice
// resets the thread under hints-only rules, then plays one real recall match in the content pane,
// closed book, to a graded result. Real sessions spend subscription quota: one match, ten short
// assistant replies and the judge's marking of free-text drill answers per run.
// Screenshots, the match transcript and the assistant transcript go to
// artifacts/e2e-app/<timestamp>/.
//
// Ways the notes and sidebar can fail, and the test that covers each:
// - A path escapes the notes folder (../, absolute, a symlink): "notes folder: generated around
//   the player's files, and no path leaves it".
// - Start-up generation overwrites a player's file: the same test.
// - Unsaved edits are lost on a tab switch, on an external change, or when the app closes; the
//   echo of the app's own save clobbers typing: "note edits save ..." and "the app saves ...".
// - A link in a note or a reply navigates the window: "a note renders ..." and the assistant
//   test.
// - A thread leaks across a phase change: the assistant test.
// - The sidebar is reachable during a match: the match test.
// - The assistant's input box does not grow, grows without end, loses its draft on a tab switch, or
//   Enter sends while an input method composes: "Cmd T ..." and "the input box ...".
// - A picked model or effort is not used, kept or refused when Claude Code does not offer it; "@"
//   or "/" cannot be used by keyboard, or the model does not learn what was picked: "the input
//   box ...".
// - Stop loses what was said or ends the thread; a copy is not the message's own text; a rewound
//   message is still known to the model: "a reply is stopped ...".
// - Cmd T inside a textarea types a "t" or is lost, or N and T act without the menu:
//   "Cmd T and the new-tab menu ...".
//
// Ways the split sidebar can fail, all in "notes and chat show together ...":
// - A pane is missing, too small or on the wrong side at a narrow or a wide sidebar, or the
//   sidebar squeezes the page out of a small window, or forgets its width there.
// - Turning it on, moving the divider, a flip of the arrangement or a tab change in one pane loses
//   the other's draft, scroll or focus.
// - A tab opens in the wrong pane, or a note cited in the chat hides the chat.
// - Closing the last tab of a kind leaves an empty pane, or a new one does not bring it back.
// - The divider ignores the keyboard, its minimum or a double-click, or names the wrong
//   orientation.
// - The split or its share is forgotten on restart.
//
// Ways the note editor can fail ("a note is edited while it is formatted ..." unless named):
// - The file is not the Markdown as typed: formatting leaks into it, a line break or a symbol
//   is lost, or Windows line breaks turn into others.
// - Text being typed is not formatted, or symbols show away from the cursor or not at it.
// - Enter does not continue a list, or an empty item does not end it.
// - A task box does not toggle, or toggles another line.
// - Undo or redo does nothing, or undo takes back an edit made outside the app.
// - An outside edit does not arrive, or moves the cursor.
// - A table stays Markdown, or cannot be entered by keyboard.
// - A Cmd click does not open a link, or a plain click does.
// - Code shows uncoloured, or Copy gives other text than the code: the same test, in the editor
//   and the read view.
//
// Ways Settings can fail, and the test that covers each ("Settings: ..." unless named):
// - It does not open from the sidebar, or Esc or the close button leave it open.
// - A name or character edited there does not reach this computer's identity.json or the sidebar.
// - A LeetCode username is not kept on this computer, a failed or slow LeetCode loses it, the
//   result line is wrong, or a malformed name is saved. LeetCode is a local stub
//   (e2e/leetcode-stub.mts); the renderer never asks it, main does.
// - The profile folder setting leaks into or out of the app's own environment: the app is
//   started with a stray CLAUDE_CONFIG_DIR that must be ignored (setup still sees the signed-in
//   default), and choosing a folder must not change the app's own process.env.
// - Choosing a folder does not re-run detection, or a folder where Claude Code is signed out
//   still reads ready; the sidebar does not mark the problem.
// - A folder that does not exist is accepted; a chosen folder deleted later is recreated by
//   Claude Code or still used from the cache.
// - Use default does not go back to the signed-in default.
// - Settings opens during a recall match: the match test.
//
// Ways the review of a recall match can fail, all in the match test:
// - It misses a question, or pairs an answer with another question or another mark.
// - A wrong answer shows no feedback or no correct answer.
// - Review answers does not open, a row does not open its question, or there is no way back.
//
// Ways the drill layout can fail, and the test that covers each ("one question at a time ..."):
// - An item with a program shows all its questions, or none; the question sits low in the pane
//   with a gap under the program instead of straight under it.
// - A program longer than the pane pushes the question or Submit off screen, in a normal or a
//   short window, or scrolls the page instead of itself.
// - Enter in a one-line box does not move to the next question or leaves the cursor behind; Enter
//   on the last question submits; a number does not open its question.
// - A number does not show its question answered, or its mark once there is a result; the count
//   of blank questions is wrong or stays after a result.
// - A result does not open the first question not right, or trying again does not go back to the
//   first.
// - A one-line answer is not on its question's row, or an output box starts taller than a row.
// - Read first does not collapse, starts open once everything in it is read (or collapsed before),
//   or forgets the player's toggle.
// - The game and due screens, which show items the same way, lose their layout: e2e/games.e2e.mts
//   screenshots each of them.
//
// Ways What's new can fail, and the test that covers each ("what's new ..."):
// - It shows on a fresh install ("first-run setup"), or never after an update from an older
//   profile (one from 0.2.0 stored no last seen version), or misses release lines skipped between
//   launches.
// - It shows after a patch update, which stays in its release line (0.2.1 to 0.2.2).
// - It shows again once closed, or does not close with Done or Esc.
// - Back and Next do not walk the steps in order, oldest version first.
// - An action leads nowhere: it shows when there is nothing to do, or does not close the
//   walkthrough and go there.
// - It opens over setup, a recall match, a ranked game, due work or the active-computer cover
//   instead of waiting. Notes queue only at launch, and Settings is locked during a match and due
//   work, so those two cannot be open under it; setup not done is a fresh install, which sees
//   none ("first-run setup"). A game resumed at launch is in e2e/games.e2e.mts and the cover in
//   e2e/account.e2e.mts.
// - It cannot be opened again from Settings.
//
// Runs under Node's test runner, not Bun: Playwright's Electron launch hangs under Bun.
// Run with `bun run test:e2e:app`, which builds first.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { _electron, type ElectronApplication, type Locator, type Page } from "playwright-core";
import type { Answer, OutcomeAnswer, PrepairApi } from "../src/shared/ipc";
import type { PlayedAnswers } from "./answers";
import { type LeetcodeStub, startLeetcodeStub } from "./leetcode-stub.mts";

declare global {
  interface Window {
    /** The app's preload API, called from page.evaluate. */
    readonly prepair: PrepairApi;
  }
}

const root = join(import.meta.dirname, "..");
const artifactDir = join(
  root,
  "artifacts",
  "e2e-app",
  new Date().toISOString().replace(/[:.]/g, "-"),
);
// A fresh profile, so first-run setup shows and the player's real app data is untouched.
const userDataDir = mkdtempSync(join(tmpdir(), "prepair-e2e-"));
const playerName = "Ada";
// Claude Code profile folders: one the app inherits in its environment and must ignore, and one
// the player chooses in Settings. Neither is signed in.
const claudeParent = mkdtempSync(join(tmpdir(), "prepair-e2e-claude-"));
const strayClaudeDir = join(claudeParent, "inherited");
const chosenClaudeDir = join(claudeParent, "chosen");
let leetcode: LeetcodeStub;

// The notes folder, named as the real one is, and a folder outside it that must stay unreachable.
const notesParent = mkdtempSync(join(tmpdir(), "prepair-e2e-notes-"));
const notesDir = join(notesParent, "prepair");
const outsideDir = join(notesParent, "outside");
const notePath = "dsa/arrays/hash-tracking.md";
// The player's own Hash Tracking note and root index, written before the first launch.
const seededFrontmatter = `---
type: Concept
title: Hash Tracking
tags:
  - prepair
  - mine
timestamp: 2026-01-02T10:00:00+00:00
---
`;
const seededBody = `
# Hash Tracking

My mnemonic for this pattern is "lantern ledger": the set is a ledger of every value already seen.

- [x] Contains Duplicate
- [ ] Intersection of Two Arrays

| Structure | Lookup |
| --- | --- |
| set | O(1) average |
| list | O(n) |

\`\`\`python
seen = set()
\`\`\`

Links: [Big-O](../efficiency/big-o-from-code-structure.md), [gone](gone.md), [site](https://example.com/), [file](file:///etc/hosts), [up](../../../outside/secret.md).
`;
const seededIndex = "# My own index\n\nThe app must not touch this.\n";

function seedNotes(): void {
  mkdirSync(join(notesDir, "dsa", "arrays"), { recursive: true });
  writeFileSync(join(notesDir, notePath), seededFrontmatter + seededBody);
  writeFileSync(join(notesDir, "index.md"), seededIndex);
  mkdirSync(outsideDir);
  writeFileSync(join(outsideDir, "secret.md"), "secret\n");
  // A junction on Windows, where a symlink needs developer mode; elsewhere the type is ignored.
  symlinkSync(outsideDir, join(notesDir, "escape"), "junction");
}

const HASH_TRACKING = "dsa.arrays.hash-tracking";
const REQUEST_LIFECYCLE = "system-design.networking-fundamentals.request-lifecycle";
const BIG_O = "dsa.efficiency.big-o-from-code-structure";
const BINARY_SEARCH = "dsa.searching-and-sorting.binary-search-basics";

/**
 * The player's attempt log before the first launch: a passed recall match on each subconcept
 * whose practice section the tests open.
 */
function seedMasteries(): void {
  const attempts = [BINARY_SEARCH, BIG_O, REQUEST_LIFECYCLE].map((subconceptId, i) => ({
    id: `e2e-mastery-${i}`,
    at: Date.now(),
    subconceptId,
    contentVersion: "e2e",
    kind: "recall",
    percent: 100,
    voided: false,
  }));
  writeFileSync(
    join(userDataDir, "ladder-attempts.jsonl"),
    attempts.map((a) => `${JSON.stringify(a)}\n`).join(""),
  );
}

function disk(path: string): string {
  return readFileSync(join(notesDir, path), "utf8");
}

// A competent player. The answers cannot see the questions, so each covers the ground an
// examiner for Hash Tracking tends to probe, in roughly the order it probes it.
const answers = [
  'A set. The statement asks "have I seen this value before?" once per element, which is a membership question, and a set answers it in O(1) on average. Words like "appears twice", "contains duplicate" or "appears in both" are the trigger.',
  "A set hashes x to find its bucket and only compares with the few keys there, so a lookup is O(1) on average. A list compares x with every element in turn, O(n). The O(1) is average, not worst case: many collisions degrade it. The set also costs O(n) extra space.",
  "For each x: if x is in seen, return True; otherwise add x. The check must come before the add, or every element finds itself and the function returns True on [1, 2, 3]. Returning at the first repeat exits early.",
  "For the ids in exactly one of two lists I build a set from each and take the symmetric difference, `set(a) ^ set(b)`, so each id comes out once, and an id found in both lists is left out however often it repeats. If duplicates had to be kept, a set would lose multiplicity, so I would use a Counter instead.",
  "Brute force compares every pair, O(n^2) time and O(1) space. Sorting and comparing neighbours is O(n log n) time with little extra space, which I would pick when memory is tight or the input is already sorted. Hashing is O(n) average time and O(n) space.",
  "A set is not enough when I need counts or positions: counts need a Counter, positions need a dict from value to index. Keys must be hashable, so a tuple can go in a set but a list cannot. Edge cases: empty input and a single element return False.",
];

let app: ElectronApplication;
let page: Page;
let shot = 0;

/** Starts the app on the test profile. `env` adds to or overrides the test's environment. */
async function launch(env: Record<string, string> = {}): Promise<Page> {
  app = await _electron.launch({
    // sRGB screenshots, so their colours compare directly with the mock's.
    args: [root, `--user-data-dir=${userDataDir}`, "--force-color-profile=srgb"],
    cwd: root,
    env: {
      ...process.env,
      PREPAIR_BACKGROUND: "1",
      PREPAIR_NOTES_DIR: notesDir,
      PREPAIR_LEETCODE_URL: leetcode.url,
      CLAUDE_CONFIG_DIR: strayClaudeDir,
      ...env,
    },
  });
  const window = await app.firstWindow();
  // The mocks were captured at 1280 by 800.
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0]?.setContentSize(1280, 800),
  );
  await window.waitForLoadState("domcontentloaded");
  return window;
}

/** Saves a numbered screenshot of the whole window. */
async function capture(name: string): Promise<void> {
  shot += 1;
  // Large character art decodes after layout; wait so it is in the picture.
  await page.waitForFunction(() => [...document.images].every((img) => img.complete));
  await page.screenshot({
    path: join(artifactDir, `${String(shot).padStart(2, "0")}-${name}.png`),
  });
}

async function heading(name: string): Promise<void> {
  await page.getByRole("heading", { level: 1, name, exact: true }).waitFor();
}

const sidebar = () => page.getByRole("complementary", { name: "Sidebar" });
const sideTabs = () => sidebar().getByRole("tab");

/** Opens the right sidebar if it is closed. */
async function openSidebar(): Promise<void> {
  const open = sidebar().getByRole("button", { name: "Open sidebar" });
  if (await open.count()) await open.click();
  await sidebar().getByRole("tablist").waitFor();
}

/** Closes every tab, which closes the sidebar, then opens it on the page's default tabs. */
async function resetSidebar(): Promise<void> {
  await openSidebar();
  while (await sideTabs().count()) {
    await sidebar()
      .getByRole("button", { name: /^Close .* tab$/ })
      .first()
      .click();
  }
  await openSidebar();
}

async function tabNames(): Promise<string[]> {
  return (await sideTabs().allTextContents()).map((t) => t.trim());
}

async function selectedTab(): Promise<string> {
  return (
    (await sidebar().locator('[role="tab"][aria-selected="true"]').textContent()) ?? ""
  ).trim();
}

/** Records what the window copies from here on, and leaves this computer's clipboard alone. */
async function recordCopies(): Promise<() => Promise<string[]>> {
  const copies = await page.evaluateHandle(() => {
    const copied: string[] = [];
    navigator.clipboard.writeText = async (text) => void copied.push(text);
    return copied;
  });
  return () => copies.jsonValue();
}

/** Polls until check passes, so the test waits on the disk and on debounced saves. */
async function until(
  what: string,
  check: () => boolean | Promise<boolean>,
  timeout = 5000,
): Promise<void> {
  const end = Date.now() + timeout;
  while (!(await check())) {
    if (Date.now() > end) assert.fail(`timed out waiting for ${what}`);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

/** Waits for the open note's saved indicator to read the given state. */
async function savedState(state: "Saved" | "Unsaved"): Promise<void> {
  const shown = sidebar().getByTestId("note-saved");
  await until(`the note to be ${state}`, async () => (await shown.textContent()) === state);
}

/** Asks the open thread one question and returns its full reply once it has finished. */
async function ask(question: string): Promise<string> {
  const assistant = sidebar();
  const replies = assistant.locator('[data-role="assistant"]');
  const before = await replies.count();
  await assistant.getByLabel("Ask the assistant").fill(question);
  await assistant.getByRole("button", { name: "Send" }).click();
  await assistant
    .locator('[data-state="ready"], [data-state="failed"]')
    .waitFor({ timeout: 180_000 });
  // A new reply, and the panel ready for the next question.
  await page.waitForFunction(
    (n) => document.querySelectorAll('[data-role="assistant"]').length > n,
    before,
  );
  if (await assistant.getByTestId("assistant-error").count()) {
    assert.fail(
      (await assistant.getByTestId("assistant-error").textContent()) ?? "assistant failed",
    );
  }
  return (await replies.last().textContent()) ?? "";
}

const assistantLog: string[] = [];

async function nav(name: string): Promise<void> {
  await page.getByRole("navigation", { name: "Main" }).getByRole("button", { name }).click();
  await heading(name);
}

before(async () => {
  mkdirSync(artifactDir, { recursive: true });
  mkdirSync(strayClaudeDir);
  mkdirSync(chosenClaudeDir);
  seedNotes();
  seedMasteries();
  leetcode = await startLeetcodeStub();
  page = await launch();
});

after(async () => {
  await app?.close();
  await leetcode?.close();
  rmSync(userDataDir, { recursive: true, force: true });
  rmSync(notesParent, { recursive: true, force: true });
  rmSync(claudeParent, { recursive: true, force: true });
  console.log(`Artifacts: ${artifactDir}`);
});

test("first-run setup", async () => {
  await heading("Claude Code");
  // Detection is real: wait until it has reported a signed-in install.
  await page.getByText("Signed in", { exact: true }).waitFor({ timeout: 30_000 });
  await capture("setup-claude-code");
  await page.getByRole("button", { name: "Next" }).click();

  await heading("Pick a character");
  await page.getByRole("radio", { name: "Crab" }).click();
  await page.getByLabel("Display name").fill(playerName);
  await capture("setup-character");
  await page.getByRole("button", { name: "Next" }).click();

  await heading("Pair with a friend");
  await capture("setup-pair");
  await page.getByRole("button", { name: "Next" }).click();

  await heading("Placement");
  await capture("setup-placement");
  await page.getByRole("button", { name: "Skip placement" }).click();

  await heading("Today");
  const sidebar = page.getByRole("navigation", { name: "Main" });
  await sidebar.getByText(playerName, { exact: true }).waitFor();
  // Claude Code is ready, so Settings carries no problem mark.
  await sidebar.getByRole("button", { name: "Settings", exact: true }).waitFor();
  assert.equal(await sidebar.getByTestId("settings-problem").count(), 0);
  // Skipping declined placement in both tracks, for good.
  const ranked = await page.evaluate(() => window.prepair.getRanked());
  assert.equal(ranked.tracks.dsa.placement, null);
  assert.equal(ranked.tracks["system-design"].placement, null);
  // A fresh install sees no What's new: it has seen this version.
  const version = (await page.evaluate(() => window.prepair.getAppInfo())).version;
  await until("this version to be seen", async () => (await whatsNewSeen()) === version);
  assert.equal(await whatsNew().count(), 0);
});

const whatsNew = () => page.getByTestId("whats-new");
const whatsNewSeen = () =>
  page.evaluate(() => {
    const raw = localStorage.getItem("prepair.whatsNew.v1");
    return raw === null ? undefined : (JSON.parse(raw) as { seen: string | null }).seen;
  });

/** Every step's release line and title, oldest first, from the notes file (src/shared/whats-new.ts). */
function notesUpTo(version: string): { version: string; title: string }[] {
  const script = `import { notesBetween } from "./src/shared/whats-new.ts";
console.log(JSON.stringify(notesBetween(null, ${JSON.stringify(version)}).flatMap((n) => n.steps.map((s) => ({ version: n.version, title: s.title })))));`;
  return JSON.parse(execFileSync("bun", ["-e", script], { cwd: root }).toString());
}

/** The step on screen: "<version>/<title>". */
async function walkStep(): Promise<string> {
  const version = /What's new in (\S+)/.exec((await whatsNew().locator("h2").textContent()) ?? "");
  return `${version?.[1]}/${await whatsNew().locator("h3").textContent()}`;
}

/** Moves the walkthrough to a step with Back or Next. */
async function walkTo(steps: string[], target: string): Promise<void> {
  const to = steps.indexOf(target);
  assert.ok(to >= 0, `a step ${target}`);
  for (let at = steps.indexOf(await walkStep()); at !== to; at += at < to ? 1 : -1) {
    await whatsNew()
      .getByRole("button", { name: at < to ? "Next" : "Back" })
      .click();
  }
  assert.equal(await walkStep(), target);
}

test("what's new: after an update from a 0.2.0 profile, closed for good, and from Settings", async () => {
  const version = (await page.evaluate(() => window.prepair.getAppInfo())).version;
  const steps = notesUpTo(version).map((s) => `${s.version}/${s.title}`);
  assert.ok(steps.length > 0, `notes up to ${version}`);
  // A profile from 0.2.0: setup done and no last seen version. Every release line's steps show,
  // oldest first, with Back and Next.
  await page.evaluate(() => localStorage.removeItem("prepair.whatsNew.v1"));
  await page.reload();
  await whatsNew().waitFor();
  assert.equal(await walkStep(), steps[0]);
  assert.match((await whatsNew().textContent()) ?? "", new RegExp(`1 of ${steps.length}`));
  await capture("whats-new-first-step");
  const seen: string[] = [await walkStep()];
  for (let i = 1; i < steps.length; i++) {
    await whatsNew().getByRole("button", { name: "Next" }).click();
    seen.push(await walkStep());
  }
  assert.deepEqual(seen, steps);
  await whatsNew().getByRole("button", { name: "Back" }).click();
  assert.equal(await walkStep(), steps.at(-2) ?? steps[0]);
  await whatsNew().getByRole("button", { name: "Next" }).click();
  assert.equal(
    await whatsNew().getByRole("button", { name: "Back" }).isDisabled(),
    steps.length < 2,
  );
  // Placement was declined in setup, so no step offers it.
  assert.equal(await whatsNew().getByRole("button", { name: "Play placement" }).count(), 0);
  await whatsNew().getByRole("button", { name: "Done" }).click();
  await whatsNew().waitFor({ state: "detached" });
  assert.equal(await whatsNewSeen(), version);
  await page.reload();
  await heading("Today");
  await page.waitForTimeout(1000);
  assert.equal(await whatsNew().count(), 0, "not again once closed");

  // A patch update: the last version seen is another one of this release line. Nothing shows,
  // and this version is seen.
  const line = version.split(".").slice(0, 2).join(".");
  await page.evaluate(
    (seen) => localStorage.setItem("prepair.whatsNew.v1", JSON.stringify({ seen })),
    `${line}.0`,
  );
  await page.reload();
  await heading("Today");
  await until("this version to be seen", async () => (await whatsNewSeen()) === version);
  assert.equal(await whatsNew().count(), 0, "not after a patch update");

  // Release lines skipped since the last version seen all show; Esc closes it for good too.
  await page.evaluate(() =>
    localStorage.setItem("prepair.whatsNew.v1", JSON.stringify({ seen: "0.1.0" })),
  );
  await page.reload();
  await whatsNew().waitFor();
  assert.equal(await walkStep(), steps[0]);
  await page.keyboard.press("Escape");
  await whatsNew().waitFor({ state: "detached" });
  assert.equal(await whatsNewSeen(), version);

  // From Settings: every release line's notes, opened on the newest line's first step. An action
  // closes it and goes there.
  await settingsEntry().click();
  await settings().getByRole("button", { name: "Open", exact: true }).click();
  await settings().waitFor({ state: "detached" });
  await whatsNew().waitFor();
  assert.equal(
    await walkStep(),
    steps.find((s) => s.startsWith(`${line}/`)),
  );
  await capture("whats-new-from-settings");
  await walkTo(steps, "0.2/Settings");
  await whatsNew().getByRole("button", { name: "Open Settings" }).click();
  await whatsNew().waitFor({ state: "detached" });
  await settings().getByRole("heading", { name: "LeetCode" }).waitFor();
  await page.keyboard.press("Escape");
  await settings().waitFor({ state: "detached" });
  await settingsEntry().click();
  await settings().getByRole("button", { name: "Open", exact: true }).click();
  await walkTo(steps, "0.2/Due work");
  await whatsNew().getByRole("button", { name: "Open Today" }).click();
  await whatsNew().waitFor({ state: "detached" });
  await heading("Today");
});

test("every sidebar screen, and no reload in the app menu", async () => {
  await capture("today");
  await nav("Ladder");
  await capture("ladder");
  await page.getByRole("button", { name: "System design" }).click();
  await capture("ladder-system-design");
  await page.getByRole("button", { name: "DSA", exact: true }).click();
  await nav("Pair");
  await capture("pair");
  // Exactly one sidebar entry is current at a time.
  assert.equal(await page.locator('nav [aria-current="page"]').count(), 1);

  // The app menu has no reload: Cmd+R must not wipe a running match.
  const items = await app.evaluate(({ Menu }) => {
    const found: { role: string; accelerator: string }[] = [];
    const walk = (menu: import("electron").Menu | null) => {
      for (const item of menu?.items ?? []) {
        found.push({ role: String(item.role ?? ""), accelerator: String(item.accelerator ?? "") });
        walk(item.submenu ?? null);
      }
    };
    walk(Menu.getApplicationMenu());
    return found;
  });
  assert.ok(items.length > 0, "the app sets its own menu");
  for (const item of items) {
    assert.doesNotMatch(item.role, /reload/i);
    assert.doesNotMatch(item.accelerator, /^(CmdOrCtrl|CommandOrControl|Cmd|Command)\+R$/i);
    // Cmd+T belongs to the sidebar's new-tab menu.
    assert.doesNotMatch(item.accelerator, /^(CmdOrCtrl|CommandOrControl|Cmd|Command)\+T$/i);
  }
});

const settings = () => page.getByRole("dialog", { name: "Settings" });
const settingsEntry = () =>
  page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: /^Settings/ });

/** Opens Settings from the sidebar on a section. */
async function openSettingsOn(section: "Profile" | "LeetCode" | "Claude Code"): Promise<void> {
  if (!(await settings().count())) await settingsEntry().click();
  await settings()
    .getByRole("navigation", { name: "Settings sections" })
    .getByRole("button", { name: section })
    .click();
  await settings().getByRole("heading", { name: section }).waitFor();
}

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(join(userDataDir, file), "utf8"));
}

/** Waits for the Claude Code section's status to read `text`. */
async function claudeState(text: string): Promise<void> {
  const shown = settings().getByTestId("claude-state");
  await until(
    `Claude Code to read "${text}"`,
    async () => (await shown.textContent()) === text,
    30_000,
  );
}

/** Makes the next native folder picker in main return `dir`. */
async function pickFolder(dir: string): Promise<void> {
  await app.evaluate(({ dialog }, picked) => {
    dialog.showOpenDialog = (async () => ({ canceled: false, filePaths: [picked] })) as never;
  }, dir);
}

test("Settings: opens from the sidebar and closes with Esc or its button", async () => {
  await settingsEntry().click();
  await settings().getByRole("heading", { name: "Profile" }).waitFor();
  assert.equal(await settings().getByLabel("Display name").inputValue(), playerName);
  await capture("settings-profile");
  await page.keyboard.press("Escape");
  await settings().waitFor({ state: "detached" });
  await settingsEntry().click();
  await settings().getByRole("button", { name: "Close settings" }).click();
  await settings().waitFor({ state: "detached" });
});

test("Settings: name and character are edited there, for this computer", async () => {
  await openSettingsOn("Profile");
  const sidebarNav = page.getByRole("navigation", { name: "Main" });
  await settings().getByLabel("Display name").fill("Ada Lovelace");
  await settings().getByRole("radio", { name: "Turtle" }).check();
  await settings().getByRole("button", { name: "Save profile" }).click();
  await sidebarNav.getByText("Ada Lovelace", { exact: true }).waitFor();
  await settings().getByText("Saved", { exact: true }).waitFor();
  assert.deepEqual(readJson("identity.json"), { name: "Ada Lovelace", character: "turtle" });
  // Back as the rest of the suite expects.
  await settings().getByLabel("Display name").fill(playerName);
  await settings().getByRole("radio", { name: "Crab" }).check();
  await settings().getByRole("button", { name: "Save profile" }).click();
  await sidebarNav.getByText(playerName, { exact: true }).waitFor();
  assert.deepEqual(readJson("identity.json"), { name: playerName, character: "crab" });
});

test("Settings: a LeetCode username is kept on this computer and checked by main", async () => {
  await openSettingsOn("LeetCode");
  const field = settings().getByLabel("LeetCode username");
  const save = settings().getByRole("button", { name: "Save", exact: true });
  const line = settings().getByTestId("leetcode-line");
  const says = (text: string, timeout = 5000) =>
    until(
      `the LeetCode line to say "${text}"`,
      async () => (await line.textContent()) === text,
      timeout,
    );

  await field.fill("ada_l");
  await save.click();
  await says("Found ada_l: 70 solved, 40 easy, 25 medium, 5 hard.");
  await capture("settings-leetcode");
  assert.deepEqual(readJson("leetcode.json"), { username: "ada_l" });

  await field.fill("nobody_here");
  await save.click();
  await says("LeetCode has no user nobody_here.");
  assert.deepEqual(readJson("leetcode.json"), { username: "nobody_here" });

  // LeetCode never answers: the line says so after the app gives up, and the name is kept.
  await field.fill("slow_one");
  await save.click();
  await says("Could not reach LeetCode. The name is saved.", 20_000);
  assert.deepEqual(readJson("leetcode.json"), { username: "slow_one" });

  // A malformed name is refused and nothing is asked or saved.
  const asked = leetcode.asked.length;
  await field.fill("two words");
  await save.click();
  await says("Letters, digits, _, - and . only, up to 40.");
  assert.equal(leetcode.asked.length, asked);
  assert.deepEqual(readJson("leetcode.json"), { username: "slow_one" });

  // Saved for good: it is there again on reopening.
  await field.fill("ada_l");
  await save.click();
  await says("Found ada_l: 70 solved, 40 easy, 25 medium, 5 hard.");
  await page.keyboard.press("Escape");
  await openSettingsOn("LeetCode");
  assert.equal(await field.inputValue(), "ada_l");
  assert.deepEqual(leetcode.asked, ["ada_l", "nobody_here", "slow_one", "ada_l"]);
});

test("Settings: the Claude Code profile folder is chosen, refused when missing, and reset", async () => {
  await openSettingsOn("Claude Code");
  // The inherited CLAUDE_CONFIG_DIR is ignored: the default folder is in use, and signed in.
  await claudeState("Claude Code ready");
  const folder = settings().getByTestId("claude-folder");
  const folderShows = (dir: string) =>
    until(`the folder row to show ${dir}`, async () => (await folder.textContent()) === dir);
  await folderShows(join(homedir(), ".claude"));
  assert.notEqual(await settings().getByTestId("claude-account").textContent(), "Not signed in");
  await capture("settings-claude-code");

  // A folder where Claude Code is signed out: detection runs at once and says so.
  await pickFolder(chosenClaudeDir);
  await settings().getByRole("button", { name: "Choose" }).click();
  await claudeState("Claude Code signed out");
  await folderShows(chosenClaudeDir);
  assert.equal(await settings().getByTestId("claude-account").textContent(), "Not signed in");
  // Signing in must happen in that folder, so the command names it.
  await settings().getByText(`CLAUDE_CONFIG_DIR="${chosenClaudeDir}" claude auth login`).waitFor();
  await page.getByRole("navigation", { name: "Main" }).getByTestId("settings-problem").waitFor();
  assert.deepEqual(readJson("claude-folder.json"), { configDir: chosenClaudeDir });
  // The setting goes to the Claude Code processes only, never into the app's own environment.
  assert.equal(await app.evaluate(() => process.env.CLAUDE_CONFIG_DIR), strayClaudeDir);
  await capture("settings-claude-code-signed-out");

  // A folder that does not exist is refused, and the setting stays.
  await pickFolder(join(claudeParent, "not-there"));
  await settings().getByRole("button", { name: "Choose" }).click();
  await settings().getByRole("alert").filter({ hasText: "That folder does not exist." }).waitFor();
  assert.deepEqual(readJson("claude-folder.json"), { configDir: chosenClaudeDir });

  // The chosen folder disappears: detection says so and Claude Code does not make it again.
  rmSync(chosenClaudeDir, { recursive: true, force: true });
  await settings().getByRole("button", { name: "Recheck" }).click();
  await claudeState("Claude Code profile folder missing");
  assert.equal(existsSync(chosenClaudeDir), false);
  await settings().getByText(`${chosenClaudeDir} no longer exists`).waitFor();

  // Use default: back to the signed-in default at once.
  await settings().getByRole("button", { name: "Use default" }).click();
  await claudeState("Claude Code ready");
  await folderShows(join(homedir(), ".claude"));
  assert.deepEqual(readJson("claude-folder.json"), { configDir: null });
  assert.equal(await page.getByTestId("settings-problem").count(), 0);
  await page.keyboard.press("Escape");
  await settings().waitFor({ state: "detached" });
});

test("subconcepts of earlier tiers and other subconcepts of the current tier open", async () => {
  await nav("Ladder");
  // Silver is below the player's rank; Binary Search Basics is a mastered Gold subconcept.
  for (const name of ["Inheritance and Polymorphism", "Binary Search Basics"]) {
    await page.getByRole("button", { name }).click();
    await heading(name);
    await page.getByRole("button", { name: "Previous page" }).click();
    await heading("Ladder");
  }
  // Tiers above the player's rank list no subconcepts.
  assert.equal(await page.getByRole("button", { name: "Recursion Fundamentals" }).count(), 0);
});

/** A section's name, matched whole. */
const sectionName = (name: string) => page.locator(".name", { hasText: new RegExp(`^${name}$`) });
/** The overview's header button of a section. */
const sectionHead = (name: string) =>
  page.locator(".outline .ohead").filter({ has: sectionName(name) });
/** The overview's rows of a section, while it is unfolded. */
const sectionRows = (name: string) =>
  page
    .locator(".outline .osec")
    .filter({ has: sectionName(name) })
    .locator(".orow");
/** An overview row, by the start of its title. */
const overviewRow = (title: string) => page.locator(".outline .orow", { hasText: title });
/** The split view's outline, which folds to its "All sections" link on a narrow pane. */
const splitOutline = () => page.getByRole("navigation", { name: "Sections" });

/** Unfolds an overview section if it is folded. */
async function expand(name: string): Promise<void> {
  if ((await sectionHead(name).getAttribute("aria-expanded")) === "false") {
    await sectionHead(name).click();
  }
}

/** Opens a subconcept from the DSA or system design ladder. */
async function openSubconcept(name: string, track: "DSA" | "System design" = "DSA") {
  await nav("Ladder");
  await page.getByRole("button", { name: track, exact: true }).click();
  await page.getByRole("button", { name: new RegExp(name) }).click();
  await heading(name);
}

/**
 * Text a drill page must never show: recorded answers, explanations, why a wrong solution is
 * wrong, why a problem is in the set, and lines of reference solutions that the starter lacks.
 */
function secretsOf(file: string): string[] {
  const source = readFileSync(join(root, file), "utf8");
  const quoted = (text: string, key = "") =>
    [...text.matchAll(new RegExp(`${key}\\s*(["'])((?:\\\\.|(?!\\1).)+)\\1`, "g"))].map(
      (m) => m[2] ?? "",
    );
  const keyed = quoted(source, String.raw`\b(?:answer|why|reason|level4|belowLevel4|wrongIdea):`);
  // System design answer tables keep their recorded answers in each row's cells.
  const cells = [...source.matchAll(/cells: \{([\s\S]*?)\}/g)].flatMap((m) =>
    quoted(m[1] ?? "", ":"),
  );
  const explanations = [...source.matchAll(/explanation: \[([\s\S]*?)\],/g)].flatMap((m) =>
    quoted(m[1] ?? ""),
  );
  const blocks = (key: string) =>
    [...source.matchAll(new RegExp(`${key}: py\`([\\s\\S]*?)\``, "g"))].flatMap((m) =>
      (m[1] ?? "").split("\n").map((line) => line.trim()),
    );
  const shown = new Set([...blocks("starter"), ...blocks("program")]);
  const reference = blocks("reference").filter((line) => line.length >= 15 && !shown.has(line));
  return (
    [...keyed, ...cells, ...explanations, ...reference]
      .map((text) => text.replaceAll("`", "").replace(/\\(.)/g, "$1"))
      // Short labels, can rightly appear elsewhere.
      .filter((text) => text.length >= 12 && text.split(" ").length >= 4)
  );
}

/** Walks every drill of the open subconcept with Next, checking that none shows a secret. */
async function drillPagesKeepSecrets(file: string): Promise<number> {
  const secrets = secretsOf(file);
  assert.ok(secrets.length > 20, `found the secrets of ${file}`);
  await expand("Drills");
  const first = sectionRows("Drills").first();
  await first.click();
  let pages = 0;
  for (;;) {
    const meta = (await page.locator(".imeta").textContent()) ?? "";
    if (!((await page.locator(".imeta .where").textContent()) ?? "").startsWith("Drills,")) break;
    pages += 1;
    // Every question of a stepped drill, one after another.
    let text = await page.locator(".ipane").innerText();
    for (const number of await page.locator(".ipane [data-step]").all()) {
      await number.click();
      text += await page.locator(".ipane").innerText();
    }
    // A choice column offers every answer it uses as an option to pick: those are public.
    const offered = new Set(
      (await page.locator(".ipane select option").allTextContents()).map((o) =>
        o.replaceAll("`", ""),
      ),
    );
    for (const secret of secrets.filter((s) => !offered.has(s))) {
      assert.ok(!text.includes(secret), `a drill page shows "${secret}"`);
    }
    const next = page.getByRole("button", { name: "Next", exact: true });
    // The last drill has no next row while the recall match is locked.
    if (await next.isDisabled()) break;
    await next.click();
    await page.waitForFunction((m) => document.querySelector(".imeta")?.textContent !== m, meta);
  }
  return pages;
}

/** Where the stem, the question under it and Submit are, and how far the page is scrolled. */
async function stemLayout() {
  return page.evaluate(() => {
    const rect = (el: Element | null | undefined) => {
      const r = el?.getBoundingClientRect();
      return r ? { top: r.top, bottom: r.bottom, height: r.height } : null;
    };
    const drill = document.querySelector('[data-testid="drill"]');
    const stem = drill?.querySelector('[data-testid="stem"]');
    return {
      window: window.innerHeight,
      stem: rect(stem),
      stemCut: stem ? stem.scrollHeight - stem.clientHeight : -1,
      qs: rect(drill?.querySelector('[data-testid="questions"]')),
      box: rect(drill?.querySelector(".part .tin")),
      foot: rect(drill?.querySelector('[data-testid="drill-foot"]')),
      mainScroll: document.querySelector("main")?.scrollTop ?? -1,
    };
  });
}

/** Opens a question of a stepped item (a trace or predict) by its number; other items have none. */
async function showStep(id: string): Promise<void> {
  const number = drill().locator(`[data-step="${id}"]`);
  if (await number.count()) await number.click();
}

/** Opens the first question among `numbers` whose page shows `wanted`. */
async function showStepWith(numbers: string, wanted: ReturnType<Page["locator"]>): Promise<void> {
  for (const number of await drill().locator(numbers).all()) {
    await number.click();
    if (await wanted.count()) return;
  }
  assert.fail(`no question among ${numbers} shows it`);
}

test("one question at a time under the program, and Read first folds", async () => {
  await openSubconcept("Values, Operators and Conditionals");
  await openRef("drills/assign-and-branch");
  const readFirst = page.getByTestId("read-first");
  const toggle = readFirst.getByRole("button", { name: /^Read first/ });
  // Nothing in it is read yet, but the program needs the height, so Read first starts folded: one
  // line with its count.
  assert.equal(await readFirst.getAttribute("data-open"), "false");
  await toggle.click();
  assert.equal(await readFirst.getAttribute("data-open"), "true");
  await capture("drill-read-first-open");
  await toggle.click();
  assert.equal(await readFirst.getAttribute("data-open"), "false");
  assert.match((await readFirst.textContent()) ?? "", /^Read first\d+ of \d+ read$/);
  // The player's toggle is kept when they come back to the drill.
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Previous", exact: true }).click();
  await drill().getByTestId("stem").waitFor();
  assert.equal(await readFirst.getAttribute("data-open"), "false");

  // One question shows, the first, straight under the program; each of the six has a number.
  await drill().getByTestId("stem").waitFor();
  const nav = drill().getByTestId("question-nav");
  const numbers = nav.locator("[data-step]");
  const current = () => nav.locator('[aria-current="step"]').getAttribute("data-step");
  const blank = () => nav.getByTestId("blank-count").textContent();
  assert.equal(await numbers.count(), 6);
  assert.equal(await drill().locator('[data-part^="checkpoint-"]').count(), 1);
  assert.equal(await current(), "checkpoint-1");
  assert.equal(await blank(), "6 blank");
  const before = await stemLayout();
  assert.ok(before.stem && before.qs && before.box && before.foot);
  assert.ok(before.qs.top - before.stem.bottom <= 16, JSON.stringify(before));
  // A one-line answer is on its question's row, one row high.
  const question = await drill().locator(".part > p").boundingBox();
  assert.ok(
    question &&
      Math.abs(question.y + question.height / 2 - (before.box.top + before.box.height / 2)) < 12,
  );
  assert.ok(before.box.height <= 34);
  await capture("drill-one-question");

  // Enter in a one-line box opens the next question with the cursor in its box.
  await drill().getByLabel("Value 1").fill("3");
  await page.keyboard.press("Enter");
  await until("the cursor in the second box", () =>
    page.evaluate(() => document.activeElement?.getAttribute("aria-label") === "Value 2"),
  );
  assert.equal(await current(), "checkpoint-2");
  assert.equal(await numbers.nth(0).getAttribute("data-answered"), "");
  assert.equal(await numbers.nth(1).getAttribute("data-answered"), null);
  assert.equal(await blank(), "5 blank");
  await drill().getByLabel("Value 2").fill("10");

  // A number opens its question. Enter on the last one goes nowhere and submits nothing.
  await numbers.last().click();
  assert.equal(await current(), "checkpoint-6");
  await drill().locator(".part .tin").press("Control+Enter");
  assert.equal(await current(), "checkpoint-6");
  assert.equal(await page.getByTestId("drill-score").count(), 0);

  // A result opens the first question not right (the third); the numbers carry the marks, and
  // nothing moved the page or the program.
  await page.getByTestId("drill-foot").getByRole("button", { name: "Submit" }).click();
  await page.getByTestId("drill-score").waitFor();
  await until("the third question to open", async () => (await current()) === "checkpoint-3");
  assert.equal(await numbers.nth(0).getAttribute("data-mark"), "right");
  assert.notEqual(await numbers.nth(2).getAttribute("data-mark"), "right");
  assert.equal(await nav.getByTestId("blank-count").count(), 0);
  await drill().locator('[data-part="checkpoint-3"] .pmark').waitFor();
  const marked = await stemLayout();
  assert.equal(marked.mainScroll, 0);
  assert.equal(marked.stem?.top, before.stem.top, "the program did not move");
  await capture("drill-one-question-marked");

  // Trying again goes back to the first question.
  await page.getByTestId("drill-foot").getByRole("button", { name: "Try again" }).click();
  await until("the first question to open", async () => (await current()) === "checkpoint-1");

  // The shortest window (the minimum height): the program scrolls inside itself if it must, and
  // the question, its box and Submit stay on screen without the page scrolling.
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0]?.setContentSize(1280, 680),
  );
  await until("the window to shrink", async () => (await stemLayout()).window === 680);
  const short = await stemLayout();
  assert.ok(short.stem && short.qs && short.box && short.foot);
  assert.ok(short.stem.top >= 0 && short.stem.height >= 80, JSON.stringify(short));
  assert.ok(short.box.bottom <= short.window, "the box is on screen");
  assert.ok(short.foot.bottom <= short.window, "Submit is on screen");
  assert.equal(short.mainScroll, 0);
  await capture("drill-one-question-short-window");
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0]?.setContentSize(1280, 800),
  );
  await until("the window to grow back", async () => (await stemLayout()).window === 800);
});

test("a system design subconcept: outline, lessons marked read, and a drill's inputs", async () => {
  await openSubconcept("REST Resource Design", "System design");
  for (const name of ["Learn", "Drills", "Recall match", "Question set", "Review"]) {
    await sectionHead(name).waitFor();
  }
  // Lessons come from the primer, one per paragraph, titled by its first sentence. The system
  // view has no drawing yet, so Learn has no step-through.
  await overviewRow("A REST API exposes the things in a system, not the actions").waitFor();
  assert.equal(await page.locator(".outline .orow .kind", { hasText: "visual" }).count(), 0);
  // A new subconcept: the question set and review wait for the recall match.
  assert.match(
    (await sectionHead("Recall match").textContent()) ?? "",
    /opens when drills are done/,
  );
  assert.match(
    (await sectionHead("Question set").textContent()) ?? "",
    /opens after the recall match/,
  );
  assert.equal(await overviewRow("Unlabelled review").isDisabled(), true);
  await capture("subconcept-system-design");

  // Marking every Learn row read finishes Learn and nudges the player to update their notes.
  await readLessons();
  assert.match((await sectionHead("Learn").textContent()) ?? "", /100%/);
  await capture("subconcept-system-design-learn-done");
  await page.getByRole("button", { name: "Later" }).click();
  assert.equal(await page.getByRole("status").filter({ hasText: "Learn is done." }).count(), 0);

  // A drill shows its prompt and an answer table to fill, without the recorded cells.
  const pages = await drillPagesKeepSecrets(
    "src/content/subconcepts/system-design/gold/rest-resource-design.ts",
  );
  assert.ok(pages >= 4, `${pages} drill pages`);
  await overviewRowInSplit("Ten requests against a library API");
  await page.locator(".atable th", { hasText: "Status" }).waitFor();
  assert.ok((await drill().locator(".atable select, .atable .tin").count()) >= 10);
});

/** Marks every Learn row of the open overview read, which finishes Learn. */
async function readLessons(): Promise<void> {
  const rows = await sectionRows("Learn").count();
  await sectionRows("Learn").first().click();
  for (let i = 0; i < rows; i++) {
    await page.locator(".imeta .where", { hasText: `Learn, ${i + 1} of ${rows}` }).waitFor();
    await page.getByRole("button", { name: "Mark as read" }).click();
    await page.locator(".ifoot", { hasText: "Read" }).waitFor();
    if (i < rows - 1) await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await splitOutline().getByRole("button", { name: "All sections" }).click();
  await page.getByRole("status").filter({ hasText: "Learn is done." }).waitFor();
}

/** Opens a row from the split view's outline. */
async function overviewRowInSplit(title: string): Promise<void> {
  await splitOutline().locator(".srow", { hasText: title }).click();
  await page.locator(".ititle", { hasText: title }).waitFor();
}

test("subconcept overview: progress, locked sections and collapsing", async () => {
  await openSubconcept("Hash Tracking");
  // Nothing is done in this fresh profile, so the first lesson is next.
  assert.equal(await sectionHead("Learn").getAttribute("aria-expanded"), "true");
  assert.match((await sectionHead("Learn").textContent()) ?? "", /0 of \d+.*0%/);
  await sectionRows("Learn").first().getByText("Continue").waitFor();
  await readLessons();
  await page.getByRole("button", { name: "Later" }).click();
  // With the lessons read, Learn is finished and folded. No drill has an attempt in the log, so
  // Drills is open at 0%, its first row is next, and the recall match waits for it.
  assert.equal(await sectionHead("Learn").getAttribute("aria-expanded"), "false");
  assert.equal(await sectionHead("Drills").getAttribute("aria-expanded"), "true");
  assert.match((await sectionHead("Drills").textContent()) ?? "", /0 of \d+.*0%/);
  await sectionRows("Drills").first().getByText("Continue").waitFor();
  // Locked sections still list their rows, dimmed and closed, and say what opens them.
  assert.match(
    (await sectionHead("Recall match").textContent()) ?? "",
    /opens when drills are done/,
  );
  assert.equal(await overviewRow("Closed book").isDisabled(), true);
  assert.match((await sectionHead("LeetCode").textContent()) ?? "", /opens after the recall match/);
  assert.match((await sectionHead("Review").textContent()) ?? "", /opens after LeetCode/);
  assert.equal(await overviewRow("217. Contains Duplicate").isDisabled(), true);
  assert.equal(await overviewRow("Rewrite a solution from memory").isDisabled(), true);
  assert.match((await page.locator("header.page").textContent()) ?? "", /\d+ of \d+ done/);
  await capture("subconcept-overview");

  // A section header folds and unfolds its rows.
  await sectionHead("LeetCode").click();
  assert.equal(await sectionHead("LeetCode").getAttribute("aria-expanded"), "false");
  assert.equal(await overviewRow("217. Contains Duplicate").count(), 0);
  await sectionHead("LeetCode").click();
  await overviewRow("217. Contains Duplicate").waitFor();
  // Every drill in the content file has a row.
  assert.ok(drills() > 0, "the content file has drills");
  assert.equal(await sectionRows("Drills").count(), drills());
  await sectionHead("Drills").click();
  assert.equal(await sectionHead("Drills").getAttribute("aria-expanded"), "false");
  await sectionHead("Drills").click();
});

test("subconcept rows open in a split view: lesson, step-through, drill, problem", async () => {
  await openSubconcept("Hash Tracking");
  await expand("Learn");
  await overviewRow("A set stores values").click();
  // The split view: the page's outline beside the lesson, under the same page heading.
  await heading("Hash Tracking");
  await page.getByRole("heading", { level: 2, name: /^A set stores values/ }).waitFor();
  await splitOutline().getByRole("button", { name: "All sections" }).waitFor();
  assert.match(
    (await splitOutline().locator('.srow[aria-current="page"] .title').textContent()) ?? "",
    /^A set stores values/,
  );
  await page.locator(".ifoot", { hasText: "Read" }).waitFor();
  await capture("subconcept-lesson");

  // The step-through stays a Learn row, moved by the player only.
  await overviewRowInSplit("Step through");
  const counter = page.getByTestId("frame-counter");
  const first = await counter.textContent();
  assert.match(first ?? "", /^1 \/ \d+$/);
  const total = Number(first?.split("/")[1]);
  assert.equal(await page.getByRole("button", { name: "Back", exact: true }).isDisabled(), true);
  for (let i = 1; i < total; i++) await page.getByRole("button", { name: "Forward" }).click();
  assert.equal(await counter.textContent(), `${total} / ${total}`);
  assert.equal(await page.getByRole("button", { name: "Forward" }).isDisabled(), true);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await capture("subconcept-step-through");

  // Each row is a history entry: back goes to the lesson, then to the overview.
  await page.getByRole("button", { name: "Previous page" }).click();
  await page.getByRole("heading", { level: 2, name: /^A set stores values/ }).waitFor();
  await page.getByRole("button", { name: "Previous page" }).click();
  await sectionHead("Recall match").waitFor();
  assert.equal(await splitOutline().count(), 0);

  // A drill opens on what to read first, folded since every lesson in it is read, then its
  // prompt, numbered code and its questions one at a time, each with an empty input.
  await expand("Drills");
  await overviewRow("first_repeat on").click();
  const readFirst = page.getByTestId("read-first");
  await readFirst.getByText("Read first").waitFor();
  assert.equal(await readFirst.getAttribute("data-open"), "false");
  assert.match((await readFirst.textContent()) ?? "", /^Read first(\d+) of \1 read$/);
  await readFirst.getByRole("button", { name: /^Read first/ }).click();
  await readFirst.getByRole("link", { name: "Python tutorial: Data Structures" }).waitFor();
  assert.ok((await readFirst.getByRole("button").count()) >= 2, "the drill links a lesson");
  await drill().locator(".listing", { hasText: "def first_repeat(nums):" }).waitFor();
  const numbers = drill().locator("[data-step]");
  assert.equal(await numbers.count(), 4);
  for (const number of await numbers.all()) {
    await number.click();
    assert.equal(await drill().locator(".tin").count(), 1);
    assert.equal(await drill().locator(".tin").inputValue(), "");
  }
  await drill().getByRole("button", { name: "Submit" }).waitFor();
  await capture("subconcept-drill");
  // A lesson link in the strip opens the lesson.
  await readFirst.locator(".rfbody").getByRole("button").first().click();
  await page.locator(".imeta", { hasText: /^Learn,/ }).waitFor();
  await page.getByRole("button", { name: "Previous page" }).click();

  // No drill page shows a recorded answer, an explanation or a reference solution.
  await splitOutline().getByRole("button", { name: "All sections" }).click();
  const pages = await drillPagesKeepSecrets("src/content/subconcepts/dsa/gold/hash-tracking.ts");
  assert.equal(pages, drills());

  // A mastered subconcept has its LeetCode set open: a problem opens with its link.
  await openSubconcept("Binary Search Basics");
  assert.doesNotMatch((await sectionHead("LeetCode").textContent()) ?? "", /opens/);
  await expand("LeetCode");
  await page
    .locator(".outline .orow")
    .filter({ hasText: /^\d+\. / })
    .first()
    .click();
  await page.getByRole("link", { name: "Open on LeetCode" }).waitFor();
  assert.match(
    (await page.getByRole("link", { name: "Open on LeetCode" }).getAttribute("href")) ?? "",
    /^https:\/\/leetcode\.com\/problems\//,
  );
  await capture("subconcept-problem");
});

/**
 * How many drills the Hash Tracking content file has. Drills are the only entries with a drill
 * type at this indent, so counting them keeps the test in step with the content.
 */
function drills(): number {
  const content = readFileSync(
    join(root, "src/content/subconcepts/dsa/gold/hash-tracking.ts"),
    "utf8",
  );
  return content.match(/^ {6}type: "(trace|predict|implement)",$/gm)?.length ?? 0;
}

test("the split view folds its outline away when the pane is too narrow", async () => {
  await openSubconcept("Hash Tracking");
  await expand("Drills");
  await overviewRow("missing(expected, got)").click();
  const drillsHead = splitOutline().locator(".shead", { hasText: "Drills" });
  // 1280 wide with the sidebar closed: outline and drill side by side.
  assert.equal(await drillsHead.isVisible(), true);
  const resize = (width: number) =>
    app.evaluate(
      ({ BrowserWindow }, w) => BrowserWindow.getAllWindows()[0]?.setContentSize(w, 800),
      width,
    );
  await resize(1000);
  await until("the outline to fold", async () => !(await drillsHead.isVisible()));
  // Only the way back to all sections stays.
  assert.equal(
    await splitOutline().getByRole("button", { name: "All sections" }).isVisible(),
    true,
  );
  await capture("subconcept-split-narrow");
  await resize(1280);
  await until("the outline to unfold", () => drillsHead.isVisible());
  // The open sidebar takes the room too.
  await openSidebar();
  await until(
    "the outline to fold beside the sidebar",
    async () => !(await drillsHead.isVisible()),
  );
  await capture("subconcept-split-sidebar");
  await sidebar().getByRole("button", { name: "Close sidebar" }).click();
});

// ---------------------------------------------------------------------------------------------
// Playing drills, exercises and questions through the window

const VALUES = "dsa.values-and-control-flow.values-types-and-operators";
const TRAVERSAL = "dsa.linked-lists.traversal-and-deletion";

/**
 * One right and one wrong answer per item, built from the content's recorded answers by
 * e2e/answers.ts under Bun, which can load content files. The page never sees them: the test
 * types them in as a player would.
 */
const played: Record<string, PlayedAnswers> = JSON.parse(
  execFileSync(
    "bun",
    ["e2e/answers.ts", HASH_TRACKING, REQUEST_LIFECYCLE, BIG_O, BINARY_SEARCH, VALUES, TRAVERSAL],
    { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  ),
);

function answersFor(subconceptId: string, ref: string): PlayedAnswers[string] {
  const found = played[subconceptId]?.[ref];
  assert.ok(found, `answers for ${subconceptId} ${ref}`);
  return found;
}

/** The open drill pane. */
const drill = () => page.getByTestId("drill");

/** Opens a drill, exercise or question row from the overview by its engine ref. */
async function openRef(ref: string): Promise<void> {
  const all = splitOutline().getByRole("button", { name: "All sections" });
  if (await all.count()) await all.click();
  const folded = page.locator('.outline .ohead[aria-expanded="false"]');
  while (await folded.count()) await folded.first().click();
  await page.locator(`.outline .orow[data-ref="${ref}"]`).click();
  await page.locator(`[data-testid="drill"][data-ref="${ref}"]`).waitFor();
}

async function fillOutcome(part: ReturnType<Page["locator"]>, outcome: OutcomeAnswer) {
  await part
    .getByRole("radio", {
      name: outcome.kind === "prints" ? "Runs to the end" : "Raises an exception",
    })
    .check();
  if (outcome.kind === "raises") await part.getByLabel(/: exception$/).fill(outcome.exception);
  await part.getByLabel(/: output$/).fill(outcome.stdout);
}

/** Types an answer into the open pane's inputs, as the player would. */
async function fillAnswer(answer: Answer): Promise<void> {
  const part = (id: string) => drill().locator(`[data-part="${id}"]`);
  switch (answer.kind) {
    case "trace":
      for (const [i, text] of answer.checkpoints.entries()) {
        await showStep(`checkpoint-${i + 1}`);
        await part(`checkpoint-${i + 1}`)
          .locator(".tin")
          .fill(text);
      }
      return;
    case "predict":
      if (answer.outcome) {
        await showStep("outcome");
        await fillOutcome(part("outcome"), answer.outcome);
      }
      for (const [i, followUp] of answer.followUps.entries()) {
        const p = part(`follow-up-${i + 1}`);
        if (!followUp) continue;
        await showStep(`follow-up-${i + 1}`);
        if (followUp.kind !== "edit") {
          await fillOutcome(p, followUp);
          continue;
        }
        if (followUp.file) await p.locator("select").selectOption(followUp.file);
        await p.getByLabel(/: line$/).fill(String(followUp.line));
        await p.getByLabel(/: new line$/).fill(followUp.replacement);
      }
      return;
    case "code":
      if (typeof answer.program === "string") {
        await drill().getByLabel("Code", { exact: true }).fill(answer.program);
        return;
      }
      for (const file of answer.program) {
        await drill().getByRole("tab", { name: file.path }).click();
        await drill().getByLabel(`Code, ${file.path}`).fill(file.code);
      }
      return;
    case "table":
      for (const [r, row] of answer.rows.entries()) {
        for (const [column, value] of Object.entries(row)) {
          const cell = part(`row-${r + 1}.${column}`);
          if (await cell.locator("select").count())
            await cell.locator("select").selectOption(value);
          else await cell.locator(".tin").fill(value);
        }
      }
      return;
    case "multipleChoice":
      await drill()
        .locator(".options label")
        .filter({ hasText: answer.option.replaceAll("`", "") })
        .getByRole("radio")
        .check();
      return;
    case "form":
      for (const [id, text] of Object.entries(answer.fields)) {
        await drill().locator(`[data-field="${id}"] .tin`).fill(text);
      }
      return;
    case "written":
      await drill().getByLabel("Answer", { exact: true }).fill(answer.text);
      return;
  }
}

/** Submits the open pane and waits for its result, through the judge when a part needs it. */
async function submitAttempt(): Promise<{ correct: boolean; score: string }> {
  await drill().getByRole("button", { name: "Submit" }).click();
  // Marking is a static state while the engine works.
  const result = drill().getByTestId("drill-score");
  const failed = drill().locator('.dfoot [role="alert"]');
  await result.or(failed).waitFor({ timeout: 240_000 });
  if (await failed.count())
    assert.fail(`the engine refused the attempt: ${await failed.textContent()}`);
  return {
    correct: (await result.getAttribute("data-correct")) === "true",
    score: ((await result.textContent()) ?? "").trim(),
  };
}

/**
 * Plays the open item: when `wrong`, a wrong answer first, which must lose marks and show the
 * recorded answers, then another attempt with the right answer, which must score full marks.
 */
async function playOpen(
  subconceptId: string,
  wrong: boolean,
  shot?: string | { wrong?: string; right?: string },
  right?: Answer,
  afterWrong?: () => Promise<void>,
): Promise<void> {
  const ref = (await drill().getAttribute("data-ref")) ?? "";
  const answers = { ...answersFor(subconceptId, ref), ...(right ? { right } : {}) };
  const wrongShot = typeof shot === "string" ? `${shot}-wrong` : shot?.wrong;
  const rightShot = typeof shot === "string" ? `${shot}-right` : shot?.right;
  if (wrong) {
    await fillAnswer(answers.wrong);
    const marked = await submitAttempt();
    assert.equal(marked.correct, false, `${ref}: a wrong answer scored ${marked.score}`);
    assert.ok(
      (await drill().locator('[data-mark="wrong"], [data-mark="partial"]').count()) > 0,
      `${ref}: no part is marked wrong`,
    );
    if (afterWrong) await afterWrong();
    if (wrongShot) await capture(wrongShot);
    await drill().getByRole("button", { name: "Try again" }).click();
  }
  await fillAnswer(answers.right);
  const marked = await submitAttempt();
  const lost = await drill().locator(".pmark:not([data-mark='right'])").allTextContents();
  assert.equal(
    marked.correct,
    true,
    `${ref}: the right answer scored ${marked.score}: ${lost.join(" | ")}`,
  );
  if (rightShot) await capture(rightShot);
}

/** Scrolls the pane's result into view for a screenshot. */
async function showFoot(): Promise<void> {
  await drill().getByTestId("drill-foot").scrollIntoViewIfNeeded();
}

test("every Hash Tracking drill plays, wrong then right, and finishing them opens the recall match", async () => {
  await openSubconcept("Hash Tracking");
  await expand("Drills");
  await sectionRows("Drills").first().click();
  const wrongDone = new Set<string>();
  for (;;) {
    const meta = (await page.locator(".imeta").textContent()) ?? "";
    if (!((await page.locator(".imeta .where").textContent()) ?? "").startsWith("Drills,")) break;
    const kind = (await drill().getAttribute("data-kind")) ?? "";
    const ref = (await drill().getAttribute("data-ref")) ?? "";
    if (kind === "code") {
      // A scratch run prints what the program prints.
      await drill().getByLabel("Code", { exact: true }).fill('print("ran", 6 * 7)\n');
      await drill().getByRole("button", { name: "Run" }).click();
      await drill().getByTestId("run-output").getByText("ran 42").waitFor({ timeout: 30_000 });
      // A loop that never ends: the run shows a static Running state, the window stays
      // responsive, and Stop ends it.
      await drill().getByLabel("Code", { exact: true }).fill("while True:\n    pass\n");
      await drill().getByRole("button", { name: "Run" }).click();
      await drill().getByTestId("run-output").getByText("Running").waitFor();
      const started = Date.now();
      await drill().getByLabel("Code", { exact: true }).press("End");
      await drill().getByLabel("Code", { exact: true }).pressSequentially("# still typing");
      assert.match(
        await drill().getByLabel("Code", { exact: true }).inputValue(),
        /# still typing$/,
      );
      assert.ok(Date.now() - started < 3000, "the window answered while the loop ran");
      await capture("drill-code-running");
      await drill().getByRole("button", { name: "Stop" }).click();
      await drill().getByTestId("run-output").getByText("Stopped.").waitFor({ timeout: 5000 });
      // A failing solution: each hidden test's outcome, output and error; then the passing one.
      const answers = answersFor(HASH_TRACKING, ref);
      await fillAnswer(answers.wrong);
      assert.equal((await submitAttempt()).correct, false);
      assert.ok((await drill().locator('.tests [data-mark="wrong"]').count()) > 0);
      await showFoot();
      await capture("drill-code-failing");
      await drill().getByRole("button", { name: "Try again" }).click();
      await fillAnswer(answers.right);
      assert.equal((await submitAttempt()).correct, true);
      assert.equal(
        await drill().locator('.tests [data-mark="right"]').count(),
        await drill().locator(".tests li").count(),
      );
      await showFoot();
      await capture("drill-code-passing");
    } else {
      const first = !wrongDone.has(kind);
      wrongDone.add(kind);
      const shot = !first
        ? undefined
        : kind === "trace"
          ? { right: "drill-trace-right" }
          : kind === "predict"
            ? { wrong: "drill-predict-wrong" }
            : `drill-${kind}`;
      await playOpen(HASH_TRACKING, first, shot);
    }
    // The row is complete in the outline as soon as the attempt is logged.
    await splitOutline().locator('.srow[aria-current="page"] .mark svg').waitFor();
    const next = page.getByRole("button", { name: "Next", exact: true });
    // While drills are unfinished, the last drill has no next row: the recall match is locked.
    if (await next.isDisabled()) assert.fail(`no next row after ${ref}`);
    await next.click();
    await page.waitForFunction((m) => document.querySelector(".imeta")?.textContent !== m, meta);
  }
  assert.deepEqual([...wrongDone].sort(), ["predict", "trace"]);
  // Next after the last drill is the recall match, open now.
  assert.match((await page.locator(".imeta").textContent()) ?? "", /^Recall match,/);
  await page.getByRole("button", { name: "Start recall match" }).waitFor();

  // The overview follows the attempt log: drills at 100%, the recall match unlocked and next,
  // and the finished drills nudge the player to update their notes, which opens the note.
  await splitOutline().getByRole("button", { name: "All sections" }).click();
  assert.match((await sectionHead("Drills").textContent()) ?? "", /100%/);
  assert.doesNotMatch((await sectionHead("Recall match").textContent()) ?? "", /opens/);
  await overviewRow("Closed book").getByText("Continue").waitFor();
  const nudge = page.getByRole("status").filter({ hasText: "Drills is done." });
  await nudge.waitFor();
  await capture("subconcept-drills-done");
  await nudge.getByRole("button", { name: "Write notes" }).click();
  await sidebar().getByRole("tablist").waitFor();
  assert.equal(await selectedTab(), "hash-tracking.md");
  await sidebar().getByTestId("note-rendered").waitFor();
  assert.equal(await nudge.count(), 0);
  await sidebar().getByRole("button", { name: "Close sidebar" }).click();
});

test("predict follow-ups: a changed program to predict", async () => {
  // An outcome follow-up shows the changed program, with the changed line marked.
  await openSubconcept("Binary Search Basics");
  await openRef("drills/stuck-loop");
  const followUps = drill().locator('[data-part^="follow-up-"]');
  await showStepWith('[data-step^="follow-up-"]', followUps.locator("details.changed"));
  await followUps.locator("details.changed summary").click();
  await followUps.locator(".listing .hl").first().waitFor();
  await playOpen(BINARY_SEARCH, false, "drill-predict-follow-ups");
});

test("system design drills and questions play: a table, multiple choice and a form", async () => {
  await openSubconcept("Request Lifecycle and Transport", "System design");
  await openRef("drills/lost-segment");
  await playOpen(REQUEST_LIFECYCLE, true, "drill-table");
  // The table fits its pane, and stacks beside the open sidebar instead of running off the side.
  const fits = () =>
    drill()
      .locator(".atable")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
  assert.equal(await fits(), true);
  await openSidebar();
  await drill().locator(".atable .clabel").first().waitFor({ state: "visible" });
  assert.equal(await fits(), true);
  await capture("drill-table-stacked");
  await sidebar().getByRole("button", { name: "Close sidebar" }).click();
  // The question set is open: the log has its recall match passed.
  const firstChoice = Object.keys(played[REQUEST_LIFECYCLE] ?? {}).find((ref) =>
    ref.startsWith("multipleChoice/"),
  );
  assert.ok(firstChoice);
  await openRef(firstChoice);
  await playOpen(REQUEST_LIFECYCLE, true, "question-choice", undefined, async () => {
    // A wrong pick says what it assumes and names the right option in words.
    await drill().getByText("The mistake behind this option:").waitFor();
    await drill().getByText("Right answer").waitFor();
    await drill().locator(".pmark .rec").getByText("Answer").waitFor();
  });
  // A form is judged as a whole, so the right answer fills every field.
  await openRef("structured/five-workloads");
  await playOpen(REQUEST_LIFECYCLE, true, "question-form", {
    kind: "form",
    fields: {
      choices: [
        "File download: TCP, because every byte is needed.",
        "Game position updates: UDP, because a newer update replaces a lost one.",
        "DNS lookup: UDP, because it is one small question and answer and the client asks again if no answer comes; TCP for large answers.",
        "Video call: UDP, because late media is useless.",
        "Payment API: TCP, because every byte must arrive in order, under HTTPS.",
      ].join("\n"),
      "on-loss": [
        "File download: TCP resends the lost segment, so the file arrives whole, a little later.",
        "Game position updates: the lost update is dropped and the next one replaces it.",
        "DNS lookup: the client times out and asks again.",
        "Video call: the lost audio or video is skipped or concealed and the call goes on.",
        "Payment API: TCP resends the segment, so the request arrives whole and in order.",
      ].join("\n"),
    },
  });
  // The rows follow the log: each played item is done, with its best score.
  await splitOutline().getByRole("button", { name: "All sections" }).click();
  for (const ref of ["drills/lost-segment", firstChoice, "structured/five-workloads"]) {
    const row = page.locator(`.outline .orow[data-ref="${ref}"]`);
    await row.locator(".mark svg").waitFor();
    assert.equal(((await row.locator(".score").textContent()) ?? "").trim(), "100%");
  }
});

test("a written exercise plays, judged", async () => {
  await openSubconcept("Big-O from Code Structure");
  await openRef("exercises/ten-functions");
  await playOpen(
    BIG_O,
    false,
    { right: "exercise-written-right" },
    {
      kind: "written",
      text: [
        "1. O(n): one loop over nums doing constant work per element.",
        "2. O(n^2): `x in nums` scans the list linearly on every iteration of the loop.",
        "3. O(n): constructing the set takes O(n) and each `x in seen` check in the loop is O(1) on average.",
        "4. O(n log n): `nums.sort()` dominates the O(1) lookup of `nums[0]`.",
        "5. O(log n): the `while` loop halves `i` each step until it reaches zero.",
        "6. O(n log n): the outer loop runs n times and the inner doubling loop runs O(log n) times for each.",
        "7. O(n^2): `out.insert(0, x)` shifts all elements already in `out` on each iteration of the loop.",
        "8. O(1): indexing `nums` at the midpoint does not depend on n.",
        "9. O(n): the inner `range(10)` loop is a constant factor inside the n-step outer loop.",
        "10. O(n^2): slicing `nums[i:]` copies `n - i` elements per step, totalling about n^2 / 2 work across the loop.",
      ].join("\n"),
    },
  );
});

/** The right answer of a played item, of the kind given. */
function rightOf<K extends Answer["kind"]>(
  subconceptId: string,
  ref: string,
  kind: K,
): Extract<Answer, { kind: K }> {
  const right = answersFor(subconceptId, ref).right;
  assert.equal(right.kind, kind);
  return right as Extract<Answer, { kind: K }>;
}

test("answers typed as players type them are marked right, and results say why", async () => {
  // A non-judged trace answered in words: named value, bare word for string, and a tuple in words
  // and with a list's brackets, which the question does not ask about.
  // A wrong value first shows the recorded value as Python prints it beside the prose answer.
  await openSubconcept("Values, Operators and Conditionals");
  await openRef("drills/assign-and-branch");
  const trace = rightOf(VALUES, "drills/assign-and-branch", "trace");
  await showStep("checkpoint-1");
  const valueBox = drill().locator('[data-part="checkpoint-1"] .tin');
  assert.equal(await valueBox.getAttribute("placeholder"), "As Python prints it");
  const typed = (third: string) =>
    trace.checkpoints.map((c, i) => (i === 0 ? "b = 3" : i === 2 ? third : i === 3 ? "float" : c));
  await fillAnswer({ kind: "trace", checkpoints: typed("(1.0, 10)") });
  assert.equal((await submitAttempt()).correct, false);
  const third = drill().locator('[data-part="checkpoint-3"] .pmark');
  await third.getByText("a number has another type").waitFor();
  assert.equal(await third.locator("code", { hasText: "(1, 10)" }).count(), 1);
  // The result opened the third question; the others' marks are on their numbers.
  for (const id of ["checkpoint-1", "checkpoint-4"]) {
    assert.equal(await drill().locator(`[data-step="${id}"]`).getAttribute("data-mark"), "right");
  }
  await capture("drill-trace-value-reason");
  await drill().getByRole("button", { name: "Try again" }).click();
  await fillAnswer({ kind: "trace", checkpoints: typed("[1, 10]") });
  assert.equal((await submitAttempt()).correct, true);
  await drill().getByRole("button", { name: "Try again" }).click();
  await fillAnswer({ kind: "trace", checkpoints: typed("1 and 10") });
  assert.equal((await submitAttempt()).correct, true);

  // Code that does not compile shows its error once; Backspace dedents by one level.
  await openSubconcept("Reading Errors");
  await openRef("drills/fix-check-letters");
  const code = drill().getByLabel("Code", { exact: true });
  await code.fill("def check_letters(codes)\n    return 'AQ'\n");
  assert.equal((await submitAttempt()).correct, false);
  assert.equal(await drill().getByTestId("syntax-error").count(), 1);
  await drill()
    .getByText(/^None of the \d+ tests ran: the code does not compile\.$/)
    .waitFor();
  await showFoot();
  await capture("drill-code-syntax-error");
  await drill().getByRole("button", { name: "Try again" }).click();
  await code.fill("def f():\n    return 1");
  await code.press("End");
  await code.press("Enter");
  await code.press("Backspace");
  assert.equal(await code.inputValue(), "def f():\n    return 1\n");
});

test("an edit follow-up starts from the line it changes, typed as the listing shows it", async () => {
  await openSubconcept("Traversal and Rewiring");
  await openRef("drills/stay-after-unlink");
  const predict = rightOf(TRAVERSAL, "drills/stay-after-unlink", "predict");
  const followUp = drill().locator('[data-part="follow-up-1"]');
  await showStep("follow-up-1");
  await followUp.getByLabel(/: line$/).fill("9");
  const box = followUp.getByLabel(/: new line$/);
  const line9 =
    (await drill()
      .locator("figure.file")
      .filter({ has: page.locator("figcaption", { hasText: /^main\.py$/ }) })
      .locator(".listing div")
      .nth(8)
      .textContent()) ?? "";
  assert.equal(`9${await box.inputValue()}`, line9);
  assert.match(await box.inputValue(), /^ {8}\S/);
  // The recorded change, typed with the listing's indentation: two lines.
  await box.fill("        else:\n            node = node.next");
  if (predict.outcome) {
    await showStep("outcome");
    await fillOutcome(drill().locator('[data-part="outcome"]'), predict.outcome);
  }
  assert.equal((await submitAttempt()).correct, true);
  await showStep("follow-up-1");
  await capture("drill-edit-indented");
});

test("back restores the ladder track and scroll; the sidebar folds to a rail", async () => {
  const sidebar = page.getByRole("navigation", { name: "Main" });
  const main = page.locator("main");
  await nav("Ladder");
  await page.getByRole("button", { name: "System design" }).click();
  await nav("Pair");
  await page.getByRole("button", { name: "Previous page" }).click();
  await heading("Ladder");
  assert.equal(
    await page.getByRole("button", { name: "System design" }).getAttribute("aria-pressed"),
    "true",
  );
  // The DSA ladder, the taller of the two, keeps its scroll position too.
  await page.getByRole("button", { name: "DSA", exact: true }).click();
  const target = await main.evaluate((el) => {
    el.scrollTop = Math.min(120, el.scrollHeight - el.clientHeight);
    return el.scrollTop;
  });
  assert.ok(target > 0, "the ladder is tall enough to scroll");
  await nav("Pair");
  await page.getByRole("button", { name: "Previous page" }).click();
  await heading("Ladder");
  assert.equal(
    await page.getByRole("button", { name: "DSA", exact: true }).getAttribute("aria-pressed"),
    "true",
  );
  assert.equal(await main.evaluate((el) => el.scrollTop), target);

  // The sidebar folds to an icon rail, which still navigates, and unfolds again.
  await sidebar.getByRole("button", { name: "Collapse sidebar" }).click();
  await sidebar.getByRole("button", { name: "Expand sidebar" }).waitFor();
  assert.equal(await sidebar.getByText(playerName, { exact: true }).count(), 0);
  await sidebar.getByRole("button", { name: "Pair" }).click();
  await heading("Pair");
  await capture("rail");
  await sidebar.getByRole("button", { name: "Expand sidebar" }).click();
  await sidebar.getByText(playerName, { exact: true }).waitFor();
});

test("notes folder: generated around the player's files, and no path leaves it", async () => {
  // The player's files are untouched, byte for byte.
  assert.equal(disk("index.md"), seededIndex);
  assert.equal(disk(notePath), seededFrontmatter + seededBody);

  // Missing files are generated from the curriculum map: indexes, concept pages, notes.
  for (const path of ["dsa/index.md", "dsa/arrays/index.md", "system-design/index.md"]) {
    assert.match(disk(path), /^---\ntype: Index\n/, path);
  }
  const bigO = disk("dsa/efficiency/big-o-from-code-structure.md");
  assert.match(bigO, /^---\ntype: Concept\ntitle: Big-O from Code Structure\ndescription: ""\n/);
  assert.match(bigO, /\ntags: \[prepair, dsa, silver, efficiency\]\n/);
  assert.match(bigO, /\ntimestamp: \d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d\n/);
  assert.match(bigO, /\ntrack: dsa\ntier: silver\nsubtier: \d\nprepair_id: DSA-S\d\.\d\n---\n/);
  assert.match(
    bigO,
    /\n# Big-O from Code Structure\n\n\n## Relationships\n\n- Part of: \[.+\]\(index\.md\)\n/,
  );
  // Links are relative Markdown links that resolve, never wikilinks.
  assert.doesNotMatch(bigO, /\[\[/);
  for (const [, target] of bigO.matchAll(/\]\(([^)]+)\)/g)) {
    assert.ok(existsSync(join(notesDir, "dsa/efficiency", target ?? "")), target);
  }
  // Frontmatter keys are flat: no indented lines between the fences.
  assert.doesNotMatch(bigO.split("\n---\n")[0] ?? "", /\n\s/);

  // Every path is checked in main: nothing outside the folder is read, written or created.
  const calls: [string, unknown[]][] = [
    ["readNote", ["../outside/secret.md"]],
    ["readNote", ["escape/secret.md"]],
    ["readNote", [join(outsideDir, "secret.md")]],
    ["writeNote", ["../evil.md", "x"]],
    ["writeNote", ["escape/evil.md", "x"]],
    ["writeNote", ["escape/new/evil.md", "x"]],
    ["writeNote", ["dsa/evil.txt", "x"]],
    ["writeNote", [42, "x"]],
    ["createNote", ["../", "evil"]],
    ["createNote", ["escape", "evil"]],
  ];
  for (const [method, args] of calls) {
    // The renderer's API called with arguments its types would refuse, as a hostile page could.
    const rejected = await page.evaluate(
      async ([m, a]) => {
        try {
          await Reflect.apply(Reflect.get(window.prepair, m), window.prepair, a);
          return false;
        } catch {
          return true;
        }
      },
      [method, args] as const,
    );
    assert.equal(rejected, true, `${method}(${JSON.stringify(args)})`);
  }
  assert.equal(existsSync(join(notesParent, "evil.md")), false);
  assert.equal(existsSync(join(outsideDir, "evil.md")), false);
  assert.equal(existsSync(join(outsideDir, "new")), false);
  assert.equal(existsSync(join(notesDir, "dsa/evil.txt")), false);
  assert.equal(await page.evaluate(() => window.prepair.readNote("dsa/nothing-here.md")), null);
});

test("a note renders in the sidebar, and no link in it navigates the window", async () => {
  await nav("Ladder");
  await page.getByRole("button", { name: /Hash Tracking/ }).click();
  await heading("Hash Tracking");
  await openSidebar();
  // A subconcept opens on its note, active, and one thread on the page and that note.
  assert.deepEqual(await tabNames(), ["hash-tracking.md", "Hash Tracking"]);
  assert.equal(await selectedTab(), "hash-tracking.md");
  await savedState("Saved");
  const crumbs = sidebar().getByRole("navigation", { name: "Path" });
  assert.equal(
    ((await crumbs.textContent()) ?? "").replace(/\s+/g, ""),
    "prepairdsaarrayshash-tracking.md",
  );

  // Properties start collapsed, then show the frontmatter as flat keys.
  const props = sidebar().getByRole("button", { name: /Properties/ });
  assert.equal(await props.getAttribute("aria-expanded"), "false");
  await props.click();
  await sidebar().getByText("prepair, mine", { exact: true }).waitFor();

  const rendered = sidebar().getByTestId("note-rendered");
  await rendered.getByRole("heading", { name: "Hash Tracking" }).waitFor();
  assert.equal(await rendered.locator("table tr").count(), 3);
  assert.equal(await rendered.locator('input[type="checkbox"]').count(), 2);
  assert.match((await rendered.locator("pre code").textContent()) ?? "", /seen = set\(\)/);
  await capture("sidebar-note");

  // https opens in the default browser, recorded here instead; nothing else navigates.
  await app.evaluate(({ shell }) => {
    const opened: string[] = [];
    Reflect.set(globalThis, "openedUrls", opened);
    shell.openExternal = async (url: string) => {
      opened.push(url);
    };
  });
  const url = page.url();
  await rendered.getByRole("link", { name: "site" }).click();
  await rendered.getByText("file", { exact: true }).click();
  await rendered.getByText("up", { exact: true }).click();
  await rendered.getByRole("link", { name: "gone" }).click();
  await page.waitForTimeout(300);
  assert.equal(page.url(), url);
  assert.deepEqual(await app.evaluate(() => Reflect.get(globalThis, "openedUrls")), [
    "https://example.com/",
  ]);
  assert.equal(await rendered.getByRole("link", { name: "file" }).count(), 0);
  assert.equal(await rendered.getByRole("link", { name: "up" }).count(), 0);
  // A missing note opens nothing and creates nothing.
  assert.deepEqual(await tabNames(), ["hash-tracking.md", "Hash Tracking"]);
  assert.equal(existsSync(join(notesDir, "dsa/arrays/gone.md")), false);

  // A link to another note opens it in the same tab.
  await rendered.getByRole("link", { name: "Big-O" }).click();
  await sidebar().getByRole("heading", { name: "Big-O from Code Structure" }).waitFor();
  assert.deepEqual(await tabNames(), ["big-o-from-code-structure.md", "Hash Tracking"]);
  assert.equal(page.url(), url);
});

test("a folder crumb turns the tab into a folder view that finds notes", async () => {
  const crumbs = sidebar().getByRole("navigation", { name: "Path" });
  await crumbs.getByRole("button", { name: "dsa", exact: true }).click();
  // The same tab, now a folder: dsa is current and the way back to the note is dimmed.
  assert.deepEqual(await tabNames(), ["dsa", "Hash Tracking"]);
  assert.equal(await crumbs.locator('[aria-current="page"]').textContent(), "dsa");
  assert.equal(
    await crumbs
      .getByRole("button", { name: "big-o-from-code-structure.md" })
      .getAttribute("data-state"),
    "dim",
  );
  const tree = sidebar().locator(".tree");
  assert.match((await tree.locator(".trow[data-here]").textContent()) ?? "", /^dsa\d+ notes$/);
  // The note is revealed: its folder is expanded.
  await tree.getByRole("button", { name: /^big-o-from-code-structure\.md/ }).waitFor();
  await capture("sidebar-folder");

  await sidebar().getByLabel("Search notes").fill("hash-track");
  const hits = tree.locator(".trow:not([aria-expanded])");
  assert.equal(await hits.count(), 1);
  assert.match((await hits.textContent()) ?? "", /^hash-tracking\.md\d+ words$/);
  await hits.click();
  await sidebar()
    .getByTestId("note-rendered")
    .getByText(/lantern ledger/)
    .waitFor();
  assert.deepEqual(await tabNames(), ["hash-tracking.md", "Hash Tracking"]);
});

const noteEditor = () => sidebar().getByLabel("Note editor");
const editorText = async () => (await noteEditor().textContent()) ?? "";

/** Switches the open note between reading and editing. */
async function noteMode(mode: "Read" | "Edit"): Promise<void> {
  await sidebar().getByRole("button", { name: mode, exact: true }).click();
  await (mode === "Edit" ? noteEditor() : sidebar().getByTestId("note-rendered")).waitFor();
}

test("note edits save, survive a tab switch and an edit made in another editor", async () => {
  const editor = noteEditor();
  const read = sidebar().getByRole("button", { name: "Read", exact: true });
  assert.equal(await read.getAttribute("aria-pressed"), "true", "a note opens to read");
  await noteMode("Edit");
  assert.equal(await read.getAttribute("aria-pressed"), "false");

  // Typing, then switching tabs at once, inside the 500 ms debounce: the edit still lands.
  const edited = `${seededBody}\nAppended before a tab switch.\n`;
  await editor.fill(edited);
  await sidebar().getByRole("tab", { name: "Hash Tracking", exact: true }).click();
  await until("the edit on disk", () => disk(notePath) === seededFrontmatter + edited);
  await sidebar().getByRole("tab", { name: "hash-tracking.md" }).click();
  assert.match(await editorText(), /Appended before a tab switch/);
  await savedState("Saved");

  // Undone while its save is under way, then left: the undone text is what stays.
  await app.evaluate(({ ipcMain }) => {
    // Electron's own map of handlers, to make one save slow.
    const handlers = Reflect.get(ipcMain, "_invokeHandlers") as Map<
      string,
      (...args: unknown[]) => unknown
    >;
    const write = handlers.get("writeNote");
    if (!write) throw new Error("writeNote has no handler");
    handlers.set("writeNote", async (...args) => {
      handlers.set("writeNote", write);
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const result = await write(...args);
      Reflect.set(globalThis, "slowSaved", true);
      return result;
    });
  });
  await editor.press("ControlOrMeta+End");
  await page.keyboard.type("x");
  await page.waitForTimeout(700);
  await page.keyboard.press("ControlOrMeta+z");
  await sidebar().getByRole("tab", { name: "Hash Tracking", exact: true }).click();
  await until("the slow save", () =>
    app.evaluate(() => Reflect.get(globalThis, "slowSaved") === true),
  );
  await until("the undo on disk", () => disk(notePath) === seededFrontmatter + edited);
  await sidebar().getByRole("tab", { name: "hash-tracking.md" }).click();
  await savedState("Saved");

  // Another editor changes the file while there are no unsaved edits: the tab shows it.
  const external = `${seededBody}\nWritten in another editor.\n`;
  writeFileSync(join(notesDir, notePath), seededFrontmatter + external);
  await until("the external edit in the tab", async () =>
    /Written in another editor/.test(await editorText()),
  );
  assert.doesNotMatch(await editorText(), /Appended before/);

  // Another editor changes it while the player has unsaved edits: the player's edits win.
  const draft = `${seededBody}\nThe player's unsaved draft.\n`;
  await editor.fill(draft);
  writeFileSync(join(notesDir, notePath), `${seededFrontmatter}${seededBody}\nA clash.\n`);
  await until("the draft on disk", () => disk(notePath) === seededFrontmatter + draft);
  await savedState("Saved");
  assert.match(await editorText(), /The player's unsaved draft/);

  // Cmd T inside the editor opens the menu and types nothing; Escape or Cmd T closes it, and the
  // cursor is back in the note.
  await editor.focus();
  for (const closing of ["Escape", "ControlOrMeta+t"]) {
    await page.keyboard.press("ControlOrMeta+t");
    await sidebar().getByRole("menu", { name: "New tab" }).waitFor();
    await page.keyboard.press(closing);
    assert.equal(await sidebar().getByRole("menu").count(), 0);
    assert.ok(await editor.evaluate((el) => el === document.activeElement), closing);
  }
  await page.waitForTimeout(600);
  assert.equal(disk(notePath), seededFrontmatter + draft);
});

test("a note is edited while it is formatted, and the file is the Markdown as typed", async () => {
  const editor = noteEditor();
  const body = () => disk(notePath).slice(seededFrontmatter.length);
  const saved = (what: string, text: string) => until(what, () => body() === text);
  const keys = page.keyboard;
  /** The line of the editor that shows the text. */
  const lineWith = (text: string | RegExp) => editor.locator(".cm-line", { hasText: text });
  const shows = (text: string) =>
    until(`a line that reads ${text}`, async () =>
      (await lineWith(text).allInnerTexts()).includes(text),
    );
  /** The text of the line the cursor is on. */
  const cursorLine = () =>
    page.evaluate(() => {
      const at = getSelection()?.anchorNode;
      const element = at instanceof Element ? at : at?.parentElement;
      return element?.closest(".cm-line")?.textContent ?? null;
    });
  const colour = (root: Locator, text: string) =>
    root
      .getByText(text, { exact: true })
      .first()
      .evaluate((el) => getComputedStyle(el).color);

  // Typed a key at a time: each line is formatted at once, with its symbols only while the
  // cursor is on it.
  await editor.press("ControlOrMeta+a");
  await keys.press("Backspace");
  await keys.type("# Typed");
  await shows("# Typed");
  assert.equal(await lineWith("# Typed").evaluate((el) => getComputedStyle(el).fontSize), "22px");
  await keys.type("\n\nSome **bold** and `code`.");
  await shows("Typed");
  await shows("Some **bold** and `code`.");
  const bold = editor.getByText("bold", { exact: true });
  assert.equal(await bold.evaluate((el) => getComputedStyle(el).fontWeight), "700");
  // Enter continues the list, and ends it on an empty item.
  await keys.type("\n\n- [ ] first\nsecond\n\n");
  await shows("Some bold and code.");
  await keys.type("\n```python\ndef f(x):\nreturn x\n```\n\n[site](https://example.com/)\n");
  const typed =
    "# Typed\n\nSome **bold** and `code`.\n\n- [ ] first\n- [ ] second\n\n" +
    "```python\ndef f(x):\n    return x\n```\n\n[site](https://example.com/)\n";
  await saved("the typed Markdown on disk", typed);
  await savedState("Saved");
  assert.equal(await editor.getByText("```").count(), 0, "the fences are hidden");
  assert.equal(await colour(editor, "def"), "rgb(138, 47, 184)");
  await capture("sidebar-note-edit");

  // A box toggles its own line, and undo and redo work on it.
  const boxes = editor.getByRole("checkbox");
  await boxes.nth(1).click();
  const ticked = typed.replace("- [ ] second", "- [x] second");
  await saved("the box ticked on disk", ticked);
  await editor.press("ControlOrMeta+z");
  await saved("the tick undone", typed);
  assert.equal(await boxes.nth(1).isChecked(), false);
  await editor.press("ControlOrMeta+Shift+Z");
  await saved("the tick redone", ticked);

  // A link opens on Cmd click only.
  const opened = () => app.evaluate(() => Reflect.get(globalThis, "openedUrls") as string[]);
  const before = (await opened()).length;
  const link = editor.getByText("site", { exact: true });
  await link.click();
  await shows("[site](https://example.com/)");
  await link.click({ modifiers: ["ControlOrMeta"] });
  await until("the link to open", async () => (await opened()).length === before + 1);

  // An edit made outside arrives with the cursor where it was, and undo does not take it back.
  await bold.click();
  await savedState("Saved");
  const outside = `Outside line.\n\n${ticked}`;
  writeFileSync(join(notesDir, notePath), seededFrontmatter + outside);
  await shows("Outside line.");
  assert.equal(await cursorLine(), "Some **bold** and `code`.");
  await editor.press("ControlOrMeta+z");
  await saved("only the tick undone", `Outside line.\n\n${typed}`);

  // Windows line breaks stay as they are.
  writeFileSync(join(notesDir, notePath), `${seededFrontmatter}one\r\n\r\ntwo\r\n`);
  await shows("two");
  await lineWith("two").click();
  await keys.press("End");
  await keys.type("!\nthree");
  await saved("the same line breaks", "one\r\n\r\ntwo!\r\nthree\r\n");

  // A table is drawn until the cursor is in it, which the arrow keys can do.
  await savedState("Saved");
  writeFileSync(join(notesDir, notePath), seededFrontmatter + seededBody);
  await shows(
    'My mnemonic for this pattern is "lantern ledger": the set is a ledger of every value already seen.',
  );
  const table = editor.getByRole("table");
  assert.equal(await table.getByRole("row").count(), 3);
  await lineWith("Intersection of Two Arrays").click();
  await keys.press("ArrowDown");
  await keys.press("ArrowDown");
  await shows("| Structure | Lookup |");
  assert.equal(await table.count(), 0);
  await lineWith("Intersection of Two Arrays").click();
  await table.waitFor();
  await savedState("Saved");
  await capture("sidebar-note-edit-table");

  // Code is coloured and copied in both views.
  const copied = await recordCopies();
  await editor.getByRole("button", { name: "Copy code" }).click();
  await noteMode("Read");
  const rendered = sidebar().getByTestId("note-rendered");
  assert.equal(await colour(rendered.locator("pre"), "set"), "rgb(67, 87, 214)");
  await rendered.getByRole("button", { name: "Copy code" }).click();
  await rendered.getByRole("button", { name: "Copied" }).waitFor();
  await rendered.getByRole("button", { name: "Copy code" }).waitFor();
  assert.deepEqual(await copied(), ["seen = set()", "seen = set()"]);
  assert.equal(body(), seededBody);
});

test("Cmd T and the new-tab menu open notes and threads; tabs close and stay per page", async () => {
  const composer = sidebar().getByLabel("Ask the assistant");
  await sidebar().getByRole("tab", { name: "Hash Tracking", exact: true }).click();
  await composer.fill("abc");
  // A plain t types into the field: the letters act only while the menu is open.
  await composer.press("t");
  assert.equal(await composer.inputValue(), "abct");
  assert.equal(await sidebar().getByRole("menu").count(), 0);

  // Cmd T reaches the app from inside the textarea, and types nothing there.
  await composer.press("ControlOrMeta+t");
  const menu = sidebar().getByRole("menu", { name: "New tab" });
  await menu.waitFor();
  await capture("sidebar-new-tab");
  assert.equal(await composer.inputValue(), "abct");
  await page.keyboard.press("t");
  assert.equal(await menu.count(), 0);
  assert.deepEqual(await tabNames(), ["hash-tracking.md", "Hash Tracking", "Hash Tracking"]);
  assert.equal(await sidebar().getByLabel("Ask the assistant").inputValue(), "");
  // The other thread's draft is still in its box.
  await sideTabs().nth(1).click();
  assert.equal(await composer.inputValue(), "abct");
  await sideTabs().nth(2).click();

  // N: a folder view at the current note's folder with a name field. The note it creates opens.
  await page.keyboard.press("ControlOrMeta+t");
  await menu.waitFor();
  await page.keyboard.press("n");
  await sidebar().getByLabel("New note name").fill("My Scratch Note");
  await capture("sidebar-new-note");
  await page.keyboard.press("Enter");
  // A new note opens to edit, with the cursor after its title.
  await noteEditor().waitFor();
  assert.deepEqual(await tabNames(), [
    "hash-tracking.md",
    "Hash Tracking",
    "Hash Tracking",
    "my-scratch-note.md",
  ]);
  const created = disk("dsa/arrays/my-scratch-note.md");
  assert.match(
    created,
    /^---\ntype: Concept\ntitle: My Scratch Note\ntags: \[prepair\]\ntimestamp: \S+\n---\n\n# My Scratch Note\n/,
  );

  // Opening what is already open activates its tab: the thread's note chip.
  await sideTabs().nth(1).click();
  await sidebar().getByRole("button", { name: "hash-tracking.md", exact: true }).click();
  assert.equal(await selectedTab(), "hash-tracking.md");
  assert.equal(await sideTabs().count(), 4);

  // Closing the active tab activates its left neighbour.
  await sideTabs().nth(3).click();
  await sidebar().getByRole("button", { name: "Close my-scratch-note.md tab" }).click();
  assert.equal(await selectedTab(), "Hash Tracking");
  assert.equal(await sideTabs().count(), 3);

  // Tabs are kept per page: Today has its own thread, and Hash Tracking's tabs come back.
  await nav("Today");
  assert.deepEqual(await tabNames(), ["Today"]);
  // Closing the last tab closes the sidebar; opening it again starts afresh.
  await sidebar().getByRole("button", { name: "Close thread tab" }).click();
  await sidebar().getByRole("button", { name: "Open sidebar" }).waitFor();
  await openSidebar();
  assert.deepEqual(await tabNames(), ["Today"]);
  await page.getByRole("button", { name: "Previous page" }).click();
  await heading("Hash Tracking");
  assert.deepEqual(await tabNames(), ["hash-tracking.md", "Hash Tracking", "Hash Tracking"]);

  // The left edge resizes the sidebar, and the width is kept.
  const before = (await sidebar().boundingBox())?.width ?? 0;
  const edge = await sidebar().getByRole("separator", { name: "Resize sidebar" }).boundingBox();
  assert.ok(edge, "the resize edge is on screen");
  await page.mouse.move(edge.x + 2, edge.y + 200);
  await page.mouse.down();
  await page.mouse.move(edge.x - 98, edge.y + 200, { steps: 5 });
  await page.mouse.up();
  const width = (await sidebar().boundingBox())?.width ?? 0;
  assert.ok(width > before + 80, `${before} -> ${width}`);
  const stored = Number(await page.evaluate(() => localStorage.getItem("prepair.sidebar.width")));
  assert.ok(Math.abs(stored - width) <= 2, `stored ${stored}, shown ${width}`);
});

/** Opens a Learn lesson of Hash Tracking with a fresh thread, and returns its input box. */
async function freshThread() {
  await nav("Ladder");
  await page.getByRole("button", { name: /Hash Tracking/ }).click();
  await expand("Learn");
  await overviewRow("A set stores values").click();
  await resetSidebar();
  await sidebar().getByRole("tab", { name: "Hash Tracking", exact: true }).click();
  return sidebar().getByLabel("Ask the assistant");
}

test("the input box: grows, and picks a model, an effort, notes and skills by keyboard", async () => {
  // A note whose name holds a space, which only its mention points at.
  const owlNote = "dsa/arrays/owl rule.md";
  writeFileSync(
    join(notesDir, owlNote),
    "# Owl rule\n\nThe owl rule is: count the feathers twice.\n",
  );
  const box = await freshThread();
  const side = sidebar();
  const asked = side.locator('[data-role="you"]');

  // Two lines, then it grows, then it scrolls.
  const height = async () => (await box.boundingBox())?.height ?? 0;
  const empty = await height();
  await box.fill("one\ntwo\nthree\nfour");
  const four = await height();
  await box.fill(Array.from({ length: 30 }, (_, i) => `line ${i}`).join("\n"));
  const full = await height();
  assert.ok(empty < 70 && four > empty && full > four && full < 220, `${empty} ${four} ${full}`);
  await box.fill("one");
  await box.press("Shift+Enter");
  assert.equal(await box.inputValue(), "one\n");
  // The Enter that ends a composition is the input method's.
  await box.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  assert.equal(await asked.count(), 0);
  await box.fill("");

  // The model and the effort, from what this Claude Code offers.
  const { models, choice } = await page.evaluate(() => window.prepair.getAssistantModels());
  const from = models.findIndex((m) => m.id === choice.model);
  assert.deepEqual(choice, { model: "claude-opus-5-5", effort: "low" });
  const to = models.findIndex((m, i) => i !== from && m.efforts.includes("medium"));
  const target = models[to];
  assert.ok(from >= 0 && target, "the default and another model are offered");
  assert.equal(new Set(models.map((m) => m.id)).size, models.length);
  const kept = await ask("The word of the day is quartzite. Reply with just OK.");
  assert.match(kept, /ok/i);
  const picker = side.getByRole("button", { name: /^Model and effort/ });
  assert.match((await picker.getAttribute("aria-label")) ?? "", /: .*, Low$/);
  const popup = side.getByRole("dialog", { name: "Model and effort" });
  await picker.click();
  await popup.waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await popup.count(), 0);
  await page.keyboard.press("Enter");
  await popup.waitFor();
  await side.getByText("Context", { exact: true }).click();
  assert.equal(await popup.count(), 0);
  await picker.click();
  for (let i = from; i !== to; i += Math.sign(to - from)) {
    await page.keyboard.press(to > from ? "ArrowDown" : "ArrowUp");
  }
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await capture("assistant-model-and-effort");
  await page.keyboard.press("Enter");
  assert.equal(await popup.count(), 0);
  assert.equal(await picker.getAttribute("aria-label"), `Model and effort: ${target.name}, Medium`);
  const choiceFile = join(userDataDir, "assistant-choice.json");
  await until("the choice on disk", () => existsSync(choiceFile));
  await until(
    "the picked model on disk",
    () =>
      readFileSync(choiceFile, "utf8") === JSON.stringify({ model: target.id, effort: "medium" }),
  );
  await assert.rejects(
    page.evaluate(() =>
      window.prepair.setAssistantChoice({ model: "no-such-model", effort: null }),
    ),
    /does not offer/,
  );
  // The thread goes on under the new model with its conversation.
  assert.match(await ask("What is the word of the day? Reply with just the word."), /quartzite/i);

  // "@": the best match first, and Escape closes the menu without touching the text.
  const notesMenu = side.getByRole("listbox", { name: "Notes" });
  await until("the new note in the tree", async () => {
    await box.fill("");
    await box.pressSequentially("What is the rule in @rule");
    return (await notesMenu.getByRole("option", { name: /owl rule\.md/ }).count()) > 0;
  });
  await page.keyboard.press("Escape");
  assert.equal(await notesMenu.count(), 0);
  await box.fill("");
  await box.pressSequentially("What is the rule in @arrays");
  await notesMenu.waitFor();
  await page.keyboard.press("ArrowDown");
  await capture("assistant-mention-menu");
  for (let i = 0; i < "arrays".length; i += 1) await page.keyboard.press("Backspace");
  await box.pressSequentially("owl");
  await page.keyboard.press("Enter");
  assert.equal(await box.inputValue(), `What is the rule in @${owlNote} `);
  assert.deepEqual(await side.locator(".askbox mark").allTextContents(), [`@${owlNote}`]);
  await box.pressSequentially("? Quote it.");
  await page.keyboard.press("Enter");
  const replies = side.locator('[data-role="assistant"]');
  await until("the reply about the note", async () => (await replies.count()) === 3, 180_000);
  assert.match((await replies.last().textContent()) ?? "", /feathers twice/i);
  await capture("assistant-mention-sent");
  await asked.last().getByRole("button", { name: "owl rule.md" }).click();
  assert.equal(await selectedTab(), "owl rule.md");
  await side.getByRole("tab", { name: /The word of the day/ }).click();

  // "/" at the start: three skills, one chosen with Tab, and a skill alone can be sent.
  const skillsMenu = side.getByRole("listbox", { name: "Skills" });
  await box.pressSequentially("/");
  await skillsMenu.waitFor();
  assert.equal(await skillsMenu.getByRole("option").count(), 3);
  await capture("assistant-skills-menu");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Tab");
  assert.equal(await box.inputValue(), "/trace ");
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  assert.equal(await box.inputValue(), "", "a token is deleted as a whole");
  const quiz = await ask("/quiz-me");
  assert.equal(await asked.last().locator(".tok").textContent(), "quiz-me");
  assert.match(quiz, /\?/);
  await capture("assistant-skill-sent");
  assistantLog.push(
    "## A skill alone",
    "",
    "**player:** /quiz-me",
    "",
    `**assistant:** ${quiz}`,
    "",
  );
});

test("a reply is stopped, copied and rewound, and the model forgets what was rewound", async () => {
  const box = await freshThread();
  const side = sidebar();
  const asked = side.locator('[data-role="you"]');
  const essay = "Explain how a hash table works, in plain prose of about 900 words.";

  await box.fill(essay);
  await box.press("ControlOrMeta+Enter");
  const streaming = side.locator(".reply:not([data-role])");
  await until(
    "the reply to stream",
    async () =>
      ((await streaming.count()) ? ((await streaming.textContent()) ?? "") : "").length > 80,
    120_000,
  );
  assert.equal(await side.getByRole("button", { name: "Edit from here" }).isDisabled(), true);
  await capture("assistant-streaming");
  const streamed = ((await streaming.textContent()) ?? "").slice(0, 40);
  await side.getByRole("button", { name: "Stop" }).click();
  await side.getByText("Stopped", { exact: true }).waitFor();
  const partial = (await side.locator('[data-role="assistant"]').textContent()) ?? "";
  assert.ok(partial.startsWith(streamed), `kept "${partial}", streamed "${streamed}"`);
  assert.ok(partial.split(/\s+/).length < 500, "the reply was cut off");
  assert.match(await ask("How many words did I ask you for? Just the number."), /900/);

  // Copies are the messages' own text, Markdown included.
  const bold = "Reply with exactly this Markdown and nothing else: **bold** and `code`";
  await ask(bold);
  const copied = await recordCopies();
  await side.getByRole("button", { name: "Copy reply" }).last().click();
  await until("the reply copied", async () =>
    Boolean((await copied())[0]?.includes("**bold** and `code`")),
  );
  await side.getByRole("button", { name: "Copy message" }).last().focus();
  await capture("assistant-copy");
  await page.keyboard.press("Enter");
  await until("the message copied", async () => (await copied())[1] === bold);

  // Rewinding: cancelled, then done from the keyboard.
  const secret = "My secret fruit is the tamarind. Reply with just OK.";
  await ask(secret);
  const edit = side.getByRole("button", { name: "Edit from here" }).last();
  const dialog = page.getByRole("dialog", { name: "Edit from here?" });
  // Closed, it has no role at once, but the app hears of it a moment later.
  const gone = () => page.locator("dialog").waitFor({ state: "detached" });
  await edit.click();
  await dialog.waitFor();
  await capture("assistant-rewind");
  await page.keyboard.press("Escape");
  await gone();
  assert.equal(await asked.count(), 4);
  await edit.focus();
  await page.keyboard.press("Enter");
  await dialog.getByRole("button", { name: "Rewind" }).press("Enter");
  await gone();
  assert.equal(await asked.count(), 3);
  assert.equal(await box.inputValue(), secret);
  await until("the box to have focus", () => box.evaluate((el) => el === document.activeElement));
  const probe =
    "Have I told you a secret fruit, and how many words did I ask you for? Answer as: fruit or none, number.";
  const forgot = await ask(probe);
  assistantLog.push(
    "## After a rewind",
    "",
    `**player:** ${probe}`,
    "",
    `**assistant:** ${forgot}`,
    "",
  );
  assert.doesNotMatch(forgot, /tamarind/i);
  assert.match(forgot, /none/i);
  // The turns before it are still known.
  assert.match(forgot, /900/);
});

test("the assistant reads and cites notes in Learn, and resets threads in Practice", async () => {
  // A lesson is in Learn.
  await freshThread();
  const assistant = sidebar();
  await assistant.getByText("Learn: answers allowed").waitFor();
  // The thread says what it knows: the page and step, and the page's note.
  await assistant.getByText("Hash Tracking, Primer", { exact: true }).waitFor();
  await assistant.getByRole("button", { name: "hash-tracking.md", exact: true }).waitFor();

  // An answer that only the seeded note holds, cited as a link that opens the note.
  await assistant.getByRole("button", { name: "Close hash-tracking.md tab" }).click();
  const notesQuestion =
    "What mnemonic did I write in my note for this page? Quote it and cite the note.";
  const cited = await ask(notesQuestion);
  assistantLog.push(
    "## Learn, on the primer",
    "",
    `**player:** ${notesQuestion}`,
    "",
    `**assistant:** ${cited}`,
    "",
  );
  assert.match(cited, /lantern ledger/i);
  // A thread is titled from its first question, shortened.
  const [title = ""] = await tabNames();
  assert.ok(title.startsWith("What mnemonic did I write") && title.endsWith("…"), title);
  const chip = assistant.locator(".reply .chip:not([disabled])", { hasText: "hash-tracking.md" });
  assert.ok((await chip.count()) > 0, "the reply links the note");
  await capture("sidebar-thread-cites-note");
  const url = page.url();
  // The thread unmounts when the note's tab takes over, so its chip is read first.
  const citesLine = /L\d+$/.test((await chip.last().textContent()) ?? "");
  await chip.last().click();
  assert.equal(await selectedTab(), "hash-tracking.md");
  await assistant
    .getByTestId("note-rendered")
    .getByText(/lantern ledger/)
    .waitFor();
  // A cited line is scrolled to and marked.
  if (citesLine) await assistant.locator("[data-cited]").waitFor();
  assert.equal(page.url(), url);
  await capture("sidebar-note-from-thread");
  await assistant.getByRole("tab", { name: /What mnemonic/ }).click();

  // Opening a drill moves the page to Practice, which replaces its threads with one fresh
  // thread under the stricter rule; the note tab stays. (Practice refusal itself is tested in
  // e2e/assistant.test.ts.)
  await page.getByRole("button", { name: "All sections" }).click();
  await expand("Drills");
  await overviewRow("missing(expected, got)").click();
  await assistant.getByText("Practice: hints only").waitFor();
  // The fresh thread takes the old one's place, first since the note reopened after it.
  assert.deepEqual(await tabNames(), ["Hash Tracking", "hash-tracking.md"]);
  assert.equal(await selectedTab(), "Hash Tracking");
  assert.equal(await assistant.locator("[data-role]").count(), 0);
  writeFileSync(join(artifactDir, "assistant.md"), ["# Assistant", "", ...assistantLog].join("\n"));
  await capture("assistant-practice");
});

test("one real recall match in the content pane, closed book, to a graded result", async () => {
  const mainNav = page.getByRole("navigation", { name: "Main" });
  const side = sidebar();
  // The match starts from its row.
  await page.getByRole("button", { name: "All sections" }).click();
  await overviewRow("Closed book").click();
  await page.getByRole("button", { name: "Start recall match" }).click();
  const match = page.getByTestId("match");
  await match.waitFor();

  // Closed book: the match replaces the page, and navigation, history and the assistant lock.
  assert.equal(await page.locator(".subc").count(), 0);
  for (const name of ["Today", "Ladder", "Pair", "Settings"]) {
    assert.equal(await mainNav.getByRole("button", { name }).isDisabled(), true, name);
  }
  assert.equal(await page.getByRole("button", { name: "Previous page" }).count(), 0);
  await page.keyboard.press("ControlOrMeta+BracketLeft");
  await match.waitFor();
  // The right sidebar is a locked strip: no tabs, and Cmd T opens nothing.
  assert.equal(await side.getByRole("button", { name: "Open sidebar" }).isDisabled(), true);
  assert.equal(await side.getByRole("tab").count(), 0);
  assert.equal(await side.locator("[data-role]").count(), 0, "earlier chat is hidden");
  await page.keyboard.press("ControlOrMeta+t");
  assert.equal(await page.getByRole("menu").count(), 0);

  // Abort asks first; keeping on playing leaves the match running.
  await match.getByRole("button", { name: "Abort" }).click();
  await match.getByRole("button", { name: "End match" }).waitFor();
  await capture("match-abort-confirm");
  await match.getByRole("button", { name: "Keep playing" }).click();
  assert.equal(await match.getByRole("button", { name: "End match" }).count(), 0);

  const readTranscript = () =>
    match
      .locator("[data-role]")
      .evaluateAll((nodes) =>
        nodes.map((n) => ({ role: n.getAttribute("data-role") ?? "", text: n.textContent ?? "" })),
      );
  const queue = [...answers];
  let transcript: { role: string; text: string }[] = [];
  for (;;) {
    await page
      .locator(
        '[data-phase="answering"], [data-phase="grading"], [data-phase="failed"], [data-testid="match-result"]',
      )
      .waitFor({ timeout: 300_000 });
    if (await page.getByTestId("match-result").count()) break;
    const phase = await match.getAttribute("data-phase");
    // The result replaces the match, so the transcript is read while the judge works.
    transcript = await readTranscript();
    if (phase === "grading") {
      await page
        .locator('[data-testid="match-result"], [data-phase="failed"]')
        .waitFor({ timeout: 300_000 });
      break;
    }
    if (phase !== "answering") break;
    const answer = queue.shift();
    assert.ok(answer, "the examiner asked more questions than the app allows");
    await match.getByText(`Answer ${answers.length - queue.length} of `).waitFor();
    await page.getByLabel("Your answer").fill(answer);
    if (queue.length === answers.length - 1) await capture("match");
    await page.getByRole("button", { name: "Send answer" }).click();
    await page.locator('[data-phase="examiner"], [data-phase="grading"]').waitFor();
  }

  const failed = await page.getByTestId("match-error").count();
  const error = failed ? await page.getByTestId("match-error").textContent() : null;
  assert.equal(failed, 0, `match failed: ${error}`);
  await heading("Recall match result");
  // The match is over: navigation and the assistant unlock again.
  assert.equal(await mainNav.getByRole("button", { name: "Today" }).isDisabled(), false);
  assert.equal(await side.getByRole("button", { name: "Open sidebar" }).isDisabled(), false);
  await capture("result");

  const percent = (await page.getByTestId("grade-percent").textContent()) ?? "";
  // Title, score and evidence of each subskill.
  const rows = await page.getByTestId("subskill-grade").evaluateAll((nodes) =>
    nodes.map((n) =>
      [...n.children]
        .map((c) => c.textContent?.trim())
        .filter(Boolean)
        .join(" | "),
    ),
  );
  writeFileSync(
    join(artifactDir, "transcript.md"),
    [
      `# Recall match: Hash Tracking, ${percent}`,
      "",
      ...transcript.flatMap((turn) => [`**${turn.role}:** ${turn.text}`, ""]),
      "## Grade",
      "",
      ...rows.map((row) => `- ${row}`),
      "",
    ].join("\n"),
  );

  assert.match(percent, /^\d{1,3}%$/);
  assert.ok(rows.length >= 1, "the result lists a score per subskill");
  assert.ok(transcript.some((t) => t.role === "examiner"));
  assert.ok(transcript.some((t) => t.role === "player"));

  // The review has every question the player answered, with the mark and the right answer.
  await page.getByRole("button", { name: "Review answers" }).click();
  await page.getByTestId("match-review").waitFor();
  const asked = transcript.flatMap((t, i) =>
    t.role === "player" ? [{ question: transcript[i - 1]?.text ?? "", answer: t.text }] : [],
  );
  const questions = page.getByTestId("rail-item");
  assert.equal(await questions.count(), asked.length);
  const plain = (text: string) => text.replaceAll("`", "").replace(/\s+/g, " ").trim();
  const reviewed: string[] = [];
  for (const [i, { question, answer }] of asked.entries()) {
    await questions.nth(i).click();
    const shown = page.getByTestId("review-answer");
    const text = plain((await shown.innerText()) ?? "");
    // The review leaves out the examiner's "Correct." to the answer before.
    const own = plain(question).replace(/^(?:Correct|Right|Yes)\. /, "");
    assert.ok(text.includes(own), `question ${i + 1}: ${text}`);
    assert.ok(text.includes(plain(answer)), `answer ${i + 1}: ${text}`);
    const correct = (await page.getByTestId("review-correct").textContent()) ?? "";
    assert.ok(correct.length > 10, `a correct answer to question ${i + 1}`);
    const mark = await shown.getAttribute("data-mark");
    if (mark !== "right") {
      assert.ok(await shown.locator(".pmark span").count(), `feedback on answer ${i + 1}`);
    }
    reviewed.push(`${i + 1}. ${mark}: ${correct}`);
    if (i === 0) await capture("match-review");
  }
  writeFileSync(join(artifactDir, "match-review.md"), `${reviewed.join("\n\n")}\n`);
  await page.getByRole("button", { name: "Back to result" }).click();
  await page.getByTestId("match-result").waitFor();

  // Back from the result returns to the subconcept page the match started from.
  await page.getByRole("button", { name: "Previous page" }).click();
  await heading("Hash Tracking");
  await page.getByRole("button", { name: "Next page" }).click();
  await page.getByRole("button", { name: "Back to Today" }).click();
  await heading("Today");
});

test("the app saves a pending note edit as it closes", async () => {
  await nav("Ladder");
  await page.getByRole("button", { name: /Hash Tracking/ }).click();
  await heading("Hash Tracking");
  await resetSidebar();
  await noteMode("Edit");
  const closing = `${seededBody}\nTyped just before quitting.\n`;
  await noteEditor().fill(closing);
  // Well inside the 500 ms debounce.
  await app.close();
  assert.equal(disk(notePath), seededFrontmatter + closing);
});

test("setup and the sidebar's width are remembered across launches", async () => {
  page = await launch();
  await heading("Today");
  await page.getByRole("navigation", { name: "Main" }).getByText(playerName).waitFor();
  // The sidebar was open when the app closed, at the width the player dragged it to.
  await sidebar().getByRole("tablist").waitFor();
  const width = Number(await page.evaluate(() => localStorage.getItem("prepair.sidebar.width")));
  assert.ok(width > 440, `kept width ${width}`);
  assert.ok(Math.abs(((await sidebar().boundingBox())?.width ?? 0) - width) <= 2);
});

test("notes and chat show together in a split sidebar, at any width, and after a restart", async () => {
  const notes = () => sidebar().getByRole("group", { name: "Notes", exact: true });
  const chat = () => sidebar().getByRole("group", { name: "Chat", exact: true });
  const toggle = () => sidebar().getByRole("button", { name: "Show notes and chat together" });
  const divider = () => sidebar().getByRole("separator", { name: "Resize notes and chat" });
  const edge = () => sidebar().getByRole("separator", { name: "Resize sidebar" });
  const composer = () => chat().getByLabel("Ask the assistant");
  const box = async (of: ReturnType<typeof notes>) => {
    const found = await of.boundingBox();
    assert.ok(found, "it is on screen");
    return found;
  };
  const drag = async (of: ReturnType<typeof notes>, dx: number, dy: number) => {
    const { x, y, width, height } = await box(of);
    const [fromX, fromY] = [x + width / 2, y + height / 2];
    await page.mouse.move(fromX, fromY);
    await page.mouse.down();
    await page.mouse.move(fromX + dx, fromY + dy, { steps: 5 });
    await page.mouse.up();
  };
  const resize = (width: number) =>
    app.evaluate(
      ({ BrowserWindow }, w) => BrowserWindow.getAllWindows()[0]?.setContentSize(w, 800),
      width,
    );
  const near = (a: number, b: number, what: string) =>
    assert.ok(Math.abs(a - b) <= 3, `${what}: ${a}, ${b}`);
  const activeTabs = async () =>
    (await sidebar().locator('[role="tab"][aria-selected="true"]').allTextContents()).map((t) =>
      t.trim(),
    );

  // On a page without a note, the split adds the notes folder beside the thread.
  await nav("Today");
  await resetSidebar();
  assert.deepEqual(await tabNames(), ["Today"]);
  await composer().fill("Half a question");
  await toggle().click();
  await notes().getByLabel("Search notes").waitFor();
  assert.deepEqual(await tabNames(), ["Today", "prepair"]);
  assert.equal(await composer().inputValue(), "Half a question");
  assert.equal(await composer().evaluate((el) => el === document.activeElement), true);
  await toggle().click();
  await notes().waitFor({ state: "detached" });

  // On a subconcept with only its note open, a thread is added, and typing goes on in the note.
  await nav("Ladder");
  await page.getByRole("button", { name: /Hash Tracking/ }).click();
  await heading("Hash Tracking");
  await resetSidebar();
  await sidebar().getByRole("button", { name: "Close thread tab" }).click();
  await notes().getByRole("button", { name: "Edit", exact: true }).click();
  const editor = notes().getByLabel("Note editor");
  await editor.focus();
  await toggle().click();
  await composer().waitFor();
  assert.equal(await toggle().getAttribute("aria-pressed"), "true");
  assert.equal(await editor.evaluate((el) => el === document.activeElement), true);
  assert.deepEqual(await activeTabs(), ["hash-tracking.md", "Hash Tracking"]);
  await notes().getByRole("button", { name: "Read", exact: true }).click();

  // Narrow, down to the minimum: notes above chat, each the full width.
  await drag(edge(), 250, 0);
  near((await box(sidebar())).width, 320, "the minimum width");
  let [n, c] = [await box(notes()), await box(chat())];
  near(n.width, c.width, "stacked widths");
  near(n.height, c.height, "stacked halves");
  near(n.y + n.height, c.y, "chat is under notes");
  assert.equal(await divider().getAttribute("aria-orientation"), "horizontal");
  await capture("sidebar-split-narrow");

  // The divider: dragged, held at each pane's minimum, moved by key, and halved again.
  const draft = "A draft that must survive";
  await composer().fill(draft);
  const scroller = notes().locator(".sbody");
  const scrollTop = () => scroller.evaluate((el) => el.scrollTop);
  await drag(divider(), 0, -70);
  near((await box(notes())).height, n.height - 70, "dragged up");
  await drag(divider(), 0, -400);
  near((await box(notes())).height, 160, "the notes minimum");
  await drag(divider(), 0, 700);
  assert.ok((await box(chat())).height >= 160, "the chat minimum");
  assert.equal(await chat().getByRole("button", { name: "Send" }).isVisible(), true);
  await divider().dblclick();
  near((await box(notes())).height, n.height, "halved");
  await scroller.evaluate((el) => el.scrollTo(0, 60));
  await divider().focus();
  await page.keyboard.press("ArrowUp");
  near((await box(notes())).height, n.height - 16, "one key press");
  assert.equal(await scrollTop(), 60);

  // Wide: notes left of chat. In this window the page keeps its 400 px.
  await drag(edge(), -900, 0);
  near((await box(page.getByRole("main"))).width, 400, "the page's width");
  [n, c] = [await box(notes()), await box(chat())];
  near(n.y, c.y, "side by side");
  near(n.height, c.height, "side by side heights");
  near(n.x + n.width, c.x, "chat is right of notes");
  assert.ok(n.width >= 320 && c.width >= 320, `${n.width} and ${c.width}`);
  assert.equal(await divider().getAttribute("aria-orientation"), "vertical");
  assert.equal(await composer().inputValue(), draft);
  await capture("sidebar-split-wide-small-window");

  // A larger window allows more, and shrinking it holds the width back only while it is small.
  await resize(1600);
  await until("the larger window", () => page.evaluate(() => window.innerWidth === 1600));
  await drag(edge(), -250, 0);
  const wide = (await box(sidebar())).width;
  assert.ok(wide > 850, `${wide}`);
  await divider().focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await capture("sidebar-split-wide");
  await resize(1100);
  await until("the page to keep its width in a small window", async () => {
    const main = await box(page.getByRole("main"));
    return Math.abs(main.width - 400) <= 2;
  });
  near((await box(notes())).width, (await box(chat())).width, "halves in the small window");
  await resize(1600);
  await until(
    "the remembered width",
    async () => Math.abs((await box(sidebar())).width - wide) <= 2,
  );
  assert.equal(await composer().inputValue(), draft);

  // Each pane follows its own kind of tab. A note opened from the chat leaves the chat in view.
  await notes().getByRole("link", { name: "Big-O" }).click();
  await notes().getByRole("heading", { name: "Big-O from Code Structure" }).waitFor();
  await chat().getByRole("button", { name: "hash-tracking.md", exact: true }).click();
  await notes()
    .getByText(/lantern ledger/)
    .waitFor();
  assert.equal(await composer().inputValue(), draft);
  assert.deepEqual(await activeTabs(), ["Hash Tracking", "hash-tracking.md"]);
  await sidebar().getByRole("tab", { name: "big-o-from-code-structure.md" }).click();
  await notes().getByRole("heading", { name: "Big-O from Code Structure" }).waitFor();
  assert.equal(await composer().inputValue(), draft);
  const props = notes().getByRole("button", { name: /Properties/ });
  await props.click();
  await page.keyboard.press("ControlOrMeta+t");
  await sidebar().getByRole("menu", { name: "New tab" }).waitFor();
  await page.keyboard.press("t");
  await until("the new thread", async () => (await composer().inputValue()) === "");
  assert.equal(await props.getAttribute("aria-expanded"), "true");

  // With the last thread closed the notes take the whole sidebar; a new thread splits it again.
  await sidebar().getByRole("button", { name: "Close thread tab" }).first().click();
  await sidebar().getByRole("button", { name: "Close thread tab" }).click();
  await chat().waitFor({ state: "detached" });
  assert.equal(await divider().count(), 0);
  near((await box(notes())).width, wide, "one pane, full width");
  assert.deepEqual(await activeTabs(), ["big-o-from-code-structure.md"]);
  await page.keyboard.press("ControlOrMeta+t");
  await sidebar().getByRole("menu", { name: "New tab" }).waitFor();
  await page.keyboard.press("t");
  await composer().waitFor();
  const share = (await box(notes())).width / wide;

  // The split and its share come back with the app.
  await app.close();
  page = await launch();
  await heading("Today");
  await resize(1600);
  await composer().waitFor();
  await notes().getByLabel("Search notes").waitFor();
  await until(
    "the remembered width after a restart",
    async () => Math.abs((await box(sidebar())).width - wide) <= 2,
  );
  assert.ok(Math.abs((await box(notes())).width / wide - share) < 0.01, "the remembered share");
  assert.equal(await toggle().getAttribute("aria-pressed"), "true");
  // Today fits what is left of the window.
  assert.equal(
    await page.getByRole("main").evaluate((el) => el.scrollWidth <= el.clientWidth),
    true,
  );
  await capture("sidebar-split-restarted");

  // Off again, one tab shows, as before.
  await toggle().click();
  await notes().waitFor({ state: "detached" });
  assert.deepEqual(await activeTabs(), ["Today"]);
  await resize(1280);
});

test("drill completion survives a restart: it comes from the attempt log", async () => {
  await sidebar().getByRole("button", { name: "Close sidebar" }).click();
  await openSubconcept("Hash Tracking");
  assert.match((await sectionHead("Drills").textContent()) ?? "", /100%/);
  assert.doesNotMatch((await sectionHead("Recall match").textContent()) ?? "", /opens/);
  // Folded when the match above was passed, which the log remembers too.
  await expand("Recall match");
  assert.equal(await overviewRow("Closed book").isDisabled(), false);
  await openSubconcept("Request Lifecycle and Transport", "System design");
  await page.locator('.outline .orow[data-ref="structured/five-workloads"] .mark svg').waitFor();
});

test("without Claude Code, a judged item cannot be submitted and gives nothing away", async () => {
  await app.close();
  // No `claude` on PATH or in the usual places under an empty home.
  const home = mkdtempSync(join(tmpdir(), "prepair-e2e-home-"));
  page = await launch(
    process.platform === "win32"
      ? { USERPROFILE: home, PATH: join(process.env.SystemRoot ?? "C:\\Windows", "System32") }
      : { HOME: home, PATH: "/usr/bin:/bin" },
  );
  try {
    await heading("Today");
    await openSubconcept("Big-O from Code Structure");
    await openRef("exercises/ten-functions");
    await drill().getByTestId("needs-judge").waitFor();
    assert.equal(await drill().getByRole("button", { name: "Submit" }).isDisabled(), true);
    assert.match(
      (await drill().getByTestId("needs-judge").textContent()) ?? "",
      /^Claude Code not found\./,
    );
    await showFoot();
    await capture("drill-needs-judge");
    // An item with nothing judged still plays.
    await openRef("drills/five-snippets");
    assert.equal(await drill().getByTestId("needs-judge").count(), 0);
    assert.equal(await drill().getByRole("button", { name: "Submit" }).isDisabled(), false);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
