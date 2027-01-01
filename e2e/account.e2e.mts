// End-to-end test of the account screens, driven the way a player drives them: clicks and typing
// in built app windows, against the isolated Convex backend and WorkOS emulator of ./cloud.mts.
// pair.e2e.mts checks the same sync at the level of main's IPC; this suite checks what the
// player sees and does: the sidebar's own standing and sync line, the account sheet (sign-in,
// account, invite, join), the unpaired Today and Pair screens, the partner's notes, the marks
// for conflict copies and notes too large to sync, Settings (the one name and character editor,
// and the LeetCode username), and the active-computer cover. Files are written to a player's notes folder the way another editor
// would; nothing here calls window.prepair. Screenshots of every state go to
// artifacts/e2e-account/<timestamp>/.
//
// Ways the screens can fail, and the test that covers each:
// - First-run setup's name and character stay in the window and never reach main, so the first
//   sign-in starts the account as someone else: "signed out: setup, Today, Pair and the
//   optional sign-in".
// - Signed out, a screen shows a made-up partner, their activity or notes, or sign-in is forced:
//   the same test.
// - The name and character editor saves nowhere signed out: the same test.
// - A cancelled sign-in leaves the sheet waiting or shows an error; a failed one shows nothing;
//   a finished one leaves the sheet on sign-in, or the account starts with another name than
//   this computer's: "sign-in: cancel, an error, then signed in".
// - Invite or join through the screens fails, a wrong code says nothing, or the paired screens
//   still show the unpaired prompts: "invite and join through the screens".
// - The partner's notes do not open from the partner's standing, open editable, or show another
//   tree than the partner's: "the partner's notes open read only from the sidebar".
// - A conflict copy or a note too large to sync is not marked in the sync line, the sheet, the
//   notes tree or on the note: "conflict copies and notes too large to sync are marked".
// - A second computer signing in shows its own local name instead of the account's, or renames
//   the account to it: "the active computer: cover, takeover, switch back, and the account's
//   name everywhere".
// - The second computer is usable while another is active, keys or the side panel work through
//   the cover, focus stays under it, a takeover does not hand over, the first computer does not
//   show it is no longer active, a note typed just before the switch is lost, work in progress
//   under the cover is reset, a rename on one computer does not reach the others live, an
//   offline takeover fails silently, or switching back fails: the same test.
// - A launch while the account's active computer is gone shows nothing for the whole probe, or
//   never takes over, and signing out does not bring back this computer's own name:
//   "a launch while the active computer is gone checks, then takes over; sign-out restores the
//   local name".
// - Settings: the name and character editor, the LeetCode username and the way in from the
//   account sheet's name row (where the removed Profile screen was) fail signed out or signed in;
//   a username saved signed out does not start a brand-new account; a username saved on one
//   computer does not reach the account's other computer, or a rename there stays local:
//   "signed out: ...", "sign-in: ..." and "the active computer: ...". LeetCode is a local stub.
// - What's new opens over the active-computer cover instead of waiting until this computer is in
//   use: "the active computer: ...".
// - Skipping placement in setup is not recorded with the account, so the account's other
//   computer offers it again: "the active computer: ...".
//
// Runs under Node's test runner. Run with `bun run test:e2e:account`, which builds first.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import type { Locator, Page } from "playwright-core";
import {
  backendUrl,
  browser,
  crashApp,
  createProxy,
  email,
  launch,
  notesFolderOf,
  type Player,
  pageOf,
  quit,
  root,
  startCloud,
  stopCloud,
  type TcpProxy,
  untilCondition,
  work,
} from "./cloud.mts";

const artifactDir = join(
  root,
  "artifacts",
  "e2e-account",
  new Date().toISOString().replace(/[:.]/g, "-"),
);

