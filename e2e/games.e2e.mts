// End-to-end test of ranked play at the level of main's typed IPC: placement probes, promotion
// games, rank defences, weekly drops, next-day reimplementations and spaced reviews, in built app
// instances with their own user data and notes folders, against the isolated Convex backend and
// WorkOS emulator of ./cloud.mts. Items are marked by the real drill engine and, for judged
// parts and the oral defence, by the player's Claude Code, once per game.
// Solo players run on a clock moved into January 2027 (PREPAIR_CLOCK_OFFSET_MS, set in main as
// the test goes), so they can cross days and weeks; they are signed out, so the server never sees
// those times. Signed-in players keep the machine's time, since the server dates attempts no
// later than its own clock; a partner's weekly drops are seen by moving the viewer's clock.
// Right answers come from the content files through e2e/answers.ts, found by reading the game's
// start attempt from the player's own log on disk: the page never sees which items a game uses.
// Results go to artifacts/e2e-games/<timestamp>/result.json.
//
// Ways ranked play can fail, and the test that covers each:
// - Placement is offered to a player who has played, or not to a new one; a passed probe does not
//   place above its tier or a failed one does not end placement; placement after play changes a
//   rank: "placement".
// - An old log (items and recall matches from before games) folds to another rank: "an old log
//   folds as before".
// - Placement for players who already played (0.2.1): a player with earlier attempts is not
//   offered placement; playing it does not replace the tier, subtier and RR, keeps the RR earned
//   before, pays again for items already solved, or resets the rank twice (a second start, a
//   double click, the same end on two computers); the offer keeps the weekly drop from running;
//   a promotion or defence game starts while placement is on offer, or a placement while a
//   promotion game is open: "placement after play".
// - A decline is not kept for good: placement is offered again after a restart, or on the
//   account's other computer; a decline while a game is open changes its result; the server and
//   the app fold the choice differently: "one account, two computers".
// - Retaking placement (0.2.3): a retake is offered while placement is on offer, in a track that
//   is not open yet or during a game; it does not put the first probe back, or changes the rank
//   before a probe is played; clicked twice it is recorded twice; the retaken probe's result does
//   not replace the rank, also with a lower one; Setup does not show the offer after the click:
//   "placement". The server refuses the choice or folds it differently from the app, the other
//   computer is not offered the probe, or an inactive computer can retake: "one account, two
//   computers".
// - Probe size by tier (0.2.4): a probe runs for another time than its tier's (12 minutes at
//   Bronze, 15 at Silver, up to 30 at Master); the work drawn is estimated to take longer than
//   that time; a probe lacks a trace or its one coding item; a higher tier's longer
//   probe holds no more work than a lower tier's; the same seed draws different items twice; the
//   offer or Setup names a time the game does not run for: "placement", and failure mode 30 of
//   drills.test.ts, which draws every tier's probe for many seeds.
// - The answer review of a game: it is served while the game runs; its marks or answers belong to another part, or its credits differ from the
//   result's; a part never reached is missing, shows no correct answers, or changes the score; a
//   failed hidden test does not name its call and expected value; an unmarked answer is shown as
//   wrong or gives its answer away; the review is lost by a restart, or shown for another game;
//   Review answers does not open, or its way back or its Practise link does not lead out:
//   "placement". A promotion or defence game has none, or its oral defence shows no feedback, no
//   strong answers on the same skills, or the judge's own instructions, answered or never reached:
//   "promotion pass", "promotion demote" and "weekly drops and the rank defence".
// - A submitted reimplementation or spaced review does not show what its failed hidden tests
//   called and expected, or names them before it is submitted: "reimplementation and spaced review".
// - A game view names its subconcept, pattern or item, or carries a ref, hidden test or answer:
//   "placement" and "promotion pass".
// - The promotion game opens below 100 RR in subtier 3, a pass does not promote, exactly 80 percent
//   passes, a 40 to 80 percent result does not cost RR or start the cooldown, the cooldown does
//   not hold, or below 40 does not demote: "promotion pass", "promotion miss", "promotion demote".
// - Quitting mid-game loses the game or its answers, a game resumed after its time ran out can
//   still be answered, or one that ran out while the app was closed is never scored (a way to
//   dodge a result): "promotion miss".
// - Finishing twice pays twice, or a finished game takes answers: "promotion pass".
// - The weekly drop applies twice, is not applied while away, drops below the lowest rank, or is
//   not shown as "since you last looked" once and only once: "weekly drops and the rank defence".
// - A defence game is offered outside its window, a pass does not hold the rank, a fail does not
//   drop it, or a defence in progress when the week ends drops the rank anyway: the same test.
// - Day boundaries: a reimplementation due on the day of the solve, not due at midnight, paying
//   twice, or due again after a pass; a spaced review that ignores its interval, a fail that
//   costs no RR or does not reset the interval: "reimplementation and spaced review".
// - Drills, matches, the assistant or due work stay open during a game: "a game closes the rest".
// - A write (starting, answering, finishing, due work) is accepted on an inactive computer, a game
//   started on one computer cannot resume on another, or the same game finished on two computers
//   counts twice or differently on the server: "one account, two computers".
// - New attempt kinds are refused by the server, an attempt uploaded twice counts twice, the
//   server's fold (or its replay) differs from the app's, or a player from before games has no
//   game state: "one account, two computers" and "recompute".
// - The partner does not see a game result, or a weekly drop shows on one computer but not
//   another (it derives from timestamps and the viewer's clock): "the partner sees games and drops".
//
// The screens (direction B of design/mocks/games) are driven by clicking, and every state is
// saved as a numbered screenshot beside result.json. Ways the screens can fail, and the test that
// covers each:
// - Placement is not offered as Setup's last step, or starting it leaves setup unfinished; probes
//   do not follow one another; the final placement is not shown: "placement".
// - A double click on lock-in skips a part, or one on finish ends the game twice: "placement"
//   and "promotion demote".
// - A game resumed after a restart opens on the wrong part or without its answers, or loses the
//   draft that was being typed; time running out while typing loses what was typed (drafts are
//   saved as typing pauses, and once more as time runs out): "promotion miss".
// - The result is lost after a restart, or shown again once the player has continued:
//   "promotion miss".
// - Today's next work is not the player's: it names a subconcept of a tier they are not in, one
//   they finished or one they never chose while another is under way, or the wrong step of it;
//   Start opens another row than the one named; lessons read are forgotten by a restart; or a
//   subconcept shows as mastered that the log does not say is: "Today's next work".
// - Navigation, Settings, the account sheet or the assistant stay usable during a game or due
//   work: "promotion pass" and "reimplementation and spaced review".
// - The coding part's Run does nothing: "promotion pass".
// - A trace part's program is cut short while there is room to spare, or its question sits low in
//   the pane instead of straight under the program: "promotion pass".
// - An update that removes an item, or a whole kind of item, while a game is open loses the
//   game's other answers, stops it from opening or finishing, or scores the removed part:
//   "an item removed during a game".
// - With no header on the pane, a kind of part is left without its Lock in: every test locks in
//   each part through the screen (lockInAll). Or a coding part's Lock in is off screen under a
//   long editor: "promotion pass".
// - Claude Code not ready when a game needs the judge: the game does not start and the card says
//   why: "Claude Code not ready".
// - The offers on Today and the Ladder show the wrong state (available, cooling down with its
//   time, the defence, a near drop): "promotion pass", "promotion demote", "weekly drops and the
//   rank defence".
// - A weekly drop notice is not shown, or shown again after it was dismissed: "weekly drops and
//   the rank defence".
// - A due item that stops being due while open is submitted anyway, or its result is not shown
//   with its RR: "reimplementation and spaced review".
// - The computer becoming inactive mid-game: main refuses its writes ("one account, two
//   computers") and the session cover sits over the game, which stays mounted beneath it, as for
//   every screen (e2e/account.e2e.mts).
// - The update row shows in a build without an update feed: "placement" (its states are driven
//   in e2e/update.e2e.mts).
//
// Not driven here, and why they hold: a device clock ahead of the server's changes only what that
// device shows until its attempts upload, since the server dates them no later than its own clock
// and every device folds that date; ranked work that arrives late by sync, dated before a drop that was already shown, undoes that
// drop wherever the log is folded, because drops are worked out from the log's timestamps.
//
// Runs under Node's test runner, like the other app suites. Run with `bun run test:e2e:games`,
// which builds first. Needs Claude Code signed in, and the network once for the backend binary.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import type {
  Answer,
  AssistantEvent,
  GameKind,
  GameResult,
  GameReview,
  GameView,
  ItemRef,
  LadderSnapshot,
} from "../src/shared/ipc";
import type { Attempt, GamePart } from "../src/shared/ladder";
import type { PlayedAnswers } from "./answers";
import {
  appOf,
  backendUrl,
  baseEnv,
  convexCli,
  launch,
  type Person,
  type Player,
  pageOf,
  quit,
  root,
  signIn,
  startCloud,
  stopCloud,
  table,
  takeOver,
  tokenFor,
  untilCondition,
  untilLadder,
  untilSession,
  work,
} from "./cloud.mts";