let proxyP: TcpProxy;
/** Pia's laptop, behind a proxy the test can cut. She goes through first-run setup here. */
const P: Player = {
  name: "Pia",
  person: "pia",
  character: "crab",
  deviceName: "Laptop",
  firstRun: true,
  userData: join(work, "pia-laptop"),
  url: () => proxyP.url(),
};
/** Pia's second computer, set up locally under another name before she signs in there. */
const P2: Player = {
  name: "Somebody",
  notesName: "Pia-desk",
  person: "pia",
  character: "crab",
  deviceName: "Desk PC",
  userData: join(work, "pia-desk"),
  url: () => backendUrl,
};
/** Quin, Pia's partner. */
const Q: Player = {
  name: "Quin",
  person: "quin",
  character: "turtle",
  deviceName: "Quin PC",
  userData: join(work, "quin"),
  url: () => backendUrl,
};

const HASH_NOTE = "dsa/arrays/hash-tracking.md";
const CONFLICT_NOTE = "dsa/arrays/hash-tracking.conflict-2026-12-14-desk-pc.md";
const BIG_NOTE = "dsa/arrays/hash-tracking-trace-log.md";

let shot = 0;
async function capture(player: Player, name: string): Promise<void> {
  const page = pageOf(player);
  await page.waitForFunction(() => [...document.images].every((img) => img.complete));
  shot += 1;
  await page.screenshot({
    path: join(artifactDir, `${String(shot).padStart(2, "0")}-${player.name}-${name}.png`),
  });
}

const sheet = (player: Player) => pageOf(player).getByRole("dialog", { name: "Account" });
const syncLine = (player: Player) => pageOf(player).getByTestId("sync-line").first();
const mainNav = (player: Player) => pageOf(player).getByRole("navigation", { name: "Main" });
const side = (player: Player) => pageOf(player).getByRole("complementary", { name: "Sidebar" });
const cover = (player: Player) => pageOf(player).getByTestId("session-cover");

async function nav(player: Player, screen: string): Promise<void> {
  await mainNav(player)
    .getByRole("button", { name: new RegExp(`^${screen}`) })
    .click();
  await heading(pageOf(player), screen);
}

const settings = (player: Player) => pageOf(player).getByRole("dialog", { name: "Settings" });

/** Opens Settings from the sidebar, if it is not open, on a section. */
async function openSettingsOn(player: Player, section: "Profile" | "LeetCode"): Promise<void> {
  if (!(await settings(player).count())) {
    await mainNav(player)
      .getByRole("button", { name: /^Settings/ })
      .click();
  }
  await settings(player)
    .getByRole("navigation", { name: "Settings sections" })
    .getByRole("button", { name: section })
    .click();
  await settings(player).getByRole("heading", { name: section }).waitFor();
}

async function closeSettings(player: Player): Promise<void> {
  await settings(player).getByRole("button", { name: "Close settings" }).click();
  await settings(player).waitFor({ state: "detached" });
}

/** Waits until the LeetCode field shows `name`. */
async function leetcodeShows(player: Player, name: string): Promise<void> {
  const field = settings(player).getByLabel("LeetCode username");
  await untilCondition(async () => (await field.inputValue()) === name, `${name} in Settings`);
}

async function heading(page: Page, name: string): Promise<void> {
  await page.getByRole("heading", { level: 1, name, exact: true }).waitFor();
}

async function untilText(locator: Locator, text: string | RegExp, timeout = 60_000) {
  await untilCondition(
    async () => {
      const shown = (await locator.textContent()) ?? "";
      return typeof text === "string" ? shown.includes(text) : text.test(shown);
    },
    `"${text}" in ${locator}`,
    timeout,
  );
}

/** The cover in a state, with its title. */
async function coverIn(player: Player, state: string, timeout = 30_000): Promise<string> {
  const shown = pageOf(player).locator(`[data-testid="session-cover"][data-state="${state}"]`);
  await shown.waitFor({ timeout });
  return (await shown.locator("#session-title").textContent()) ?? "";
}

/** The own standing's name, as the left sidebar shows it. */
const ownName = (player: Player) =>
  mainNav(player).getByRole("button", { name: /^(Account|Sign in)$/ });

/** Reads this computer's own identity file, as main saves it. */
function localIdentity(player: Player): { name: string; character: string } {
  return JSON.parse(readFileSync(join(player.userData, "identity.json"), "utf8"));
}