const artifactDir = join(
  root,
  "artifacts",
  "e2e-games",
  new Date().toISOString().replace(/[:.]/g, "-"),
);
const checks: { name: string; detail: string }[] = [];
function passed(name: string, detail: string): void {
  checks.push({ name, detail });
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
/** Solo players' "now": a Monday at noon, local time, in January 2027. */
const T = new Date(2027, 0, 4, 12).getTime();

const GOLD = [
  "dsa.searching-and-sorting.binary-search-basics",
  "dsa.searching-and-sorting.elementary-sorting",
  "dsa.arrays.hash-tracking",
  "dsa.arrays.frequency-counting",
  "dsa.arrays.complement-and-index-lookup",
  "dsa.two-pointers.converging-pointers",
  "dsa.two-pointers.read-and-write-pointers",
  "dsa.linked-lists.traversal-and-deletion",
  "dsa.linked-lists.fast-and-slow-pointers",
  "dsa.stacks.stack-matching",
] as const;
const SORTING = "dsa.searching-and-sorting.elementary-sorting";

// ---------------------------------------------------------------------------------------------
// Players, clocks and logs

function solo(name: string): Player {
  return {
    name,
    person: "ada",
    character: "crab",
    userData: join(work, name),
    url: () => backendUrl,
  };
}

/**
 * Launches a player with main's clock at `at` (the machine's time when omitted). With `until`
 * "window" it waits for any first screen, such as a game resumed at launch.
 */
function start(player: Player, at?: number, until?: "today" | "window"): Promise<unknown> {
  return launch(
    player,
    at === undefined ? {} : { PREPAIR_CLOCK_OFFSET_MS: String(at - Date.now()) },
    until,
  );
}

let shots = 0;
/** Saves a numbered screenshot of the player's window, named for the mock state it matches. */
async function shot(p: Player, name: string): Promise<void> {
  const page = pageOf(p);
  await page.waitForFunction(() => [...document.images].every((img) => img.complete));
  shots += 1;
  await page.screenshot({
    path: join(artifactDir, `${String(shots).padStart(2, "0")}-${name}.png`),
  });
}

/** Reloads the window, so the page reads ranked status afresh after main's clock moved. */
async function reload(p: Player): Promise<void> {
  await pageOf(p).reload();
  await pageOf(p).waitForSelector('[data-testid="game"], [data-testid="game-result"], h1');
}

/** Waits until the game screen shows part `n` (0-based). */
const onPart = (p: Player, n: number) =>
  pageOf(p).locator(`[data-testid="game"][data-part="${n}"]`).waitFor();

/**
 * Locks in parts `from` to the last through the screen, each as it shows, then finishes the game
 * and waits for its result. `each` runs on a part before it is locked in.
 */
async function lockInAll(
  p: Player,
  count: number,
  from = 0,
  each?: (part: number) => Promise<void>,
): Promise<void> {
  for (let i = from; i < count; i++) {
    await onPart(p, i);
    await each?.(i);
    const name = i === count - 1 ? "Finish game" : "Lock in, next";
    await pageOf(p).getByRole("button", { name, exact: true }).click();
  }
  await pageOf(p).getByTestId("game-result").waitFor({ timeout: 300_000 });
}

/**
 * The trace on screen (app.css `.drill.staged`): its question starts straight under the program,
 * which is cut short only when the two fill the pane.
 */
async function stemComesFirst(p: Player): Promise<void> {
  const layout = await pageOf(p).evaluate(() => {
    const drill = document.querySelector<HTMLElement>(".drill.staged");
    const stem = drill?.querySelector<HTMLElement>(":scope > .stem");
    const questions = drill?.querySelector<HTMLElement>(":scope > .qs");
    if (!drill || !stem || !questions) return null;
    return {
      display: getComputedStyle(drill).display,
      stemCut: stem.scrollHeight - stem.clientHeight,
      gap: questions.getBoundingClientRect().top - stem.getBoundingClientRect().bottom,
      spare: drill.getBoundingClientRect().bottom - questions.getBoundingClientRect().bottom,
    };
  });
  assert.ok(layout, "a stem over questions");
  assert.equal(layout.display, "flex", "a column, not .ws's grid");
  assert.ok(layout.gap <= 16, `the question starts ${layout.gap}px under the program`);
  assert.ok(
    layout.stemCut <= 1 || layout.spare <= 2,
    `the program is cut by ${layout.stemCut}px with ${layout.spare}px to spare under the question`,
  );
}

/** Ends the game on screen through the rail's End game and its confirmation. */
async function endGameNow(p: Player): Promise<void> {
  const page = pageOf(p);
  await page.getByRole("button", { name: "End game" }).click();
  await page.getByRole("button", { name: "End game" }).last().dblclick();
  await page.getByTestId("game-result").waitFor({ timeout: 60_000 });
}

/** The result's outcome as the screen shows it. */
const outcome = (p: Player) => pageOf(p).getByTestId("game-result").getAttribute("data-outcome");

/** Ends attempts of a game in the player's log. */
const ends = (p: Player, gameId: string) => logOf(p).filter((a) => a.id === `${gameId}:end`).length;

/** Moves main's clock to `at`. */
async function setClock(player: Player, at: number): Promise<void> {
  await appOf(player).evaluate((_electron, offset) => {
    process.env.PREPAIR_CLOCK_OFFSET_MS = String(offset);
  }, at - Date.now());
}

/** A recall match at 100 percent: it masters the subconcept and pays 30 RR. */
const mastery = (id: string, subconceptId: string, at: number): Attempt => ({
  id,
  at,
  subconceptId,
  contentVersion: "e2e",
  kind: "recall",
  percent: 100,
  voided: false,
});

/** Placement declined in both tracks at `at`, as a player who kept their rank has done. */
const declined = (prefix: string, at: number): Attempt[] =>
  (["dsa", "system-design"] as const).map((track) => ({
    id: `${prefix}-decline-${track}`,
    at,
    contentVersion: "",
    kind: "placement-choice",
    track,
    choice: "decline",
  }));

/** Writes a solo player's attempt log before their first launch, as an earlier version did. */
function seedLog(player: Player, attempts: Attempt[]): void {
  mkdirSync(player.userData, { recursive: true });
  writeFileSync(
    join(player.userData, "ladder-attempts.jsonl"),
    attempts.map((a) => `${JSON.stringify(a)}\n`).join(""),
  );
}

/** Adds attempts to a solo player's log while their app is closed. */
function addToLog(player: Player, attempts: Attempt[]): void {
  appendFileSync(
    join(player.userData, "ladder-attempts.jsonl"),
    attempts.map((a) => `${JSON.stringify(a)}\n`).join(""),
  );
}

/** A drill, exercise or question answered all right. */
const solved = (subconceptId: string, ref: string, at: number): Attempt => {
  const [section, itemId = ""] = ref.split("/");
  return {
    id: `${subconceptId.split(".").at(-1)}-${itemId}`,
    at,
    subconceptId,
    contentVersion: "e2e",
    kind: "item",
    section: section as ItemRef["section"],
    itemId,
    got: 1,
    of: 1,
    correct: true,
    complete: true,
  };
};

/** Every attempt in every log under the player's user data folder. */
function logOf(player: Player): Attempt[] {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/^(ladder|pending)-attempts\.jsonl$/.test(name)) files.push(path);
    }
  };
  walk(player.userData);
  return files.flatMap((f) =>
    readFileSync(f, "utf8")
      .split("\n")
      .filter((l) => l.trim())
      .map((l) => JSON.parse(l) as Attempt),
  );
}

/** A game's parts, from its start attempt in the player's log. */
function partsOf(player: Player, gameId: string): GamePart[] {
  const found = logOf(player).find((a) => a.id === gameId && "phase" in a && a.phase === "start");
  assert.ok(found && "parts" in found, `the start of ${gameId} is in the log`);
  return found.parts;
}

/** True when `a` is within `slack` of `b`: main's clock keeps running while the test waits. */
const near = (a: number | null | undefined, b: number, slack = 10 * MINUTE) =>
  typeof a === "number" && a >= b && a - b <= slack;

const ranked = (p: Player) => pageOf(p).evaluate(() => window.prepair.getRanked());
const ladderOf = (p: Player) => pageOf(p).evaluate(() => window.prepair.getLadder());
const startGame = (p: Player, track: "dsa" | "system-design", kind: GameKind) =>
  pageOf(p).evaluate((a) => window.prepair.startGame(a.track, a.kind), { track, kind });
const finishGame = (p: Player, gameId: string) =>
  pageOf(p).evaluate((id) => window.prepair.finishGame(id), gameId);
const dsaRank = (s: LadderSnapshot) => {
  const t = s.me.tracks.dsa;
  return t.state === "ranked" ? t.rank : null;
};
const rankText = (s: LadderSnapshot) => {
  const r = dsaRank(s);
  return r ? `${r.tier} ${r.subtier} ${r.rr}` : "locked";
};

// ---------------------------------------------------------------------------------------------
// Right answers, from the content files

const played: Record<string, PlayedAnswers> = {};

function loadAnswers(ids: string[]): void {
  const missing = ids.filter((id) => !(id in played));
  if (missing.length === 0) return;
  const run = (args: string[]) =>
    JSON.parse(
      execFileSync("bun", ["e2e/answers.ts", ...args], { cwd: root, env: baseEnv() }).toString(),
    );
  Object.assign(played, run(missing));
}

/** The solution a coding answer gives, as the oral defence talks about it. */
function solutionText(answer: Answer | null): string {
  if (answer?.kind === "code") {
    const p = answer.program;
    return typeof p === "string" ? p : p.map((f) => `# ${f.path}\n${f.code}`).join("\n\n");
  }
  if (answer?.kind === "form") return Object.values(answer.fields).join("\n\n");
  return "";
}

/**
 * The right answer to each part, or null to leave it unanswered. The oral defence is written by
 * Claude Code as a prepared player would (e2e/defend.ts), about the coding answer given here.
 */
function rightAnswers(
  view: GameView,
  parts: GamePart[],
  skip: (p: GamePart) => boolean = () => false,
) {
  loadAnswers([
    ...new Set(parts.flatMap((p) => (p.category === "defence" ? [] : [p.subconceptId]))),
  ]);
  const answers = parts.map((part): Answer | null => {
    if (skip(part) || part.category === "defence") return null;
    const found = played[part.subconceptId]?.[`${part.section}/${part.itemId}`];
    assert.ok(found, `a recorded answer for ${part.subconceptId} ${part.itemId}`);
    return found.right;
  });
  for (const [i, part] of parts.entries()) {
    if (part.category !== "defence" || skip(part)) continue;
    const input = JSON.stringify({
      questions: view.parts[i]?.item.prompt ?? [],
      solution: solutionText(answers[part.of] ?? null),
    });
    const text = execFileSync("bun", ["e2e/defend.ts"], { cwd: root, env: baseEnv(), input })
      .toString()
      .trim();
    assert.ok(text.length > 0, "a defence was written");
    answers[i] = { kind: "written", text };
  }
  return answers;
}

async function answerAll(
  player: Player,
  view: GameView,
  answers: (Answer | null)[],
): Promise<GameView> {
  let last = view;
  for (const [part, answer] of answers.entries()) {
    if (!answer) continue;
    last = await pageOf(player).evaluate(
      (a) => window.prepair.answerGamePart(a.id, a.part, a.answer),
      {
        id: view.id,
        part,
        answer,
      },
    );
  }
  return last;
}

/** Checks a game view shows no subconcept, item or answer. */
function assertUnlabelled(view: GameView, parts: GamePart[]): void {
  const json = JSON.stringify(view);
  for (const part of parts) {
    if (part.category === "defence") continue;
    assert.ok(!json.includes(part.subconceptId), `the view does not name ${part.subconceptId}`);
  }
  assert.ok(!/"ref"|"reference"|"tests":\[|"expected"|"looksFor"|"recorded"/.test(json));
  for (const p of view.parts) {
    assert.match(p.title, /^(Trace|Scenarios|Problem|Oral defence)( \d)?$/);
    assert.equal(p.item.title, p.title);
  }
}

const reviewOf = (p: Player, gameId: string) =>
  pageOf(p).evaluate((id) => window.prepair.getGameReview(id), gameId);

/** The review has the result's parts, in order, with their items' subconcepts and credits. */
function assertReviewMatches(review: GameReview, result: GameResult, parts: GamePart[]): void {
  assert.equal(review.gameId, result.gameId);
  assert.deepEqual(
    review.parts.map((x) => x.subconcept?.id),
    parts.map((x) => {
      const about = x.category === "defence" ? parts[x.of] : x;
      return about?.category === "defence" ? undefined : about?.subconceptId;
    }),
  );
  for (const [i, part] of review.parts.entries()) {
    const shown = result.parts[i];
    assert.equal(part.item.title, shown?.title);
    assert.ok(part.marks);
    assert.equal(shown?.credit, part.marks.score.got / part.marks.score.of);
    if (part.item.kind === "code") assert.equal(part.marks.cases?.length, part.item.tests);
  }
}

/**
 * The review of a game with an oral defence, opened on it from the result on screen: the defence
 * shows strong answers on the same skills and nothing written for the judge.
 */
async function defenceOnScreen(p: Player, gameId: string, name: string): Promise<void> {
  const page = pageOf(p);
  const result = await pageOf(p).evaluate((id) => window.prepair.getGameResult(id), gameId);
  const review = await reviewOf(p, gameId);
  assert.ok(review);
  assertReviewMatches(review, result, partsOf(p, gameId));
  const defence = review.parts.at(-1);
  assert.ok(defence?.marks?.examples?.length, "strong answers on the same skills");
  assert.ok(!JSON.stringify(review).includes("For context only"), "the judge's context stays out");
  await page.getByRole("button", { name: "Review answers" }).click();
  await page.getByTestId("game-review").waitFor();
  await page.getByTestId("rail-item").last().click();
  const shown = (await page.getByTestId("review-part").textContent()) ?? "";
  assert.match(shown, /Strong answers to other questions/);
  await shot(p, name);
  await page.getByRole("button", { name: "Back to result" }).click();
  await page.getByTestId("game-result").waitFor();
}

/**
 * The review of the result on screen, a probe answered with `given` (the first part right, the
 * rest wrong), by clicking: each part's marks, a restart, the way back, and the Practise link,
 * which leaves the result for Today to be opened next.
 */
async function reviewOnScreen(
  p: Player,
  gameId: string,
  parts: GamePart[],
  given: (Answer | null)[],
): Promise<void> {
  const result = (await ranked(p)).lastResult;
  const review = await reviewOf(p, gameId);
  assert.ok(review && result);
  assertReviewMatches(review, result, parts);
  assert.deepEqual(
    review.parts.map((x) => x.answer),
    given,
  );
  assert.equal(review.parts[0]?.marks?.correct, true);
  assert.ok(review.parts.slice(1).every((x) => x.marks?.correct === false));

  const open = async () => {
    await pageOf(p).getByRole("button", { name: "Review answers" }).click();
    await pageOf(p).getByTestId("game-review").waitFor();
  };
  await open();
  let page = pageOf(p);
  const row = (n: number) => page.getByTestId("rail-item").nth(n);
  assert.equal(await row(1).getAttribute("aria-current"), "step", "it opens on the first mistake");
  await shot(p, "place-review-mistake");
  await row(0).click();
  assert.equal(await page.locator('.qnav [data-mark="wrong"]').count(), 0, "the trace is right");
  await shot(p, "place-review-trace");
  const coding = parts.length - 1;
  await row(coding).click();
  await page.locator('.gb-split[data-testid="review-part"]').waitFor();
  const marks = review.parts[coding]?.marks;
  const failing = marks?.code?.tests.find((t) => t.outcome !== "passed");
  assert.ok(marks?.cases && failing);
  const hidden = marks.cases[failing.index];
  assert.ok(hidden);
  const shown = (await page.locator(`[data-part="test-${failing.index + 1}"]`).textContent()) ?? "";
  assert.ok(shown.includes(hidden.call), `the failed test names its call: ${shown}`);
  assert.ok(shown.includes("expected" in hidden ? hidden.expected : hidden.raises), shown);
  assert.ok(await page.locator("details.changed .listing").isVisible(), "the reference is open");
  await shot(p, "place-review-problem");
  await page.getByRole("button", { name: "Back to result" }).click();
  await page.getByTestId("game-result").waitFor();

  // The review is kept with the result across a restart.
  await quit(p);
  p.firstRun = false;
  await start(p, T + HOUR, "window");
  page = pageOf(p);
  await page.getByTestId("game-result").waitFor();
  assert.deepEqual(await reviewOf(p, gameId), review);
  await open();

  // Practise leaves for good, so it asks first.
  const name = review.parts[1]?.subconcept?.name ?? "";
  await page.getByRole("button", { name, exact: true }).click();
  await shot(p, "place-review-leave");
  await page.getByRole("button", { name: "Stay" }).click();
  await page.getByTestId("game-review").waitFor();
  await page.getByRole("button", { name, exact: true }).click();
  await page.getByRole("button", { name: "Leave review" }).click();
  await page.getByRole("heading", { level: 1, name }).waitFor();
  await shot(p, "place-review-practise");
}

// ---------------------------------------------------------------------------------------------

before(async () => {
  mkdirSync(artifactDir, { recursive: true });
  await startCloud();
});

after(async () => {
  writeFileSync(
    join(artifactDir, "result.json"),
    `${JSON.stringify({ backend: backendUrl, solo: new Date(T).toISOString(), checks }, null, 2)}\n`,
  );
  await stopCloud();
});

test("an old log folds as before", async () => {
  // Ten masteries and a drill from before games existed, with a three-week gap between them: they
  // fold to Gold 3 at 100 RR, as they did. Placement is offered now (0.2.1), and comes first.
  const old = solo("old");
  const at = Date.UTC(2026, 10, 2);
  seedLog(old, [
    ...GOLD.slice(0, 5).map((id, i) => mastery(`old-m${i}`, id, at + i * MINUTE)),
    ...GOLD.slice(5).map((id, i) => mastery(`old-n${i}`, id, at + 3 * WEEK + i * MINUTE)),
  ]);
  await start(old, Date.UTC(2026, 11, 10));
  const snapshot = await ladderOf(old);
  assert.equal(rankText(snapshot), "gold 3 100");
  const status = await ranked(old);
  assert.equal(status.tracks.dsa.placement?.tier, "bronze");
  assert.deepEqual(status.tracks.dsa.promotion, {
    state: "locked",
    tier: "gold",
    why: "Play placement or keep your rank first",
  });
  assert.equal(status.tracks.dsa.drops.length, 0);
  await quit(old);
  passed(
    "old log",
    "items and recall matches with a three-week gap before 16 Dec 2026 fold to Gold 3 100 with no drops; placement is offered and the promotion game waits for it",
  );
});

test("placement", async () => {
  // A new player: Setup's last step offers placement, and the probes run one after another.
  const p: Player = { ...solo("placement"), firstRun: true };
  await start(p, T);
  const page = pageOf(p);
  let status = await ranked(p);
  assert.deepEqual(status.tracks.dsa.placement?.probes, [
    "bronze",
    "silver",
    "gold",
    "platinum",
    "diamond",
    "master",
  ]);
  assert.equal(status.tracks["system-design"].placement?.tier, "gold");
  assert.equal(status.tracks.dsa.nextDropAt, null);
  assert.equal(await page.evaluate(() => window.prepair.getUpdateStatus()), null);

  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Display name").fill("Ada");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("heading", { level: 1, name: "Placement" }).waitFor();
  const probes = page.getByTestId("placement-probes");
  assert.match((await probes.textContent()) ?? "", /Bronze probe12 minPass: Silver 1/);
  assert.match((await probes.textContent()) ?? "", /Silver probe15 min, after a Bronze pass/);
  assert.match((await probes.textContent()) ?? "", /Gold probe20 min, after a Silver pass/);
  await shot(p, "place-offer");
  await page.getByRole("button", { name: "Start DSA placement" }).click();
  await page.getByTestId("game").waitFor();
  assert.equal(await page.getByTestId("game").getAttribute("data-kind"), "placement");
  assert.equal(await page.getByRole("navigation", { name: "Main" }).count(), 0, "no sidebar");
  assert.equal(await page.getByTestId("update-button").count(), 0, "no update row without a feed");
  await shot(p, "place-probe");

  const view = await pageOf(p).evaluate(() => window.prepair.getGame());
  assert.ok(view);
  const parts = partsOf(p, view.id);
  // A Bronze probe runs 12 minutes and holds traces, then scenarios, then one coding item.
  assert.match(parts.map((x) => x.category).join(","), /^(trace,)+(trigger,)+coding$/);
  assert.equal(view.endsAt - view.startedAt, 12 * MINUTE);
  assertUnlabelled(view, parts);
  assert.equal(await reviewOf(p, view.id), null, "no review while the probe runs");
  await assert.rejects(startGame(p, "system-design", "placement"), /in progress/);
  await answerAll(p, view, rightAnswers(view, parts));
  // Reopened, the screen shows the saved answers; a double click on lock-in moves one part.
  await reload(p);
  await onPart(p, 0);
  await page.getByRole("button", { name: "Lock in, next" }).dblclick();
  await onPart(p, 1);
  await page.waitForTimeout(500);
  assert.equal(await page.getByTestId("game").getAttribute("data-part"), "1");
  await lockInAll(p, parts.length, 1);
  assert.equal(await outcome(p), "probe-passed");
  const result = (await ranked(p)).lastResult;
  assert.ok(result);
  assert.equal(result.passed, true, JSON.stringify(result));
  assert.deepEqual(result.after, { tier: "silver", subtier: 1, rr: 0 });
  assert.equal(result.nextProbe, "silver");
  // Finishing again returns the same result and changes nothing.
  assert.deepEqual(await finishGame(p, view.id), result);
  await page.getByText("Next: the Silver probe, 15 min.").waitFor();
  await shot(p, "place-probe-passed");
  const passedReview = await reviewOf(p, view.id);
  assert.ok(passedReview);
  assertReviewMatches(passedReview, result, parts);

  // The next probe from the result, ended at once: placement ends at Silver 1.
  await page.getByRole("button", { name: "Start Silver probe" }).click();
  await page.getByTestId("game").waitFor();
  await shot(p, "place-probe-2");
  const second = await pageOf(p).evaluate(() => window.prepair.getGame());
  assert.ok(second);
  assert.equal(second.endsAt - second.startedAt, 15 * MINUTE, "a Silver probe runs 15 minutes");
  await endGameNow(p);
  assert.equal(await outcome(p), "placed");
  const failed = (await ranked(p)).lastResult;
  assert.ok(failed);
  assert.equal(failed.passed, false);
  assert.equal(failed.percent, 0);
  assert.deepEqual(failed.after, { tier: "silver", subtier: 1, rr: 0 });
  await shot(p, "place-result");
  // Ended blank, no part was reached: each still shows its correct answers, and none scores.
  assert.equal(await reviewOf(p, view.id), null, "the Bronze probe's review went with its result");
  const blankReview = await reviewOf(p, second.id);
  assert.ok(blankReview);
  assertReviewMatches(blankReview, failed, partsOf(p, second.id));
  for (const part of blankReview.parts) {
    assert.equal(part.answer, null);
    assert.equal(part.marks?.score.got, 0);
    if (part.marks?.reveal.kind === "code") assert.ok(part.marks.reveal.reference);
    else assert.ok(part.marks?.parts.every((x) => x.mark === "wrong" && x.recorded));
  }
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("heading", { level: 1, name: "Today" }).waitFor();
  status = await ranked(p);
  assert.equal(status.lastResult, null, "the result was seen");
  assert.equal(status.tracks.dsa.placement, null);
  assert.equal(status.tracks.dsa.placedTier, "silver");
  assert.ok(near(status.tracks.dsa.nextDropAt, T + WEEK), "the probe started the week");
  const snapshot = await ladderOf(p);
  assert.equal(rankText(snapshot), "silver 1 0");
  assert.ok(snapshot.myActivity.some((a) => a.event.kind === "game" && a.event.passed));

  // Placement is over, so it can be retaken, from Setup; system design is not open at Silver.
  assert.equal(status.tracks.dsa.placementRetake, true);
  assert.equal(status.tracks["system-design"].placementRetake, false);
  await assert.rejects(
    page.evaluate(() => window.prepair.retakePlacement("system-design")),
    /System design opens/,
  );
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Run setup again" }).click();
  await page.getByRole("button", { name: "Placement", exact: true }).click();
  await page.getByText("No placement on offer.").waitFor();
  assert.equal(await page.getByRole("button", { name: /^Retake/ }).count(), 1);
  await shot(p, "place-retake-offer");
  await page.getByRole("button", { name: "Retake DSA placement" }).click();
  await probes.waitFor();
  assert.match((await probes.textContent()) ?? "", /Bronze probe12 minPass: Silver 1/);
  assert.equal(await page.getByRole("button", { name: /^Retake/ }).count(), 0);
  await shot(p, "place-retaken");
  status = await ranked(p);
  assert.deepEqual(status.tracks.dsa.placement?.probes.slice(0, 2), ["bronze", "silver"]);
  assert.equal(status.tracks.dsa.placementRetake, false);
  assert.equal(rankText(await ladderOf(p)), "silver 1 0", "the rank stays until a probe is played");
  // A second retake while it is on offer records nothing.
  await page.evaluate(() => window.prepair.retakePlacement("dsa"));
  const retakes = () =>
    logOf(p).filter((a) => a.kind === "placement-choice" && a.choice === "retake").length;
  assert.equal(retakes(), 1);
  // The retaken probe, played with a right first trace and the rest wrong, replaces Silver 1 with
  // Bronze 1, and ends placement again.
  await page.getByRole("button", { name: "Start DSA placement" }).click();
  await page.getByTestId("game").waitFor();
  assert.equal((await ranked(p)).tracks.dsa.placementRetake, false, "no retake during a game");
  await assert.rejects(
    page.evaluate(() => window.prepair.retakePlacement("dsa")),
    /in progress/,
  );
  const third = await page.evaluate(() => window.prepair.getGame());
  assert.ok(third);
  const thirdParts = partsOf(p, third.id);
  const given = rightAnswers(third, thirdParts).map((right, i) => {
    const part = thirdParts[i];
    if (i === 0 || !part || part.category === "defence") return right;
    // The starter fails tests in every item; a recorded wrong solution may only use a word it must not.
    const item = third.parts[i]?.item;
    if (item?.kind === "code") return { kind: "code" as const, program: item.starter };
    return played[part.subconceptId]?.[`${part.section}/${part.itemId}`]?.wrong ?? null;
  });
  await answerAll(p, third, given);
  await reload(p);
  await lockInAll(p, thirdParts.length);
  assert.equal(await outcome(p), "placed");
  await reviewOnScreen(p, third.id, thirdParts, given);
  status = await ranked(p);
  assert.equal(status.tracks.dsa.placement, null);
  assert.equal(status.tracks.dsa.placementRetake, true);
  assert.equal(rankText(await ladderOf(p)), "bronze 1 0");
  assert.equal(retakes(), 1);
  assert.equal(await reviewOf(p, third.id), null, "the review went with its result");
  await quit(p);
  passed(
    "placement review",
    "no review was served while a probe ran; after it, the review gave each part's answer, marks and subconcept with the result's credits; parts never reached showed their answers and scored 0; on screen a right trace and a failing solution showed their marks, the failed test's call and expected value and the reference solution; it survived a restart, and Practise led to the subconcept after a confirmation",
  );
  passed(
    "retake placement",
    "after placement ended at Silver 1, Setup offered a retake of DSA only; it put the Bronze probe back and kept Silver 1; a second retake and one during the game recorded nothing; the probe, mostly wrong, placed at Bronze 1",
  );
  passed(
    "placement",
    `Setup offered placement; the bronze probe ${result.percent}% passed to Silver 1 and offered the Silver probe, ended blank, which placed at Silver 1; a double click on lock-in moved one part; views carried no labels`,
  );
});

test("placement after play", async () => {
  // A player from 0.2.0: Gold 3 at 100 RR from masteries an hour before T, and one drill solved.
  // Eight days on, the weekly drop has run while placement was on offer.
  const p = solo("replace");
  loadAnswers(["dsa.arrays.hash-tracking"]);
  const drill = Object.entries(played["dsa.arrays.hash-tracking"] ?? {}).find(([ref]) =>
    ref.startsWith("drills/"),
  );
  assert.ok(drill);
  const [, itemId = ""] = drill[0].split("/");
  seedLog(p, [
    ...goldThree("replace"),
    {
      id: "replace-drill",
      at: T - 30 * MINUTE,
      subconceptId: "dsa.arrays.hash-tracking",
      contentVersion: "e2e",
      kind: "item",
      section: "drills",
      itemId,
      got: 1,
      of: 1,
      correct: true,
      complete: true,
    },
  ]);
  await start(p, T + 8 * DAY);
  const page = pageOf(p);
  let status = await ranked(p);
  assert.equal(rankText(await ladderOf(p)), "gold 2 50", "a week without ranked work dropped one");
  assert.equal(status.tracks.dsa.drops.length, 1);
  assert.equal(status.tracks.dsa.placement?.tier, "bronze");
  assert.equal(status.tracks.dsa.promotion.state, "locked");
  assert.deepEqual(status.tracks.dsa.defence, { state: "closed", opensAt: null });
  await assert.rejects(startGame(p, "dsa", "defence"), /Play placement or keep your rank first/);
  const offer = page.getByTestId("offer-dsa");
  assert.equal(await offer.locator(".sub").textContent(), "Placement, Bronze probe, 12 min");
  assert.deepEqual(await offer.getByRole("button").allTextContents(), ["Start", "Keep Gold 2"]);
  await shot(p, "today-placement-after-play");

  // A double click starts one game: the "play" choice and the probe's start, once each.
  await offer.getByRole("button", { name: "Start" }).dblclick();
  await page.getByTestId("game").waitFor();
  const choices = logOf(p).filter((a) => a.kind === "placement-choice");
  assert.deepEqual(
    choices.map((a) => a.kind === "placement-choice" && a.choice),
    ["play"],
  );
  assert.equal(logOf(p).filter((a) => "phase" in a && a.phase === "start").length, 1);
  await shot(p, "place-after-play-probe");

  // Ended blank: the probe fails, and its result replaces Gold 2, 50 RR with Bronze 1, 0 RR.
  await endGameNow(p);
  assert.equal(await outcome(p), "placed");
  const result = (await ranked(p)).lastResult;
  assert.deepEqual(result?.before, { tier: "gold", subtier: 2, rr: 50 });
  assert.deepEqual(result?.after, { tier: "bronze", subtier: 1, rr: 0 });
  await shot(p, "place-after-play-result");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("heading", { level: 1, name: "Today" }).waitFor();
  status = await ranked(p);
  assert.equal(status.tracks.dsa.placement, null, "placement is over");
  assert.equal(status.tracks.dsa.placedTier, "bronze");
  assert.equal(rankText(await ladderOf(p)), "bronze 1 0");

  // The drill solved before still pays nothing, and the mastered subconcepts stay mastered.
  const again = await page.evaluate(
    (a) =>
      window.prepair.submitDrillAttempt({
        subconceptId: "dsa.arrays.hash-tracking",
        ref: { section: "drills", id: a.itemId },
        answer: a.answer,
        durationMs: 500,
      }),
    { itemId, answer: drill[1].right },
  );
  assert.equal(again.correct, true);
  const after = await ladderOf(p);
  assert.equal(rankText(after), "bronze 1 0");
  assert.equal(after.me.subconceptsMastered, GOLD.length);
  await quit(p);

  // A 0.2.0 player who left a promotion game open: placement is still offered, but neither it nor
  // a decline can start while the game runs.
  const q = solo("replace-open");
  const parts: GamePart[] = [
    { category: "trace", subconceptId: GOLD[0], section: "drills", itemId: "x", weight: 100 },
  ];
  seedLog(q, [
    ...goldThree("replace-open"),
    {
      id: "replace-open-g",
      at: T - 5 * MINUTE,
      contentVersion: "e2e",
      kind: "promotion",
      phase: "start",
      gameId: "replace-open-g",
      track: "dsa",
      tier: "gold",
      seed: 1,
      durationMs: 45 * MINUTE,
      parts,
    },
  ]);
  await start(q, T, "window");
  const open = await ranked(q);
  assert.equal(open.game?.kind, "promotion");
  assert.equal(open.tracks.dsa.placement?.tier, "bronze");
  await assert.rejects(startGame(q, "dsa", "placement"), /in progress/);
  await assert.rejects(
    pageOf(q).evaluate(() => window.prepair.declinePlacement("dsa")),
    /in progress/,
  );
  assert.equal(logOf(q).filter((a) => a.kind === "placement-choice").length, 0);
  // What's new from 0.2.0 (no last seen version) waits for the game and its result, then shows.
  const qPage = pageOf(q);
  await qPage.evaluate(() => localStorage.removeItem("prepair.whatsNew.v1"));
  await reload(q);
  await qPage.getByTestId("game").waitFor();
  await qPage.waitForTimeout(1000);
  assert.equal(await qPage.getByTestId("whats-new").count(), 0, "not over the game");
  await endGameNow(q);
  await qPage.waitForTimeout(1000);
  assert.equal(await qPage.getByTestId("whats-new").count(), 0, "not over the result");
  await qPage.getByRole("button", { name: "Continue" }).click();
  await qPage.getByTestId("whats-new").waitFor();
  // Placement is still on offer, so the ranked games step can start it.
  await qPage.getByTestId("whats-new").getByRole("button", { name: "Play placement" }).waitFor();
  await shot(q, "whats-new-after-game");
  await qPage.keyboard.press("Escape");
  await qPage.getByTestId("whats-new").waitFor({ state: "detached" });
  await quit(q);
  passed(
    "placement after play",
    "a 0.2.0 player at Gold 3 100 was offered placement, dropped to Gold 2 50 a week on while it was offered, could not defend first; a double-clicked Start recorded one play choice and one probe, whose result replaced Gold 2 50 with Bronze 1 0; a drill solved before paid nothing; with a promotion game open, neither placement nor a decline started, and What's new waited for the game and its result",
  );
});

/** Ten gold masteries an hour before T: Gold 3 at 100 RR. */
const goldThree = (prefix: string) =>
  GOLD.map((id, i) => mastery(`${prefix}-m${i}`, id, T - HOUR + i * 1000));

test("promotion pass", async () => {
  const p = solo("promote");
  seedLog(p, [...goldThree("promote"), ...declined("promote", T - 30 * MINUTE)]);
  await start(p, T);
  const page = pageOf(p);
  let status = await ranked(p);
  assert.deepEqual(status.tracks.dsa.promotion, {
    state: "available",
    tier: "gold",
    minutes: 45,
    passPercent: 80,
  });
  await page.getByTestId("offer-dsa").getByText("Promotion game, 45 min").waitFor();
  await shot(p, "today-ready");
  await page.getByRole("button", { name: "Ladder" }).click();
  await page.locator(".tier.target").getByText("next tier").waitFor();
  await shot(p, "ladder-ready");
  // A reply still coming in as the game starts is cut off.
  await page.evaluate(async () => {
    const events: string[] = [];
    Reflect.set(window, "assistantEvents", events);
    window.prepair.on("assistantEvent", ({ event }) => events.push(event.type));
    const { sessionId } = await window.prepair.startAssistant({ page: "ladder" });
    const text = "Explain how a hash table works, in plain prose of about 900 words.";
    const asked = { text, skill: null, notes: [] };
    await window.prepair.askAssistant(sessionId, asked, { page: "ladder" });
  });
  const replied = () =>
    page.evaluate(() => Reflect.get(window, "assistantEvents") as AssistantEvent["type"][]);
  await untilCondition(
    async () => (await replied()).includes("assistant_delta"),
    "the reply to stream",
    120_000,
  );
  await page.getByTestId("offer-dsa").getByRole("button", { name: "Play" }).click();
  await page.getByTestId("game").waitFor();
  const before = await replied();
  await page.waitForTimeout(1500);
  assert.deepEqual(await replied(), before);
  assert.ok(!before.includes("assistant_ready"), "the reply was not finished");
  // The sidebar, Settings and the assistant are locked while the game runs.
  for (const name of ["Today", "Ladder", "Settings", "Open sidebar"]) {
    assert.equal(await page.getByRole("button", { name, exact: true }).isDisabled(), true, name);
  }
  const view = await pageOf(p).evaluate(() => window.prepair.getGame());
  assert.ok(view);
  const parts = partsOf(p, view.id);
  assert.deepEqual(
    parts.map((x) => x.category),
    ["trace", "trace", "trace", "trace", "trigger", "coding", "defence"],
  );
  assertUnlabelled(view, parts);
  // Cumulative: some items come from tiers below Gold.
  const tiers = execFileSync(
    "bun",
    [
      "-e",
      `import { CURRICULUM_MAP } from "./src/content/map"; console.log(JSON.stringify(CURRICULUM_MAP.dsa.map(t => [t.tier, t.patterns.flatMap(p => p.subconcepts.map(s => s.id))])))`,
    ],
    { cwd: root, env: baseEnv() },
  ).toString();
  const tierOf = new Map<string, string>(
    (JSON.parse(tiers) as [string, string[]][]).flatMap(([tier, ids]) =>
      ids.map((id) => [id, tier]),
    ),
  );
  const below = parts.filter(
    (x) => x.category !== "defence" && tierOf.get(x.subconceptId) !== "gold",
  );
  assert.ok(below.length >= 1, "a promotion game draws on the tiers below");
  // Drills and due work are closed while it runs.
  await assert.rejects(
    pageOf(p).evaluate((r) => window.prepair.submitDrillAttempt(r), {
      subconceptId: "dsa.arrays.hash-tracking",
      ref: { section: "drills" as const, id: "x" },
      answer: { kind: "written" as const, text: "" },
      durationMs: 1,
    }),
    /ranked game is in progress/,
  );
  await assert.rejects(
    pageOf(p).evaluate((c) => window.prepair.startAssistant(c), { page: "today" as const }),
    /ranked game is in progress/,
  );
  passed(
    "a game closes the rest",
    "drills and the assistant were refused while the promotion game ran",
  );

  await answerAll(p, view, rightAnswers(view, parts));
  await reload(p);
  const named: Record<number, string> = { 0: "game-trace", 6: "game-defence" };
  await lockInAll(p, parts.length, 0, async (part) => {
    if (part === 5) {
      // Lock in stays on screen over an editor taller than the pane (made so here, whatever the
      // item's starter), with the pane at its top.
      const editor = page.locator(".gb-split .editor");
      await editor.evaluate((el: HTMLElement) => {
        el.style.minHeight = "2000px";
      });
      const pane = page.locator(".gb-wb");
      await pane.evaluate((el) => el.scrollTo({ top: 0 }));
      assert.ok(await pane.evaluate((el) => el.scrollHeight > el.clientHeight + 1000));
      const lock = await page.getByRole("button", { name: "Lock in, next" }).boundingBox();
      const height = await page.evaluate(() => window.innerHeight);
      assert.ok(lock && lock.y >= 0 && lock.y + lock.height <= height, JSON.stringify(lock));
      await shot(p, "game-coding-long");
      await editor.evaluate((el: HTMLElement) => {
        el.style.minHeight = "";
      });
      await page.getByRole("button", { name: "Run", exact: true }).click();
      await page
        .getByTestId("run-output")
        .getByText(/Run \d+ ms/)
        .waitFor();
      await shot(p, "game-coding");
    }
    const name = named[part];
    if (name) await shot(p, name);
    if (part < 4) await stemComesFirst(p);
  });
  assert.equal(await outcome(p), "promoted");
  await shot(p, "res-promoted");
  const result = await finishGame(p, view.id);
  assert.equal(result.passed, true, JSON.stringify(result));
  assert.ok(result.percent > 80);
  assert.deepEqual(result.after, { tier: "platinum", subtier: 1, rr: 0 });
  assert.deepEqual(await finishGame(p, view.id), result);
  await assert.rejects(
    pageOf(p).evaluate((a) => window.prepair.answerGamePart(a.id, 0, a.answer), {
      id: view.id,
      answer: { kind: "written" as const, text: "late" },
    }),
    /ended/,
  );
  const review = await reviewOf(p, view.id);
  assert.ok(review?.parts.slice(0, -1).every((x) => x.marks?.correct));
  assert.ok(review?.parts.at(-1)?.marks?.parts[0]?.feedback, "the judge's word on the defence");
  await defenceOnScreen(p, view.id, "promotion-review-defence");
  status = await ranked(p);
  assert.equal(status.game, null);
  assert.equal(status.lastResult?.gameId, view.id);
  const snapshot = await ladderOf(p);
  assert.equal(rankText(snapshot), "platinum 1 0");
  assert.equal(
    snapshot.myActivity.filter((a) => a.event.kind === "game" && a.event.game === "promotion")
      .length,
    1,
  );
  writeFileSync(join(artifactDir, "promotion-pass.json"), `${JSON.stringify(result, null, 2)}\n`);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("heading", { level: 1, name: "Today" }).waitFor();
  await quit(p);
  passed(
    "promotion pass",
    `played through the screens from the Ladder, with the sidebar, Settings and the assistant locked and a Run of the coding part: ${result.percent}% with the oral defence judged once, Gold 3 to Platinum 1`,
  );
});

test("promotion miss", async () => {
  // Everything right but the coding part and the oral defence, locked in up to the coding part.
  // The app quits mid-game and reopens on the game at the coding part, where the answer is typed
  // and never locked in; the app quits again and the time runs out with it closed. The typed answer counts,
  // and with the defence blank the score stays at 80 percent at most.
  const p = solo("miss");
  seedLog(p, [...goldThree("miss"), ...declined("miss", T - 30 * MINUTE)]);
  await start(p, T);
  const view = await startGame(p, "dsa", "promotion");
  const parts = partsOf(p, view.id);
  const answers = rightAnswers(view, parts, (x) => x.category === "defence");
  const coding = parts.findIndex((x) => x.category === "coding");
  const code = answers[coding];
  assert.ok(code?.kind === "code");
  await answerAll(
    p,
    view,
    answers.map((a, i) => (i === coding ? null : a)),
  );
  // Locked in up to the coding part on the screen, which keeps the part it is on.
  await reload(p);
  for (let i = 0; i < coding; i++) {
    await onPart(p, i);
    await pageOf(p).getByRole("button", { name: "Lock in, next" }).click();
  }
  await onPart(p, coding);
  await quit(p);

  await start(p, T + 10 * MINUTE, "window");
  const page = pageOf(p);
  await onPart(p, coding);
  const resumed = await pageOf(p).evaluate(() => window.prepair.getGame());
  assert.equal(resumed?.id, view.id);
  assert.ok(resumed && resumed.timeLeftMs <= 40 * MINUTE && resumed.timeLeftMs > 30 * MINUTE);
  const clock = (await page.getByTestId("rail-clock").textContent()) ?? "";
  assert.match(clock, /^3\d:\d\d$/, "the clock counts from main's time left");
  for (const file of typeof code.program === "string"
    ? [{ path: "", code: code.program }]
    : code.program) {
    if (file.path) await page.getByRole("tab", { name: file.path }).click();
    await page
      .getByLabel(file.path ? `Code, ${file.path}` : "Code", { exact: true })
      .fill(file.code);
  }
  await page.waitForTimeout(1500);
  await shot(p, "game-resumed");
  const saved = await pageOf(p).evaluate(() => window.prepair.getGame());
  assert.deepEqual(
    saved?.parts.map((x) => x.answer !== null),
    answers.map((a) => a !== null),
    "the typed draft was saved without a lock-in",
  );
  await quit(p);

  // Reopened after the deadline: the game is scored on what was answered, and cannot be dodged.
  // Its result takes the window until seen, across a restart.
  await start(p, T + 2 * HOUR, "window");
  await pageOf(p).getByTestId("game-result").waitFor();
  assert.equal(await outcome(p), "missed");
  await shot(p, "res-mid");
  const status = await ranked(p);
  assert.equal(status.game, null);
  const result = status.lastResult;
  assert.ok(result, "the game was finished when the app opened");
  assert.equal(result.timedOut, true);
  assert.ok(result.percent >= 40 && result.percent <= 80, `${result.percent}%`);
  assert.equal(result.parts[coding]?.credit, 1, "the typed coding answer was marked");
  assert.equal(result.passed, false);
  assert.equal(result.rrChange, -30);
  assert.deepEqual(result.after, { tier: "gold", subtier: 3, rr: 70 });
  assert.ok(result.cooldownUntil && result.cooldownUntil > T + 45 * MINUTE);
  assert.equal(status.tracks.dsa.promotion.state, "locked");
  await assert.rejects(startGame(p, "dsa", "promotion"), /100 RR/);
  await assert.rejects(
    pageOf(p).evaluate(
      (a) => window.prepair.answerGamePart(a, 0, { kind: "written", text: "x" }),
      view.id,
    ),
    /ended|No such game/,
  );
  await quit(p);
  await start(p, T + 3 * HOUR, "window");
  await pageOf(p).getByTestId("game-result").waitFor();
  assert.equal(await outcome(p), "missed", "the result is still there after a restart");
  await pageOf(p).getByRole("button", { name: "Continue" }).click();
  await pageOf(p).getByRole("heading", { level: 1, name: "Today" }).waitFor();
  await quit(p);
  await start(p, T + 3 * HOUR);
  assert.equal((await ranked(p)).lastResult, null, "a result seen is not shown again");
  assert.equal(await pageOf(p).getByTestId("game-result").count(), 0);
  await quit(p);
  passed(
    "promotion miss",
    `quit mid-game, reopened on the part it was left on with the clock from main, typed the coding answer without locking it in, reopened after the deadline: scored ${result.percent}% with the typed answer marked, -30 RR to Gold 3 70, cooldown until ${new Date(result.cooldownUntil).toISOString()}; the result stayed across a restart until Continue, then never showed again`,
  );
});

test("promotion demote", async () => {
  const p = solo("demote");
  seedLog(p, [...goldThree("demote"), ...declined("demote", T - 30 * MINUTE)]);
  await start(p, T);
  const page = pageOf(p);
  await page.getByTestId("offer-dsa").getByRole("button", { name: "Play" }).click();
  await page.getByTestId("game").waitFor();
  const view = await pageOf(p).evaluate(() => window.prepair.getGame());
  assert.ok(view);
  // Counts the rankedChanged pushes the finish makes.
  await page.evaluate(() => {
    const counted = { events: 0 };
    Object.assign(window, { rankedEvents: counted });
    window.prepair.on("rankedChanged", () => {
      counted.events += 1;
    });
  });
  // Ended at once, with a double click on the confirmation: one end, one result.
  await endGameNow(p);
  await page.waitForTimeout(300);
  const finishEvents = await page.evaluate(() =>
    "rankedEvents" in window ? (window.rankedEvents as { events: number }).events : -1,
  );
  assert.equal(finishEvents, 1, "finishing emits one rankedChanged");
  assert.equal(await outcome(p), "demoted");
  await shot(p, "res-demoted");
  assert.equal(ends(p, view.id), 1, "a double click ended the game once");
  const result = await finishGame(p, view.id);
  assert.equal(result.percent, 0);
  assert.deepEqual(result.after, { tier: "gold", subtier: 2, rr: 50 });
  assert.equal(result.cooldownUntil, null);
  await defenceOnScreen(p, view.id, "promotion-review-unreached");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("heading", { level: 1, name: "Today" }).waitFor();
  assert.equal(await reviewOf(p, view.id), null, "the review went with its result");
  await quit(p);
  passed(
    "promotion demote",
    "started from Today and ended at once: 0% demoted Gold 3 to Gold 2 at 50 RR, one rankedChanged for the finish, and a double click on the confirmation ended it once",
  );
});

test("cooling down", async () => {
  // A promotion game at 60 percent, then a mastery that brings the player back to 100 RR within
  // the cooldown: Today and the Ladder say when the next game opens.
  const p = solo("cool");
  const parts: GamePart[] = [
    { category: "trace", subconceptId: GOLD[0], section: "drills", itemId: "x", weight: 60 },
    { category: "trace", subconceptId: GOLD[1], section: "drills", itemId: "y", weight: 40 },
  ];
  const base = { contentVersion: "e2e", gameId: "cool-g", track: "dsa" as const };
  seedLog(p, [
    ...goldThree("cool"),
    ...declined("cool", T - 40 * MINUTE),
    {
      ...base,
      id: "cool-g",
      at: T - 30 * MINUTE,
      kind: "promotion",
      tier: "gold",
      phase: "start",
      seed: 1,
      durationMs: 45 * MINUTE,
      parts,
    },
    {
      ...base,
      id: "cool-g:end",
      at: T - 20 * MINUTE,
      kind: "promotion",
      tier: "gold",
      phase: "end",
      results: [
        { got: 1, of: 1 },
        { got: 0, of: 1 },
      ],
    },
    mastery("cool-m", "dsa.python-in-depth.memory-model-and-call-frames", T - 10 * MINUTE),
  ]);
  await start(p, T);
  const status = await ranked(p);
  assert.equal(rankText(await ladderOf(p)), "gold 3 100");
  assert.equal(status.tracks.dsa.promotion.state, "cooling-down");
  const page = pageOf(p);
  const offer = page.getByTestId("offer-dsa");
  assert.equal(await offer.getAttribute("data-tone"), "wait");
  assert.match(
    (await offer.textContent()) ?? "",
    /^Promotion game from \w{3} \d+ \w{3}, \d\d:\d\d$/,
  );
  assert.equal(await offer.getByRole("button").count(), 0);
  await shot(p, "today-cool");
  await page.getByRole("button", { name: "Ladder" }).click();
  await page.getByTestId("offer-dsa").waitFor();
  await shot(p, "ladder-cool");
  await quit(p);
  passed(
    "cooling down",
    "back at 100 RR inside the cooldown: Today and the Ladder showed when the game opens, with no button",
  );
});

test("Claude Code not ready", async () => {
  // Claude Code pointed at an empty profile folder: a game with an oral defence does not start.
  const p = solo("nojudge");
  seedLog(p, [...goldThree("nojudge"), ...declined("nojudge", T - 30 * MINUTE)]);
  const folder = join(work, "nojudge-claude");
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(p.userData, "claude-folder.json"), JSON.stringify({ configDir: folder }));
  await start(p, T);
  const page = pageOf(p);
  const offer = page.getByTestId("offer-dsa");
  await offer.getByRole("button", { name: "Play" }).click();
  await offer
    .getByRole("alert")
    .getByText(/Claude Code is not ready/)
    .waitFor();
  await shot(p, "today-no-judge");
  assert.equal((await ranked(p)).game, null);
  assert.equal(await page.getByTestId("game").count(), 0);
  await quit(p);
  passed(
    "Claude Code not ready",
    "Play on the promotion game said Claude Code is not ready and started nothing",
  );
});