/** Opens the Hash Tracking note's editor in the right sidebar of its subconcept page. */
async function openHashNoteEditor(player: Player): Promise<Locator> {
  const page = pageOf(player);
  await nav(player, "Ladder");
  await page.getByRole("button", { name: "Hash Tracking" }).first().click();
  await heading(page, "Hash Tracking");
  const open = side(player).getByRole("button", { name: "Open sidebar" });
  if (await open.count()) await open.click();
  await side(player).getByRole("tab", { name: "hash-tracking.md" }).click();
  await side(player).getByRole("button", { name: "Edit", exact: true }).click();
  const editor = side(player).getByLabel("Note editor");
  await editor.waitFor();
  return editor;
}

before(async () => {
  mkdirSync(artifactDir, { recursive: true });
  await startCloud();
  proxyP = await createProxy();
  await proxyP.up();
});

after(async () => {
  await stopCloud();
  console.log(`Artifacts: ${artifactDir}`);
});

test("signed out: setup, Today, Pair and the optional sign-in", async () => {
  // A long editor grace on the laptop holds its handover open long enough to see and capture.
  const page = await launch(P, { PREPAIR_SESSION_FLUSH_GRACE_MS: "2500" });
  // First-run setup, as a new player goes through it.
  await page.getByRole("button", { name: "Next" }).click();
  await heading(page, "Pick a character");
  await page.getByRole("radio", { name: "Crab" }).click();
  await page.getByLabel("Display name").fill("Pia");
  await page.getByRole("button", { name: "Next" }).click();
  await heading(page, "Pair with a friend");
  assert.equal(await page.getByLabel("Partner's code").count(), 0, "no code field without sign-in");
  await capture(P, "setup-pair-step");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Skip placement" }).click();
  await heading(page, "Today");
  await untilCondition(
    () => existsSync(join(P.userData, "identity.json")),
    "setup's name saved in main",
  );
  assert.deepEqual(localIdentity(P), { name: "Pia", character: "crab" });

  // Today: no partner card, no sample people; sign-in is offered, not required.
  await untilText(syncLine(P), "Sign in");
  assert.equal(await page.locator(".partner-card").count(), 0);
  await mainNav(P).getByRole("button", { name: "Add partner" }).waitFor();
  assert.equal(await page.getByText("Jun", { exact: true }).count(), 0);
  await capture(P, "today-signed-out");

  // Pair: an empty partner slot that says what pairing gives and offers sign-in.
  await nav(P, "Pair");
  await page.getByText("No partner yet").waitFor();
  await page.getByRole("button", { name: "Sign in to pair" }).waitFor();
  assert.equal(await page.locator(".versus .vh b").count(), 2, "one head and the empty slot");
  await capture(P, "pair-signed-out");

  // The sheet from the own standing: what sign-in is for, and "Not now".
  await ownName(P).click();
  await sheet(P).getByText("Optional: prepair works fully without it.").waitFor();
  await capture(P, "sheet-signed-out");
  await sheet(P).getByRole("button", { name: "Not now" }).click();
  await sheet(P).waitFor({ state: "detached" });

  // The one editor, in Settings, signed out: it changes this computer's own name and character.
  await openSettingsOn(P, "Profile");
  await settings(P).getByLabel("Display name").fill("Pia L");
  await settings(P).getByRole("radio", { name: "Turtle" }).check();
  await capture(P, "settings-profile-signed-out");
  await settings(P).getByRole("button", { name: "Save profile" }).click();
  await untilText(ownName(P), "Pia L");
  await untilCondition(() => localIdentity(P).name === "Pia L", "the rename in identity.json");
  assert.deepEqual(localIdentity(P), { name: "Pia L", character: "turtle" });

  // A LeetCode username, signed out: kept on this computer.
  await openSettingsOn(P, "LeetCode");
  await settings(P).getByText("Kept on this computer.").waitFor();
  await settings(P).getByLabel("LeetCode username").fill("pia_codes");
  await settings(P).getByRole("button", { name: "Save", exact: true }).click();
  await untilText(settings(P).getByTestId("leetcode-line"), "Found pia_codes: 15 solved");
  await capture(P, "settings-leetcode-signed-out");
  assert.deepEqual(JSON.parse(readFileSync(join(P.userData, "leetcode.json"), "utf8")), {
    username: "pia_codes",
  });
  await closeSettings(P);
});