test("an item removed during a game", async () => {
  // Version 0.2.6 left a game open with two answers; its second item is gone since, kind and all.
  const p = solo("removed");
  const HASH = "dsa.arrays.hash-tracking";
  loadAnswers([HASH]);
  const right = played[HASH]?.["drills/first-repeat"]?.right;
  assert.ok(right);
  const gameId = "removed-item-game";
  const part = { subconceptId: HASH, section: "drills" as const, weight: 40 };
  seedLog(p, [
    {
      id: gameId,
      at: T,
      contentVersion: "e2e",
      kind: "placement",
      phase: "start",
      gameId,
      track: "dsa",
      tier: "bronze",
      seed: 1,
      durationMs: 10 * MINUTE,
      parts: [
        { ...part, category: "trace", itemId: "first-repeat" },
        { ...part, category: "trigger", itemId: "name-the-trigger" },
      ],
    },
  ]);
  const removed = { kind: "trigger", statements: [{ choice: "Hash tracking", words: "before" }] };
  writeFileSync(
    join(p.userData, "game.json"),
    JSON.stringify({ gameId, answers: [right, removed] }),
  );
  await start(p, T + MINUTE, "window");
  const game = await pageOf(p).evaluate(() => window.prepair.getGame());
  assert.deepEqual(game?.parts[0]?.answer, right, "the other answer is kept");
  assert.equal(game?.parts[1]?.answer, null);
  const result = await finishGame(p, gameId);
  assert.deepEqual(
    result.parts.map((x) => x.credit),
    [1, null],
    "the removed part is not scored",
  );
  assert.equal(result.percent, 100);
  await quit(p);
  passed(
    "an item removed during a game",
    "a game left open by the version before kept the answer to the item that stayed, scored it alone and finished at 100 percent",
  );
});

test("option order, concurrent answers and immediate drill", async () => {
  const p = solo("stable");
  const sdSub = "system-design.networking-fundamentals.request-lifecycle";
  const gameId = "stable-mc-game";
  seedLog(p, [
    {
      id: gameId,
      at: T,
      contentVersion: "e2e",
      kind: "placement",
      phase: "start",
      gameId,
      track: "system-design",
      tier: "gold",
      seed: 1,
      durationMs: 10 * MINUTE,
      parts: [
        {
          category: "trigger",
          subconceptId: sdSub,
          section: "multipleChoice",
          itemId: "first-request-order",
          weight: 50,
        },
        {
          category: "trigger",
          subconceptId: sdSub,
          section: "multipleChoice",
          itemId: "why-tls-second",
          weight: 50,
        },
      ],
    },
  ]);
  await start(p, T + MINUTE, "window");
  const first = await pageOf(p).evaluate(() => window.prepair.getGame());
  assert.ok(first?.parts[0]?.item.kind === "multipleChoice");
  assert.ok(first.parts[1]?.item.kind === "multipleChoice");
  const options0 = first.parts[0].item.options;
  const options1 = first.parts[1].item.options;

  // Repeated reads and concurrent answer writes keep option order fixed and lose neither answer.
  for (let i = 0; i < 3; i++) {
    const st = await ranked(p);
    assert.ok(st.game?.parts[0]?.item.kind === "multipleChoice");
    assert.deepEqual(st.game.parts[0].item.options, options0);
  }
  const ans0: Answer = { kind: "multipleChoice", option: options0[0] ?? "" };
  const ans1: Answer = { kind: "multipleChoice", option: options1[0] ?? "" };
  await pageOf(p).evaluate(
    async (a) => {
      await Promise.all([
        window.prepair.answerGamePart(a.id, 0, a.ans0),
        window.prepair.answerGamePart(a.id, 1, a.ans1),
      ]);
    },
    { id: gameId, ans0, ans1 },
  );
  const afterConcurrent = await pageOf(p).evaluate(() => window.prepair.getGame());
  assert.deepEqual(afterConcurrent?.parts[0]?.answer, ans0);
  assert.deepEqual(afterConcurrent?.parts[1]?.answer, ans1);
  assert.ok(afterConcurrent?.parts[0]?.item.kind === "multipleChoice");
  assert.deepEqual(afterConcurrent.parts[0].item.options, options0);

  // Relaunching keeps both saved answers and the exact same option order.
  await quit(p);
  await start(p, T + 2 * MINUTE, "window");
  const resumed = await pageOf(p).evaluate(() => window.prepair.getGame());
  assert.deepEqual(resumed?.parts[0]?.answer, ans0);
  assert.deepEqual(resumed?.parts[1]?.answer, ans1);
  assert.ok(resumed?.parts[0]?.item.kind === "multipleChoice");
  assert.deepEqual(resumed.parts[0].item.options, options0);

  // Finishing clears openId immediately so a drill submits right away.
  loadAnswers(["dsa.arrays.hash-tracking"]);
  const drill = Object.entries(played["dsa.arrays.hash-tracking"] ?? {}).find(
    ([ref, a]) => ref.startsWith("drills/") && a.kind === "predict",
  );
  assert.ok(drill);
  const [section, itemId] = drill[0].split("/");
  const drillOk = await pageOf(p).evaluate(
    async (a) => {
      await window.prepair.finishGame(a.gameId);
      const res = await window.prepair.submitDrillAttempt({
        subconceptId: "dsa.arrays.hash-tracking",
        ref: { section: a.section, id: a.itemId },
        answer: a.answer,
        durationMs: 500,
      });
      return res.correct;
    },
    {
      gameId,
      section: section as "drills",
      itemId: itemId ?? "",
      answer: drill[1].right,
    },
  );
  assert.equal(drillOk, true);
  await quit(p);
  passed(
    "option order, concurrent answers and immediate drill",
    "multiple-choice options stayed fixed across reads, concurrent answers and relaunch; both concurrent answers saved; a drill submitted immediately after finishGame",
  );
});