test("sign-in: cancel, an error, then signed in", async () => {
  const page = pageOf(P);
  await ownName(P).click();
  const signIn = sheet(P).getByRole("button", { name: "Sign in with Google" });

  // A browser that never comes back: the sheet waits, and Cancel ends it with no error.
  await browser(P, { kind: "nothing" });
  await signIn.click();
  await sheet(P).getByText("Continue with Google in your browser").waitFor();
  await untilText(syncLine(P), "Signing in");
  await capture(P, "signing-in");
  await sheet(P).getByRole("button", { name: "Cancel" }).click();
  await signIn.waitFor();
  assert.equal(await sheet(P).getByRole("alert").count(), 0);

  // A callback with another state: one short error line.
  await browser(P, { kind: "wrong-state", email: email("pia") });
  await signIn.click();
  await sheet(P).getByRole("alert").waitFor();
  await capture(P, "sign-in-error");

  // Signed in: the account starts from this computer's name and character.
  await browser(P, { kind: "sign-in", email: email("pia") });
  await signIn.click();
  await sheet(P).getByRole("tab", { name: "Account" }).waitFor();
  await untilText(syncLine(P), "Synced");
  await sheet(P).getByText(email("pia")).waitFor();
  await untilText(sheet(P).locator(".kv").filter({ hasText: "Name" }), "Pia L");
  await capture(P, "signed-in-account");

  // The name row's Edit opens Settings on Profile; the brand-new account took this computer's
  // LeetCode username too.
  await sheet(P)
    .locator(".kv")
    .filter({ hasText: "Name" })
    .getByRole("button", { name: "Edit" })
    .click();
  await sheet(P).waitFor({ state: "detached" });
  await settings(P).getByRole("heading", { name: "Profile" }).waitFor();
  assert.equal(await settings(P).getByLabel("Display name").inputValue(), "Pia L");
  await settings(P).getByText(email("pia")).waitFor();
  await openSettingsOn(P, "LeetCode");
  await settings(P).getByText("Saved to your account.").waitFor();
  await leetcodeShows(P, "pia_codes");
  await pageOf(P).keyboard.press("Escape");
  await settings(P).waitFor({ state: "detached" });

  // Pair, signed in and unpaired: Invite and Join in the slot.
  await nav(P, "Pair");
  await page.getByRole("button", { name: "Invite", exact: true }).waitFor();
  await page.getByRole("button", { name: "Join", exact: true }).waitFor();
  await capture(P, "pair-signed-in");
});