test("a scenario in a game", async () => {
  // Ways this can fail: the editor does not open for a scenario part, its code cannot be run before
  // it is locked in, the marks do not come from its hidden tests, or the review hides them.
  const p = solo("scenario");
  const gameId = "scenario-game";
  const operators = "dsa.values-and-control-flow.values-types-and-operators";
  const part = (itemId: string) => ({
    category: "trigger" as const,
    subconceptId: operators,
    section: "drills" as const,
    itemId,
    weight: 50,
  });
  seedLog(p, [
    {
      id: gameId,
      at: T,
      contentVersion: "e2e",
      kind: "placement",
      phase: "start",
      gameId,
      track: "dsa",
      tier: "bronze",
      seed: 1,
      durationMs: 12 * MINUTE,
      parts: [part("share-the-flour"), part("form-and-heater")],
    },
  ]);
  await start(p, T + MINUTE, "window");
  const page = pageOf(p);
  await onPart(p, 0);
  const view = await page.evaluate(() => window.prepair.getGame());
  assert.ok(view);
  assertUnlabelled(view, partsOf(p, gameId));
  assert.deepEqual(
    view.parts.map((x) => [x.title, x.item.kind]),
    [
      ["Scenarios 1", "code"],
      ["Scenarios 2", "code"],
    ],
  );
  loadAnswers([operators]);
  const right = played[operators]?.["drills/share-the-flour"]?.right;
  assert.ok(right?.kind === "code" && typeof right.program === "string");
  await page.getByLabel("Code", { exact: true }).fill(`${right.program}\nprint("tried", 6 * 7)\n`);
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await page.getByTestId("run-output").getByText("tried 42").waitFor();
  await shot(p, "game-scenario");
  // The first is right; the second is locked in as its starter.
  await lockInAll(p, 2);
  const result = await finishGame(p, gameId);
  const review = await reviewOf(p, gameId);
  assert.ok(review);
  assertReviewMatches(review, result, partsOf(p, gameId));
  assert.deepEqual(
    review.parts.map((x) => x.marks?.correct),
    [true, false],
  );
  await page.getByRole("button", { name: "Review answers" }).click();
  await page.getByTestId("game-review").waitFor();
  await page.getByTestId("rail-item").nth(1).click();
  const failing = review.parts[1]?.marks?.code?.tests.find((t) => t.outcome !== "passed");
  const hidden = failing && review.parts[1]?.marks?.cases?.[failing.index];
  assert.ok(hidden);
  const shown = await page.locator(`[data-part="test-${failing.index + 1}"]`).textContent();
  assert.ok(shown?.includes(hidden.call), `the failed test names its call: ${shown}`);
  await shot(p, "game-scenario-review");
  await quit(p);
  passed(
    "a scenario in a game",
    "a scenario drill opened in the editor as a scenario part with no label, ran before it was locked in, scored by its hidden tests, and its review named the failed test's call",
  );
});

test("Today's next work", async () => {
  const VALUES = "dsa.values-and-control-flow.values-types-and-operators";
  const LOOPS = "dsa.values-and-control-flow.loops-and-accumulators";
  const HASH = "dsa.arrays.hash-tracking";
  loadAnswers([VALUES, LOOPS, HASH]);
  const refs = (id: string, section: string) =>
    Object.keys(played[id] ?? {}).filter((ref) => ref.startsWith(`${section}/`));
  // A player who tried a Gold drill first, then was placed in Bronze.
  const p = solo("next");
  const [hashDrill] = refs(HASH, "drills");
  assert.ok(hashDrill);
  seedLog(p, [solved(HASH, hashDrill, T - DAY)]);
  await start(p, T);
  const game = await startGame(p, "dsa", "placement");
  await finishGame(p, game.id);
  await reload(p);
  await pageOf(p).getByRole("button", { name: "Continue" }).click();
  assert.match(rankText(await ladderOf(p)), /^bronze 1/);

  /** Checks the card, then that Start opens the row it is about. */
  const nextIs = async (title: string, detail: string, row: RegExp, name: string) => {
    const page = pageOf(p);
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("button", { name: "Today" })
      .click();
    const card = page.locator(".panel.up");
    await card
      .locator(".t", { hasText: title })
      .waitFor({ timeout: 5000 })
      .catch(() => undefined);
    assert.equal(await card.locator(".t").textContent(), title);
    assert.equal(await card.locator(".muted").first().textContent(), detail);
    await shot(p, name);
    await card.getByRole("button", { name: "Start" }).click();
    await page.getByRole("heading", { level: 1, name: title.split(":")[0] ?? "" }).waitFor();
    assert.match((await page.locator(".imeta .where").textContent()) ?? "", row);
    assert.equal(await page.getByText(/^This section opens/).count(), 0, "the row is open");
  };
  /** Closes the app, adds to the log, and opens it again a minute later. */
  let minute = 0;
  const later = async (attempts: Attempt[]) => {
    await quit(p);
    p.firstRun = false;
    addToLog(p, attempts);
    minute += 1;
    await start(p, T + minute * MINUTE);
  };
  const at = () => T + minute * MINUTE + 1000;

  // Nothing done in Bronze: its first subconcept, from the first lesson, not the Gold one.
  const primer = "Values, Operators and Conditionals: primer";
  await nextIs(primer, "Values and Control Flow, step 1 of 7", /^Learn, 1 of/, "next-primer");
  await pageOf(p).getByRole("button", { name: "Mark as read" }).click();
  await nextIs(primer, "Values and Control Flow, step 1 of 7", /^Learn, 2 of/, "next-lesson");
  await later([]);
  await nextIs(primer, "Values and Control Flow, step 1 of 7", /^Learn, 2 of/, "next-restart");

  // The subconcept worked on last comes first, at the first thing left to do in it.
  const drills = refs(LOOPS, "drills");
  await later(drills.slice(0, 1).map((ref) => solved(LOOPS, ref, at())));
  await nextIs(
    "Loops and Accumulators: subproblem drills",
    "Values and Control Flow, step 2 of 7",
    new RegExp(`^Drills, 2 of ${drills.length}`),
    "next-drills",
  );
  await later(drills.slice(1).map((ref) => solved(LOOPS, ref, at())));
  await nextIs(
    "Loops and Accumulators: recall match",
    "Values and Control Flow, step 4 of 7",
    /^Recall match, 1 of 1/,
    "next-recall",
  );
  await later([mastery("next-mastery", LOOPS, at())]);
  await nextIs(
    "Loops and Accumulators: exercises",
    "Values and Control Flow, step 5 of 7",
    /^Exercises, 1 of/,
    "next-exercises",
  );
  // Finished: back to the first one that is not.
  await later(refs(LOOPS, "exercises").map((ref) => solved(LOOPS, ref, at())));
  await nextIs(primer, "Values and Control Flow, step 1 of 7", /^Learn, 2 of/, "next-after-finish");

  // The Ladder shows what the log says: one subconcept mastered, one under way.
  await pageOf(p)
    .getByRole("navigation", { name: "Main" })
    .getByRole("button", { name: "Ladder" })
    .click();
  await pageOf(p).locator(".cl .st7").first().waitFor();
  const steps = await pageOf(p)
    .locator(".cl:has(.st7)")
    .evaluateAll((nodes) =>
      nodes.map((n) => [
        n.querySelector("span")?.textContent,
        n.querySelectorAll(".st7 .on").length,
      ]),
    );
  assert.deepEqual(steps, [
    ["Values, Operators and Conditionals", 0],
    ["Loops and Accumulators", 7],
  ]);
  await shot(p, "next-ladder");
  await quit(p);
  passed(
    "Today's next work",
    "a player placed in Bronze after trying a Gold drill was sent to Bronze's first lesson, then followed through a second subconcept's drills, recall match and exercises to the row Start opened, and back to the first one, with lessons read kept over a restart and only the mastered subconcept shown as mastered",
  );
});

test("weekly drops and the rank defence", async () => {
  // One mastery at T: Gold 1, 30 RR, and the week's clock starts.
  const p = solo("weekly");
  seedLog(p, [mastery("weekly-m0", "dsa.arrays.hash-tracking", T), ...declined("weekly", T)]);
  await start(p, T + 4 * DAY);
  let status = await ranked(p);
  const track = status.tracks.dsa;
  assert.equal(track.nextDropAt, T + WEEK);
  assert.deepEqual(track.defence, { state: "closed", opensAt: T + 5 * DAY });
  await assert.rejects(startGame(p, "dsa", "defence"), /opens two days before/);
  let snapshot = await ladderOf(p);
  assert.equal(
    snapshot.me.tracks.dsa.state === "ranked" && snapshot.me.tracks.dsa.defenceInDays,
    3,
  );
  const page = pageOf(p);
  const offer = page.getByTestId("offer-dsa");
  assert.equal(await offer.getAttribute("data-tone"), "due");
  assert.match((await offer.textContent()) ?? "", /^Drops to Silver 3 .+\. Defence from .+$/);
  assert.equal(await offer.getByRole("button").count(), 0);
  await shot(p, "today-drop-near");

  // A defence started ten minutes before the drop is still running when the week ends: nothing
  // drops while it runs, and passing it holds the rank and restarts the week.
  const startAt = T + WEEK - 10 * MINUTE;
  await setClock(p, startAt);
  status = await ranked(p);
  assert.equal(status.tracks.dsa.defence.state, "available");
  await reload(p);
  assert.match((await offer.textContent()) ?? "", /^Drops to Silver 3 .+Defend$/);
  await shot(p, "today-defence");
  await page.getByRole("button", { name: "Ladder" }).click();
  await page.locator(".tier.cur.due").waitFor();
  await shot(p, "ladder-defence");
  await page.getByTestId("offer-dsa").getByRole("button", { name: "Defend" }).click();
  await page.getByTestId("game").waitFor();
  const view = await pageOf(p).evaluate(() => window.prepair.getGame());
  assert.ok(view);
  const parts = partsOf(p, view.id);
  assert.deepEqual(
    parts.map((x) => x.category),
    ["trace", "trace", "trace", "coding", "defence"],
  );
  await setClock(p, T + WEEK + 5 * MINUTE);
  assert.equal(rankText(await ladderOf(p)), "gold 1 30");
  await answerAll(p, view, rightAnswers(view, parts));
  await reload(p);
  await lockInAll(p, parts.length);
  assert.equal(await outcome(p), "held");
  await shot(p, "res-dpass");
  const held = await finishGame(p, view.id);
  assert.equal(held.passed, true, JSON.stringify(held));
  assert.deepEqual(held.after, { tier: "gold", subtier: 1, rr: 30 });
  status = await ranked(p);
  const heldAt = (status.tracks.dsa.nextDropAt ?? 0) - WEEK;
  assert.ok(near(heldAt, T + WEEK + 5 * MINUTE), "passing the defence restarted the week");
  assert.equal(status.tracks.dsa.drops.length, 0);
  await defenceOnScreen(p, view.id, "defence-review");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("heading", { level: 1, name: "Today" }).waitFor();

  // Three quiet weeks: three drops, shown as one "since you last looked" list until seen.
  await setClock(p, heldAt + 3 * WEEK + HOUR);
  snapshot = await ladderOf(p);
  assert.equal(rankText(snapshot), "silver 1 50");
  status = await ranked(p);
  assert.deepEqual(
    status.tracks.dsa.drops.map((d) => `${d.rank.tier} ${d.rank.subtier}`),
    ["silver 3", "silver 2", "silver 1"],
  );
  assert.equal(snapshot.myActivity.filter((a) => a.event.kind === "rank-dropped").length, 3);
  await reload(p);
  const notice = page.getByTestId("drops-notice");
  assert.match((await notice.textContent()) ?? "", /DSA: dropped to Silver 1 after 3 weeks away\./);
  await shot(p, "drops-notice");
  await notice.getByRole("button", { name: "Dismiss" }).click();
  await notice.waitFor({ state: "detached" });
  status = await ranked(p);
  assert.equal(status.tracks.dsa.drops.length, 0);
  await reload(p);
  assert.equal(await notice.count(), 0, "a dismissed notice stays dismissed");

  // Ranked work (a drill that pays) records the drops in the log once and restarts the week.
  loadAnswers(["dsa.arrays.hash-tracking"]);
  const drill = Object.entries(played["dsa.arrays.hash-tracking"] ?? {}).find(
    ([ref, a]) => ref.startsWith("drills/") && a.kind === "predict",
  );
  assert.ok(drill);
  const [section, id] = drill[0].split("/");
  const marked = await pageOf(p).evaluate((r) => window.prepair.submitDrillAttempt(r), {
    subconceptId: "dsa.arrays.hash-tracking",
    ref: { section: section as "drills", id: id ?? "" },
    answer: drill[1].right,
    durationMs: 1000,
  });
  assert.equal(marked.correct, true);
  snapshot = await ladderOf(p);
  assert.equal(rankText(snapshot), "silver 1 52");
  const workAt = ((await ranked(p)).tracks.dsa.nextDropAt ?? 0) - WEEK;
  assert.ok(near(workAt, heldAt + 3 * WEEK + HOUR), "the drill restarted the week");
  assert.equal(snapshot.myActivity.filter((a) => a.event.kind === "rank-dropped").length, 3);
  assert.equal(
    logOf(p).filter((a) => a.kind === "item").length,
    1,
    "the drops needed no attempt of their own",
  );

  // A failed defence drops one subtier at once, into the tier below from subtier 1.
  await setClock(p, workAt + 6 * DAY);
  await reload(p);
  await page.getByTestId("offer-dsa").getByRole("button", { name: "Defend" }).click();
  await page.getByTestId("game").waitFor();
  const second = await pageOf(p).evaluate(() => window.prepair.getGame());
  assert.ok(second);
  await endGameNow(p);
  assert.equal(await outcome(p), "dropped");
  await shot(p, "res-dfail");
  await page.getByRole("button", { name: "Continue" }).click();
  const failed = await finishGame(p, second.id);
  assert.equal(failed.passed, false);
  assert.deepEqual(failed.after, { tier: "bronze", subtier: 3, rr: 50 });
  status = await ranked(p);
  assert.ok(
    near(status.tracks.dsa.nextDropAt, workAt + 6 * DAY + WEEK),
    "the defence restarted the week",
  );
  // Many weeks later the rank stops at Bronze 1.
  await setClock(p, workAt + 20 * WEEK);
  assert.equal(rankText(await ladderOf(p)), "bronze 1 50");
  await quit(p);
  passed(
    "weekly drops and the rank defence",
    "Today said when the drop comes and when the defence opens; the defence was played from the Ladder and ended from Today; defence closed until two days before the drop; a defence running across the week's end held Gold 1; three quiet weeks dropped to Silver 1 once, shown on Today until dismissed and not again; a paying drill restarted the week; a failed defence dropped Silver 1 to Bronze 3; drops stop at Bronze 1",
  );
});

test("reimplementation and spaced review", async () => {
  // The insertion sort exercise is solved a minute before midnight, and Elementary Sorting is
  // mastered the same day.
  const p = solo("due");
  const day = new Date(2027, 0, 4).getTime();
  const solvedAt = day + DAY - MINUTE;
  seedLog(p, [
    {
      id: "due-solve",
      at: solvedAt,
      subconceptId: SORTING,
      contentVersion: "e2e",
      kind: "item",
      section: "exercises",
      itemId: "insertion-sort",
      got: 1,
      of: 1,
      correct: true,
      complete: true,
    },
    mastery("due-m", SORTING, solvedAt + 10_000),
  ]);
  await start(p, solvedAt + 30_000);
  let status = await ranked(p);
  assert.deepEqual(status.due, [], "nothing is due the day of the solve");

  // Just after midnight the reimplementation and the first review are due. Today lists them,
  // and they are played as a queue.
  await setClock(p, day + DAY + 30_000);
  status = await ranked(p);
  assert.deepEqual(
    status.due.map((d) => d.kind),
    ["reimplement", "review"],
  );
  const re = status.due[0];
  assert.ok(re?.kind === "reimplement");
  assert.equal(re.problem.length > 0, true);
  const opened = await pageOf(p).evaluate((id) => window.prepair.startDue(id), re.id);
  assert.ok(opened.item.kind === "code" && opened.item.starter === "", "a blank editor");
  assert.ok(!JSON.stringify(opened).includes(SORTING));
  loadAnswers([SORTING]);
  const reference = played[SORTING]?.["exercises/insertion-sort"]?.right;
  assert.ok(reference?.kind === "code");
  const page = pageOf(p);
  await reload(p);
  await page.getByText("Due now, 1 of 2").waitFor();
  await shot(p, "today-due");
  await page.getByTestId("due-start").click();
  const item = page.getByTestId("due-item");
  await item.waitFor();
  assert.equal(await page.getByRole("button", { name: "Today", exact: true }).isDisabled(), true);
  assert.equal(await page.getByLabel("Code", { exact: true }).inputValue(), "", "a blank editor");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await page
    .getByTestId("run-output")
    .getByText(/Run \d+ ms/)
    .waitFor();
  await shot(p, "due-reimpl");
  // Submitted blank: it fails, and waits for tomorrow.
  await page.getByRole("button", { name: "Submit" }).dblclick();
  const band = page.getByTestId("due-band");
  await band.waitFor();
  assert.equal(await band.getAttribute("data-passed"), "false");
  assert.match(
    (await band.textContent()) ?? "",
    /^0 RR0 of \d+ hidden tests passed\.Gold 1, 34 RR\.$/,
  );
  // It is over, so the failed tests show what they called and expected.
  await page.locator('[data-part="test-1"] code.case').first().waitFor();
  await shot(p, "due-reimpl-fail");
  assert.equal(
    logOf(p).filter((a) => a.kind === "reimplement").length,
    1,
    "a double click on Submit recorded once",
  );
  status = await ranked(p);
  assert.ok(!status.due.some((d) => d.kind === "reimplement"), "a failed one waits for tomorrow");

  // The review, without its label: a fail costs RR and resets the interval to a day.
  const review = status.due.find((d) => d.kind === "review");
  assert.ok(review?.kind === "review");
  const shown = await pageOf(p).evaluate((id) => window.prepair.startDue(id), review.id);
  assert.equal(shown.item.title, "Spaced review");
  assert.ok(!JSON.stringify(shown).includes(SORTING));
  const before = rankText(await ladderOf(p));
  await page.getByRole("button", { name: /^Next: spaced review/ }).click();
  await page.locator('[data-testid="due"][data-at="1"] [data-testid="due-item"]').waitFor();
  await shot(p, "due-review");
  if (shown.item.kind === "code") await page.getByLabel("Code", { exact: true }).fill("");
  await page.getByRole("button", { name: "Submit" }).click();
  await band.waitFor();
  assert.equal(await band.getAttribute("data-passed"), "false");
  assert.match((await band.textContent()) ?? "", /^-8 RR/);
  await shot(p, "due-review-fail");
  assert.equal(before, "gold 1 34");
  assert.equal(rankText(await ladderOf(p)), "gold 1 26");
  await page.getByRole("button", { name: "Done" }).click();
  await page.getByRole("heading", { level: 1, name: "Today" }).waitFor();
  status = await ranked(p);
  assert.deepEqual(status.due, []);

  // Which item a review serves, by its prompt: the page is told nothing else.
  const prompts: Record<string, Record<string, string[]>> = JSON.parse(
    execFileSync("bun", ["e2e/answers.ts", "--prompts", SORTING], {
      cwd: root,
      env: baseEnv(),
    }).toString(),
  );
  const rightFor = (prompt: string[]) => {
    const ref = Object.entries(prompts[SORTING] ?? {}).find(
      ([, p]) => JSON.stringify(p) === JSON.stringify(prompt),
    )?.[0];
    const right = ref ? played[SORTING]?.[ref]?.right : undefined;
    assert.ok(right, "the review's item is a content item with a recorded answer");
    return right;
  };
  /** Types a program into the open due item's editor. */
  const typeProgram = async (program: Extract<Answer, { kind: "code" }>["program"]) => {
    for (const file of typeof program === "string" ? [{ path: "", code: program }] : program) {
      if (file.path) await page.getByRole("tab", { name: file.path }).click();
      await page
        .getByLabel(file.path ? `Code, ${file.path}` : "Code", { exact: true })
        .fill(file.code);
    }
  };

  // The next day both are due again. The reimplementation passes from the editor and pays once;
  // the review is done elsewhere while open here, so it is no longer due when submitted here.
  await setClock(p, day + 2 * DAY + HOUR);
  status = await ranked(p);
  assert.deepEqual(
    status.due.map((d) => d.kind),
    ["reimplement", "review"],
  );
  await reload(p);
  await page.getByTestId("due-start").click();
  await item.waitFor();
  await typeProgram(reference.program);
  await page.getByRole("button", { name: "Submit" }).click();
  await band.waitFor();
  assert.equal(await band.getAttribute("data-passed"), "true");
  assert.match((await band.textContent()) ?? "", /^\+8 RR(\d+) of \1 hidden tests passed\./);
  await shot(p, "due-reimpl-pass");
  const reviewAgain = (await ranked(p)).due.find((d) => d.kind === "review");
  assert.ok(reviewAgain);
  await page.getByRole("button", { name: /^Next: spaced review/ }).click();
  await page.locator('[data-testid="due"][data-at="1"] [data-testid="due-item"]').waitFor();
  const served = await pageOf(p).evaluate((id) => window.prepair.startDue(id), reviewAgain.id);
  const reviewed = await pageOf(p).evaluate((a) => window.prepair.submitDue(a.id, a.answer), {
    id: reviewAgain.id,
    answer: rightFor(served.item.prompt),
  });
  assert.ok(reviewed.passed, "a review passed with the item's recorded answer");
  assert.equal(reviewed.rrChange, 0);
  await page.getByRole("button", { name: "Submit" }).click();
  await page.getByRole("alert").getByText("This is no longer due").waitFor();
  await shot(p, "due-gone");
  assert.equal(
    logOf(p).filter((a) => a.kind === "review").length,
    2,
    "the review submitted here after it was done elsewhere was not recorded",
  );
  await page.getByRole("button", { name: "Leave" }).click();
  await page.getByRole("heading", { level: 1, name: "Today" }).waitFor();
  status = await ranked(p);
  assert.deepEqual(
    status.due,
    [],
    "a passed reimplementation is done; the next review is in 3 days",
  );
  await setClock(p, day + 4 * DAY + HOUR);
  assert.deepEqual((await ranked(p)).due, []);

  // Three days on, the next review passes from the screen and pays nothing.
  await setClock(p, day + 5 * DAY + HOUR);
  const third = (await ranked(p)).due;
  assert.deepEqual(
    third.map((d) => d.kind),
    ["review"],
  );
  const thirdId = third[0]?.id ?? "";
  const thirdItem = await pageOf(p).evaluate((id) => window.prepair.startDue(id), thirdId);
  const thirdRight = rightFor(thirdItem.item.prompt);
  await reload(p);
  await page.getByTestId("due-start").click();
  await item.waitFor();
  if (thirdRight.kind === "code") await typeProgram(thirdRight.program);
  else {
    await pageOf(p).evaluate((a) => window.prepair.submitDue(a.id, a.answer), {
      id: thirdId,
      answer: thirdRight,
    });
  }
  await page.getByRole("button", { name: "Submit" }).click();
  await band.waitFor();
  assert.equal(await band.getAttribute("data-passed"), "true");
  assert.match((await band.textContent()) ?? "", /^Pass/);
  await shot(p, "due-review-pass");
  await page.getByRole("button", { name: "Done" }).click();
  assert.deepEqual((await ranked(p)).due, []);
  const snapshot = await ladderOf(p);
  assert.equal(rankText(snapshot), "gold 1 34");
  const kinds = snapshot.myActivity.map((a) => a.event.kind);
  assert.ok(
    kinds.includes("reimplemented") &&
      kinds.includes("review-failed") &&
      kinds.includes("review-passed"),
  );
  await quit(p);
  passed(
    "reimplementation and spaced review",
    "not due at 23:59:30 on the day of the solve, due at 00:00:30; played as a queue from Today with the sidebar locked: a blank reimplementation failed (a double click recorded once) and waited a day, then paid +8 once from the editor; a failed review cost 8 RR and came back next day; a review done elsewhere while open said it was no longer due; the next review three days on passed from the editor",
  );
});