test("invite and join through the screens", async () => {
  const page = pageOf(P);
  await page.getByRole("button", { name: "Invite", exact: true }).click();
  await sheet(P).getByRole("button", { name: "Make an invite" }).click();
  const code = (await sheet(P).getByTestId("invite-code").textContent()) ?? "";
  assert.match(code, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  await capture(P, "invite");
  await sheet(P).getByRole("button", { name: "Done" }).click();

  // Quin signs in from "Add partner", which asks for sign-in first, then joins.
  const q = await launch(Q);
  await browser(Q, { kind: "sign-in", email: email("quin") });
  await mainNav(Q).getByRole("button", { name: "Add partner" }).click();
  await sheet(Q).getByText("Sign in to pair").waitFor();
  await sheet(Q).getByRole("button", { name: "Sign in with Google" }).click();
  await sheet(Q).getByRole("tab", { name: "Join" }).click();
  await sheet(Q).getByLabel("Partner's code").fill("ZZZZ-ZZZZ");
  await sheet(Q).getByRole("button", { name: "Join", exact: true }).click();
  await untilText(sheet(Q).getByRole("alert"), "No invite has this code.");
  await capture(Q, "join-wrong-code");
  await sheet(Q).getByLabel("Partner's code").fill(code.toLowerCase());
  await sheet(Q).getByRole("button", { name: "Join", exact: true }).click();
  await sheet(Q).getByText("Pia L, paired").waitFor({ timeout: 30_000 });
  await capture(Q, "paired-account");
  await sheet(Q).getByRole("button", { name: "Done" }).click();

  // Both sides now show the real partner, and the unpaired prompts are gone.
  await q.locator(".partner-card").getByText("Pia L").waitFor({ timeout: 30_000 });
  await mainNav(P).getByRole("button", { name: "Quin's notes" }).waitFor({ timeout: 30_000 });
  assert.equal(await mainNav(P).getByRole("button", { name: "Add partner" }).count(), 0);
  await page.locator(".versus .vh b").filter({ hasText: "Quin" }).waitFor();
  assert.equal(await page.getByText("No partner yet").count(), 0);
  await capture(P, "pair-paired");
  await capture(Q, "today-paired");
});

test("the partner's notes open read only from the sidebar", async () => {
  // Pia writes a note the way another editor would; it syncs to her account.
  writeFileSync(
    join(notesFolderOf(P), HASH_NOTE),
    "---\ntype: Concept\ntitle: Hash Tracking\n---\n\n# Hash Tracking\n\nCheck before add: one pass with a seen set.\n",
  );
  const q = pageOf(Q);
  await mainNav(Q).getByRole("button", { name: "Pia L's notes" }).click();
  const tree = q.getByTestId("partner-tree");
  await tree.waitFor();
  await side(Q).getByText("Read only").waitFor();
  await tree.getByRole("button", { name: /^dsa/ }).first().click();
  await tree
    .getByRole("button", { name: /^arrays/ })
    .first()
    .click();
  await capture(Q, "partner-tree");
  // The note arrives with Pia's next sync: reopen it until her words are in it.
  const reader = q.getByTestId("partner-note");
  const crumbs = side(Q).getByRole("navigation", { name: "Path" });
  await untilCondition(
    async () => {
      await tree.getByRole("button", { name: /^hash-tracking\.md/ }).click();
      await reader.waitFor();
      if (((await reader.textContent()) ?? "").includes("one pass with a seen set")) return true;
      await crumbs.getByRole("button", { name: "arrays" }).click();
      await tree.waitFor();
      return false;
    },
    "Pia's note in Quin's reader",
    60_000,
  );
  assert.equal(await side(Q).getByLabel("Note editor").count(), 0, "no editor");
  assert.equal(await side(Q).getByRole("button", { name: "Edit", exact: true }).count(), 0);
  await capture(Q, "partner-note");
});

test("conflict copies and notes too large to sync are marked", async () => {
  writeFileSync(
    join(notesFolderOf(P), CONFLICT_NOTE),
    "---\ntype: Concept\ntitle: Hash Tracking\n---\n\n# Hash Tracking\n\nThe offline draft.\n",
  );
  writeFileSync(
    join(notesFolderOf(P), BIG_NOTE),
    `# Trace log\n\n${"seen = {4, 7, 1}\n".repeat(40_000)}`,
  );
  await untilText(syncLine(P), "2 notes to check");
  await capture(P, "notes-to-check-line");
  await ownName(P).click();
  await sheet(P).getByText("Conflict copy").waitFor();
  await sheet(P).getByText("Not synced").waitFor();
  await capture(P, "sheet-notes-to-check");

  // The conflict copy, from the sheet: marked on the note, with the way to the original.
  await sheet(P)
    .locator(".kv")
    .filter({ hasText: "Conflict copy" })
    .getByRole("button", { name: "Open" })
    .click();
  await pageOf(P).getByTestId("conflict-notice").waitFor();
  await capture(P, "conflict-note");

  // Both marked in the tree.
  await side(P)
    .getByRole("navigation", { name: "Path" })
    .getByRole("button", { name: "arrays" })
    .click();
  const big = side(P)
    .locator(".tree")
    .getByRole("button", { name: /^hash-tracking-trace-log\.md/ });
  await untilText(big, "not synced");
  await untilText(
    side(P)
      .locator(".tree")
      .getByRole("button", { name: /^hash-tracking\.conflict-/ }),
    "conflict copy",
  );
  await capture(P, "own-tree-marks");
  await big.click();
  await pageOf(P).getByTestId("oversized-notice").waitFor();
  await capture(P, "oversized-note");
});

test("the active computer: cover, takeover, switch back, and the account's name everywhere", async () => {
  // Pia types into a note on her laptop, the active computer.
  const editor = await openHashNoteEditor(P);
  const note = readFileSync(join(notesFolderOf(P), HASH_NOTE), "utf8");
  const typed = `${note.replace(/^---\n[\s\S]*?\n---\n/, "")}\nTyped on the laptop just before the switch.\n`;

  // Her desk computer, set up locally as "Somebody", signs in: it starts inactive, under the
  // cover, and shows the account's name, not its own.
  // The desk waits for the laptop's handover well past the laptop's grace window.
  const desk = await launch(P2, { PREPAIR_SESSION_HANDOFF_MS: "10000" });
  await browser(P2, { kind: "sign-in", email: email("pia") });
  await ownName(P2).click();
  await sheet(P2).getByRole("button", { name: "Sign in with Google" }).click();
  assert.equal(await coverIn(P2, "inactive"), "prepair is active on Laptop");
  await untilText(ownName(P2), "Pia L");
  // Focus is on the one action, and keys do nothing underneath.
  const action = cover(P2).getByRole("button", { name: "Use this computer" });
  await untilCondition(
    () => desk.evaluate(() => document.activeElement?.textContent === "Use this computer"),
    "focus on the cover's action",
  );
  await desk.keyboard.press("ControlOrMeta+t");
  await desk.keyboard.press("ControlOrMeta+[");
  await desk.keyboard.press("Escape");
  assert.equal(await desk.getByRole("menu", { name: "New tab" }).count(), 0);
  assert.equal(await coverIn(P2, "inactive"), "prepair is active on Laptop");
  // A click on the app underneath lands on the cover.
  const box = await mainNav(P2)
    .getByRole("button", { name: /^Ladder/ })
    .boundingBox();
  assert.ok(box);
  await desk.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await heading(desk, "Today");
  await capture(P2, "inactive-on-start");

  // The edit lands on the laptop's note, then the desk takes over at once.
  await editor.fill(typed);
  await action.click();
  await coverIn(P, "handing-off");
  await capture(P, "handing-off");
  await coverIn(P2, "taking-over");
  await capture(P2, "taking-over");
  assert.equal(await coverIn(P, "inactive"), "prepair is active on Desk PC");
  await cover(P2).waitFor({ state: "detached", timeout: 30_000 });
  // The sheet the desk signed in from was waiting under the cover.
  await sheet(P2).getByRole("button", { name: "Done" }).click();
  await capture(P, "no-longer-active");
  // The note typed just before the switch reached the desk.
  await untilCondition(
    () =>
      readFileSync(join(notesFolderOf(P2), HASH_NOTE), "utf8").includes("just before the switch"),
    "the laptop's last edit on the desk",
  );
  // Under the cover the laptop kept its open note and the text in it.
  assert.match((await editor.textContent()) ?? "", /just before the switch/);
  // Skipping placement in the laptop's setup declined it for the account: the desk offers none.
  await untilCondition(async () => {
    const ranked = await desk.evaluate(() => window.prepair.getRanked());
    return (
      ranked.tracks.dsa.placement === null && ranked.tracks["system-design"].placement === null
    );
  }, "the laptop's decline on the desk");
  assert.equal(await desk.getByRole("button", { name: /^Keep / }).count(), 0);

  // The desk's Settings edit the account: the laptop and Quin see the rename live.
  await openSettingsOn(P2, "Profile");
  assert.equal(await settings(P2).getByLabel("Display name").inputValue(), "Pia L");
  assert.equal(await settings(P2).getByRole("radio", { name: "Turtle" }).isChecked(), true);
  await settings(P2).getByLabel("Display name").fill("Pia Lee");
  await settings(P2).getByRole("button", { name: "Save profile" }).click();
  await untilText(ownName(P), "Pia Lee");
  await mainNav(Q).getByRole("button", { name: "Pia Lee's notes" }).waitFor({ timeout: 30_000 });
  await capture(P2, "settings-profile-signed-in");
  assert.equal(localIdentity(P2).name, "Somebody", "the desk's own name is left alone");

  // The laptop's LeetCode username is the account's, so the desk shows it; the desk changes it.
  await openSettingsOn(P2, "LeetCode");
  await leetcodeShows(P2, "pia_codes");
  await settings(P2).getByLabel("LeetCode username").fill("pia_lee");
  await settings(P2).getByRole("button", { name: "Save", exact: true }).click();
  await untilText(settings(P2).getByTestId("leetcode-line"), "Found pia_lee: 46 solved");
  await capture(P2, "settings-leetcode-signed-in");
  await closeSettings(P2);

  // Offline, the laptop cannot take over, and says so.
  await proxyP.down();
  await cover(P).getByRole("button", { name: "Use this computer" }).click();
  await untilText(cover(P).getByRole("alert"), "You are offline. Reconnect to switch.");
  await capture(P, "takeover-offline");
  await proxyP.up();
  // Back online (the line then reads "2 notes to check", which outranks "Synced").
  await untilCondition(
    async () => !((await syncLine(P).textContent()) ?? "").includes("Offline"),
    "the laptop back online",
  );

  // Switching back: the laptop is active again with its note as it was, the desk is covered.
  await cover(P).getByRole("button", { name: "Use this computer" }).click();
  await cover(P).waitFor({ state: "detached", timeout: 30_000 });
  assert.equal(await coverIn(P2, "inactive"), "prepair is active on Laptop");
  assert.match((await editor.textContent()) ?? "", /just before the switch/);
  await capture(P, "switched-back");
  // The desk's LeetCode username reached the laptop.
  await openSettingsOn(P, "LeetCode");
  await leetcodeShows(P, "pia_lee");
  await closeSettings(P);
  await capture(P2, "inactive-after-switch-back");
});

test("a launch while the active computer is gone checks, then takes over; sign-out restores the local name", async () => {
  // The laptop dies while active; the desk starts again and probes it for longer than a second.
  await crashApp(P);
  // The desk's profile is made one from 0.2.0, with What's new to show at its next launch.
  await pageOf(P2).evaluate(() => localStorage.removeItem("prepair.whatsNew.v1"));
  await quit(P2);
  await launch(P2, { PREPAIR_SESSION_PROBE_MS: "4000" });
  assert.equal(await coverIn(P2, "checking"), "Checking for prepair on Laptop");
  assert.equal(await pageOf(P2).getByTestId("whats-new").count(), 0, "not under the cover");
  await capture(P2, "checking");
  await cover(P2).waitFor({ state: "detached", timeout: 30_000 });
  // Once the cover has gone, What's new shows; Esc closes it.
  await pageOf(P2).getByTestId("whats-new").waitFor();
  await capture(P2, "whats-new-after-cover");
  await pageOf(P2).keyboard.press("Escape");
  await pageOf(P2).getByTestId("whats-new").waitFor({ state: "detached" });
  await untilText(ownName(P2), "Pia Lee");

  // Signing out brings back this computer's own name.
  await ownName(P2).click();
  await sheet(P2).getByRole("button", { name: "Sign out" }).click();
  // With changes still to upload, Sign out asks once more.
  if (await sheet(P2).isVisible()) {
    await sheet(P2).getByRole("button", { name: "Sign out" }).click();
  }
  await untilText(ownName(P2), "Somebody");
  await untilText(syncLine(P2), "Sign in");
  await openSettingsOn(P2, "Profile");
  assert.equal(await settings(P2).getByLabel("Display name").inputValue(), "Somebody");
  await capture(P2, "signed-out-local-name");
  // Signed out, the desk shows its own LeetCode username, which it never set.
  await openSettingsOn(P2, "LeetCode");
  await leetcodeShows(P2, "");
});