// ---------------------------------------------------------------------------------------------
// Signed in

const M1: Player = {
  name: "Gus",
  person: "gus",
  character: "crab",
  userData: join(work, "gus-1"),
  deviceName: "Gus Laptop",
  url: () => backendUrl,
};
const M2: Player = {
  name: "Gus",
  person: "gus",
  character: "crab",
  userData: join(work, "gus-2"),
  notesName: "Gus 2",
  deviceName: "Gus Desktop",
  url: () => backendUrl,
};
const H: Player = {
  name: "Hal",
  person: "hal",
  character: "turtle",
  userData: join(work, "hal"),
  url: () => backendUrl,
};

async function playerRowOf(person: Person): Promise<Record<string, unknown>> {
  const { userId } = await tokenFor(person);
  const row = table("players").find((p) => String(p.tokenIdentifier).endsWith(`|${userId}`));
  assert.ok(row, `${person} has a player on the server`);
  return row;
}

test("one account, two computers", async () => {
  await start(M1);
  await signIn(M1);
  await untilSession(M1, (s) => s.state === "active", "M1 active");
  const view = await startGame(M1, "dsa", "placement");
  const parts = partsOf(M1, view.id);
  const answers = rightAnswers(view, parts);
  await answerAll(M1, view, answers.slice(0, 1));

  // Gus moves to the second computer mid-game: the game follows through the log, its answers
  // stay where they were typed, and the first computer can no longer write.
  await start(M2);
  await signIn(M2);
  await untilSession(M2, (s) => s.state === "inactive", "M2 inactive");
  await assert.rejects(startGame(M2, "dsa", "placement"), /inactive/);
  await takeOver(M2);
  await untilSession(M1, (s) => s.state === "inactive", "M1 inactive");
  await assert.rejects(
    pageOf(M1).evaluate((a) => window.prepair.answerGamePart(a.id, 1, a.answer), {
      id: view.id,
      answer: answers[1] ?? { kind: "written" as const, text: "" },
    }),
    /inactive/,
  );
  await assert.rejects(finishGame(M1, view.id), /inactive/);
  await assert.rejects(
    pageOf(M1).evaluate((id) => window.prepair.submitDue(id, { kind: "written", text: "" }), "x"),
    /inactive/,
  );
  passed(
    "inactive computer",
    "starting, answering and finishing a game and submitting due work were refused on the inactive computer",
  );

  await untilCondition(
    async () => (await pageOf(M2).evaluate(() => window.prepair.getGame()))?.id === view.id,
    "M2 to see the game",
  );
  const resumed = await pageOf(M2).evaluate(() => window.prepair.getGame());
  assert.ok(resumed);
  assert.ok(resumed.parts.every((x) => x.answer === null));
  await answerAll(M2, resumed, answers);
  const result = await finishGame(M2, view.id);
  assert.equal(result.passed, true, JSON.stringify(result));
  assert.deepEqual(result.after, { tier: "silver", subtier: 1, rr: 0 });

  // Both computers and the server agree; the game is on the server once.
  await untilLadder(M1, (s) => rankText(s) === "silver 1 0", "M1 to follow the result");
  await untilLadder(M2, (s) => s.sync.state === "synced", "M2 synced");
  assert.equal((await ranked(M1)).game, null);
  const gus = await playerRowOf("gus");
  const rows = table("attempts")
    .filter((a) => a.player === gus._id)
    .sort((a, b) => Number(a.seq) - Number(b.seq));
  const ids = rows.map((r) => (r.attempt as Attempt).id);
  assert.deepEqual(ids, [view.id, `${view.id}:end`]);
  const standing = table("playerStandings").find((r) => r.player === gus._id);
  assert.deepEqual(standing?.ranks, [
    { track: "dsa", tier: "silver", subtier: 1, rr: 0 },
    { track: "system-design", tier: "gold", subtier: 1, rr: 0 },
  ]);
  writeFileSync(
    join(artifactDir, "server-attempts-gus.json"),
    `${JSON.stringify(rows, null, 2)}\n`,
  );
  passed(
    "one account, two computers",
    "a placement probe started on one computer resumed and finished on the other; the server holds its start and end once and the same rank as both computers",
  );

  // Gus declines the next DSA probe on the active computer: the server keeps the choice, and the
  // other computer stops offering it, also after a restart. He keeps Silver 1.
  assert.equal((await ranked(M1)).tracks.dsa.placement?.tier, "silver");
  await pageOf(M2).evaluate(() => window.prepair.declinePlacement("dsa"));
  assert.equal((await ranked(M2)).tracks.dsa.placement, null);
  await untilCondition(
    async () => (await ranked(M1)).tracks.dsa.placement === null,
    "M1 to see the decline",
  );
  await quit(M1);
  await start(M1);
  assert.equal((await ranked(M1)).tracks.dsa.placement, null);
  assert.equal(rankText(await ladderOf(M1)), "silver 1 0");
  const choices = table("attempts").filter(
    (a) => a.player === gus._id && (a.attempt as Attempt).kind === "placement-choice",
  );
  assert.equal(choices.length, 1);
  passed(
    "decline follows the account",
    "a decline on one computer reached the server once and the other computer, which offered no placement after a restart and kept Silver 1",
  );

  // Gus retakes placement on the active computer: the inactive one cannot, the server keeps the
  // choice, and the other computer offers the first probe again. He still holds Silver 1.
  await assert.rejects(
    pageOf(M1).evaluate(() => window.prepair.retakePlacement("dsa")),
    /inactive/,
  );
  await pageOf(M2).evaluate(() => window.prepair.retakePlacement("dsa"));
  assert.equal((await ranked(M2)).tracks.dsa.placement?.tier, "bronze");
  await untilCondition(
    async () => (await ranked(M1)).tracks.dsa.placement?.tier === "bronze",
    "M1 to see the retake",
  );
  assert.equal(rankText(await ladderOf(M1)), "silver 1 0");
  await untilCondition(
    () =>
      table("attempts").filter(
        (a) => a.player === gus._id && (a.attempt as Attempt).kind === "placement-choice",
      ).length === 2,
    "the server to hold the retake",
  );
  const serverGames = table("playerState").find((r) => r.player === gus._id)?.games as
    | { track: string; placementOffer: string | null }[]
    | undefined;
  assert.equal(
    serverGames?.find((g) => g.track === "dsa")?.placementOffer,
    "bronze",
    "the server folds the retake to the first probe",
  );
  passed(
    "retake follows the account",
    "a retake was refused on the inactive computer; on the active one it reached the server, whose state offers the Bronze probe, and the other computer, which kept Silver 1",
  );

  // Replaying the log under the rules gives the same state and standing.
  const state = () => {
    const s = table("playerState").find((r) => r.player === gus._id);
    const st = table("playerStandings").find((r) => r.player === gus._id);
    return JSON.stringify([s?.ranks, s?.games, st?.ranks, st?.weekClocks]);
  };
  const live = state();
  convexCli(["run", "attempts:recompute", JSON.stringify({ player: gus._id })]);
  await untilCondition(() => {
    const jobs = table("_scheduled_functions").filter((j) =>
      String(j.name ?? "").includes("recomputeStep"),
    );
    return jobs.length >= 3 && jobs.every((j) => (j.state as { kind?: string }).kind === "success");
  }, "recompute to finish");
  assert.equal(state(), live);
  passed("recompute", "replaying the account's games gave the same fold state, games and standing");
});

test("the partner sees games and drops", async () => {
  await start(H);
  await signIn(H);
  await untilSession(H, (s) => s.state === "active", "H active");
  const { code } = await pageOf(M2).evaluate(() => window.prepair.createInvite());
  await pageOf(H).evaluate((c) => window.prepair.joinPair(c), code);
  const seen = await untilLadder(
    H,
    (s) => s.pair?.partnerActivity.some((a) => a.event.kind === "game") ?? false,
    "Hal to see Gus's placement",
  );
  const partner = seen.pair?.partner.tracks.dsa;
  assert.ok(partner?.state === "ranked" && partner.rank.tier === "silver");

  // A week after Gus's last ranked work, Hal's clock shows Gus one subtier lower, with an
  // activity line for the drop; Gus's own computer shows the same.
  const later = Date.now() + 8 * DAY;
  await setClock(H, later);
  await setClock(M2, later);
  const dropped = await untilLadder(
    H,
    (s) => s.pair?.partnerActivity.some((a) => a.event.kind === "rank-dropped") ?? false,
    "Hal to see Gus's weekly drop",
  );
  const after = dropped.pair?.partner.tracks.dsa;
  assert.ok(after?.state === "ranked");
  assert.deepEqual(after.rank, { tier: "bronze", subtier: 3, rr: 50 });
  assert.equal(rankText(await ladderOf(M2)), "bronze 3 50");

  // Signing out clears the previous account's game results so solo play never sees them.
  const prevResult = (await ranked(M2)).lastResult;
  assert.ok(prevResult, "M2 still holds Gus's last game result while signed in");
  await pageOf(M2).evaluate(() => window.prepair.signOut());
  await untilCondition(
    async () => (await ladderOf(M2)).account === null,
    "M2 to finish signing out",
  );
  assert.equal((await ranked(M2)).lastResult, null);
  await assert.rejects(
    pageOf(M2).evaluate((id) => window.prepair.getGameResult(id), prevResult.gameId),
    /No result/,
  );

  passed(
    "the partner sees games and drops",
    "Hal saw Gus's placement result live, both computers showed Gus at Bronze 3 eight days on, and signing out cleared Gus's last game result",
  );
});
