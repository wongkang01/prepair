<img src="assets/icon.svg" width="64" height="64" alt="">

# prepair

A ranked interview prep ladder for a pair of players.
macOS and Windows desktop app (Electron, React, Convex).

Download it from https://prepair.up.railway.app.
The [Releases](../../releases) page lists what changed in each version.

## Run

Requires [Bun](https://bun.sh).

```sh
bun install        # also downloads the Electron binary
bun run dev        # app with hot reload
bun run build      # bundle main, preload and renderer into out/
bun run start      # build, then launch the built app
bun run typecheck
bun run lint       # Biome lint and format check; `bun run format` fixes
bun run test:e2e   # runs drills and host in parallel, then app, pair, account and games; spends subscription quota
bun run test:e2e:drills # the drill engine over every content item, plus its failure modes (about 1.5 to 2 min)
bun run test:e2e:host   # two recall matches and two assistant questions straight through the AI host
bun run test:e2e:app    # builds, then drives the app window: setup, every screen, the sidebar, drills, one match
bun run test:e2e:pair   # builds, then app windows sign in, pair and sync over a local Convex backend and the WorkOS emulator
bun run test:e2e:account # builds, then drives the account screens and the active-computer cover against the same
bun run test:e2e:games  # builds, then plays placement, promotion and defence games, weekly drops and due work
bun run package         # builds prepair.app, prepair.dmg, the update zip and latest.json into release/
bun run test:packaged   # packages, then opens the app as Finder would and plays a drill
bun run package:win     # Windows only: release/prepair-setup.exe and latest.yml
bun run test:packaged:win # Windows only: packages, then runs the same check on release/win-unpacked
bun run test:update     # builds versions 1.0.0 and 1.0.1 and updates one to the other (about 5 min)
```

The app keeps the player's notes as Markdown files in `~/Documents/prepair`, or in `PREPAIR_NOTES_DIR` when that is set.
On start it checks in the background that every curriculum note and index exists, which needs only the curriculum map.
Only when one is missing does it load the content and write the missing files; it never rewrites an existing file.
Every notes IPC call waits for that to finish.

Recall matches need [Claude Code](https://code.claude.com) installed and signed in with a Claude account.

## Settings

The Settings entry at the foot of the left sidebar opens Settings over the app (`components/Settings.tsx`), closed with Esc or its close button.
It carries a dot while Claude Code is not ready, and then opens on Claude Code.
It is locked, like the rest of the sidebar, during a recall match, a ranked game or due work.
It has three sections:

- Profile: name and character (the one editor, see Sync), the account and partner, a way back into setup, What's new again, and the app and content versions.
- LeetCode: the player's LeetCode username, saved where name and character are: the account's (`players.leetcode`, live through `players.watchHead` and cached in `account.json`) when signed in, else this computer's own (`leetcode.json`).
  A username saved during sign-in, before `players.ensure` has made the account row, is applied once it has; this computer's own seeds a brand-new account.
  On save, main (`src/main/leetcode.ts`) asks LeetCode's public GraphQL endpoint whether the user exists and the page shows one line: their solved counts, no such user, or that LeetCode could not be reached within 8 s.
  The name is saved whatever LeetCode says.
  `PREPAIR_LEETCODE_URL` replaces the endpoint; the tests point it at a stub (`e2e/leetcode-stub.mts`).
- Claude Code: what detection found (state, version, path, the signed-in Claude account), Recheck, what to do when it is not ready, and the profile folder.

The profile folder is the Claude Code configuration folder prepair runs Claude Code with, a setting of this computer kept in `claude-folder.json` in the user data folder.
Unset, it is Claude Code's own default; a `CLAUDE_CONFIG_DIR` the app itself was started with is ignored.
Set, it is passed as `CLAUDE_CONFIG_DIR` to every Claude Code prepair starts or probes (detection, the examiner, the judges and the assistant) and never put in the app's own environment.
The folder is chosen with the native picker; a folder that does not exist is refused, and one deleted later makes detection say so instead of letting Claude Code make a new one.
A change re-runs detection at once and applies to the next session: the folder travels in the ready status, so a running match keeps its folder through examiner and judge, and a reply or judging in progress finishes on the folder it began with.
Idle assistant sessions close on a change, and the next question restarts them on the new folder with the conversation so far.
The AI host test writes transcripts and grades to `artifacts/e2e/<timestamp>/`.
The app test uses a temporary notes folder and a fresh attempt log, plays an item of every drill kind (free-text parts go to the real judge), checks the sidebar notes and assistant, drives Settings (the LeetCode check against a stub, and the Claude Code profile folder switched to a temporary folder and back), and writes a screenshot of each distinct screen and state, the match transcript and the assistant transcript to `artifacts/e2e-app/<timestamp>/`.
It runs under Node's test runner because Playwright's Electron launch hangs under Bun.
Every test window opens with `PREPAIR_BACKGROUND=1`: invisible, and without taking the mouse or the keyboard, so you can keep working while the tests run.
The pair and account tests share `e2e/cloud.mts`, which starts the open-source Convex backend binary on free ports with a temporary database (downloading it into the Convex CLI's cache the first time), pushes `convex/` to it, runs app instances with separate user data folders, and deletes the backend when done.
It runs the WorkOS emulator (`@workos/emulate`) in its own process, with every player it signs in seeded, and sets the backend's `WORKOS_API_URL` to it.
Each window signs in through its own main process: the test replaces `shell.openExternal` there with a browser stand-in that asks the emulator to sign in a player (`login_hint`) and follows the redirect into the app's loopback listener.
Player A connects through a TCP proxy the test cuts to play offline.
The pair test checks sync through main's typed IPC and writes screenshots of both windows, the server's attempt rows and `result.json` to `artifacts/e2e-pair/<timestamp>/`.
The account test drives the same through the screens only, clicking and typing, and writes a screenshot of every account and active-computer state to `artifacts/e2e-account/<timestamp>/`.
The games test drives ranked play through main's typed IPC: solo players on a clock moved into January 2027 (`PREPAIR_CLOCK_OFFSET_MS`, set in main as it goes) and two signed-in computers and a partner against the same backend.
It answers from the content files (`e2e/answers.ts`), has Claude Code write the oral defences a prepared player would (`e2e/defend.ts`), and writes `result.json` to `artifacts/e2e-games/<timestamp>/`.
Solo players also play through the screens by clicking: Setup's placement offer, the probes, promotion and defence games and their results, Today's and the Ladder's offers, the weekly drop notice and the due queue.
Answers too long to type are saved through IPC and the screen is reloaded, then each part is locked in by clicking.
It writes a numbered screenshot of each state, named after the mock state it matches (`design/mocks/games/screenshots/b-*.png`), to the same folder.

## Study assistant

A thread tab of the right sidebar is a chat with the study assistant (`components/Assistant.tsx`, its state in `assistant.ts`).
Main sets its phase from the page: Learn answers fully, Practice gives hints only, and Testing has no assistant.

- The input box (`components/AskBox.tsx`) sends with Enter; Shift+Enter starts a new line.
  Drafts are kept per thread.
- The model and effort button lists what the player's Claude Code offers (`supportedModels()`), never a fixed list.
  A pick applies from the next question on, in every thread, and is kept on this computer in `assistant-choice.json` in the user data folder.
  Until then, and when the picked model is no longer offered, it is `CLAUDE_MODEL` at low effort.
  The examiner and the judges never use the pick.
- "@" mentions a note.
  Main checks each path against the notes folder and names the notes in the app's part of the question, and the assistant reads them with its `read_note` tool.
- "/" at the start picks a study skill: `quiz-me`, `check-my-note` or `trace`.
  They are defined in `src/ai-host/skills.ts` and are part of the system prompt; a question only names the one picked, outside what the player typed.
  The phase rules come first: in Practice, `trace` makes the player do the tracing.
  The player's own Claude Code skills stay off.
- A session is the model's memory of a thread.
  Stopping a reply or rewinding ("Edit from here") ends it, and the next question starts a fresh one with exactly the turns still shown, up to the last 60.

## Notes in the sidebar

A note tab (`components/Note.tsx`) opens to read; the eye and the pencil in its header switch between reading and editing, and a new note opens to edit.
An edit is saved 500 ms after the last key, and when the tab, the page or the window closes.

The read view (`components/Markdown.tsx`) also shows assistant replies and the partner's notes.
Its code blocks (`components/CodeBlock.tsx`) have their language, a copy button and syntax colours.

The editor (`components/NoteEditor.tsx`, loaded with the first edit) is CodeMirror with the Markdown itself as its document, so the file is always exactly what was typed, and a file with Windows line breaks keeps them.
`live-markdown.ts` makes it look like the read view with decorations: it hides the Markdown symbols except on the lines the cursor or selection is on, and draws bullets, task boxes, code block headers and tables in place of their Markdown.
It decorates only the lines on screen, and a key renders no React component and does not read the text, so typing takes about as long in a 500 KB note as in a small one.
Keep it that way: no work per key that grows with the note.

`highlight.ts` colours code in both, from the same CodeMirror grammars (`languages.ts`) with the `--hl-*` colours of `tokens.css`.
A grammar loads when a fence first names its language; until then, and for a language it does not know, the code shows plain.

## Drill engine

`src/drill-host` makes every drill, exercise and question of a content file playable.
It runs in the main process with no Electron imports; `src/main/drills.ts` exposes it over IPC.
Python runs in Pyodide (Python 3.14) in worker threads, so player code never blocks the window.
The Python pool boots only when a DSA subconcept's drills, a DSA ranked game or a DSA due item are opened, or Python code runs, never on launch or for `getDrillCompletion` / `getDrillCompletions`.
Every graded submission gets a fresh interpreter, started from a memory snapshot in about 50 to 120 ms, with two spares kept waiting so a first submit or a Run followed by Submit rarely waits on a restore; the snapshot is cached on disk under `userData` with a checksum and rebuilt automatically if Pyodide, the harness, the hash seed or the runtime changes, or if the file is missing or corrupt.
Each hidden test has 2 s; a scratch run or a changed program has 10 s; output past 64 KiB is dropped.
A hidden test's 2 s covers importing the solution, the test's setup and the call; before it, an untimed job writes the test's files, compiles them and removes the last test's, so a slow machine's engine work is never charged to the player.

Answer keys stay in main.
`getDrills` returns views with no answers; recorded answers, explanations and the reference solution arrive only in the `AttemptResult` of a submission, in `reveal` and in each part's `recorded`.
Hidden tests never reach the player's interpreter with their expected value: it reports what the call returned, and the comparison runs in a separate interpreter.

### How the renderer calls it

All types come from `src/shared/ipc.ts`, which re-exports `src/drill-host/types.ts`.

1. `getDrills(subconceptId)` gives `{ items: ItemView[] }` in content order.
   Each view has a `ref` (`{ section, id }`) that every other call takes.
2. Show the item by its `kind`, collect an `Answer` of the same kind, and call `submitDrillAttempt({ subconceptId, ref, answer, durationMs })`.
   `durationMs` is the time the player spent, measured by the page.
3. Show the `AttemptResult`: `score`, one `PartResult` per checkpoint, test, cell or field (`right`, `partial`, `wrong` or `unmarked`, with `feedback` and the `recorded` answer), then `reveal`.
4. `getDrillCompletion(subconceptId)` (or `getDrillCompletions(subconceptIds)` for a batch) gives attempts, best score and completion per item, from the attempt log.

The drill pane (`src/renderer/src/components/Drill.tsx`, with the attempt in progress in `src/renderer/src/drill.ts`) is this client.
An item with a program (trace, predict) shows one question at a time straight under the program (direction C of `design/mocks/vertical-space`): the question takes the height it needs, and a program taller than the rest scrolls inside itself.
A row of numbers moves between the questions; a number shows whether its question is answered and, after a result, its mark, and the row counts the blank ones and ends with Submit or a game's Lock in.
It opens on the first blank question, a result opens the first one not right, and Enter in a one-line box (Cmd or Ctrl with Enter in a larger one) opens the next question; Enter never submits.
A one-line answer sits on its question's row, and an output box starts one row high and grows with the text; a box's size follows the kind of answer, never the recorded answer.
The other items with a stem shared by several questions (table and form) show the stem fixed above the questions, which scroll on their own; the questions keep at least a third of the pane (150 px at the least), so only a stem taller than the rest scrolls inside itself.
There, keyboard focus and the jump after submit to the first part not marked right scroll the questions, never the page.
A drill or exercise has its title on the row that says where it sits.
The game and due screens show items through the same `ItemBody`.
Read first folds to one line with its count; it starts folded once every row in it is read, and the player's toggle is kept for the item until the app closes.
A drill, exercise or question row is complete once some attempt at it scored every part right (`completed`); an attempt with an unmarked part never completes it.
Section percentages, the header total, "Continue", the recall match unlock and the notes nudge follow from that; the row shows the best score.

A part is right when the answer shows the player knows what the question asks; how they typed it counts only where the form is what the item teaches.
The marker takes the usual variations of a right answer everywhere, and a check records the other forms its own question allows (`accept`, see `src/content/README.md`).
Where no check is about the brackets, a list, tuple or set typed with other brackets or none is right (`freeBrackets`); an item about the difference sets a type test and stays strict.
It never takes a form that is the mistake an item teaches: a list for a tuple, `2` for `2.0`, a quoted string in printed output, a tuple's values printed without its brackets.

Per kind:

- `trace`: one text box per checkpoint; `input` says what it takes (`output`, `value`, `count`, `exception`, `exception-line` or free `text`).
  Send `{ kind: "trace", checkpoints: string[] }`, with "" for unanswered.
  An empty `output` answer means "prints nothing".
  A `value` is compared as Python prints it, and also taken as people write it in words: `count = 2`, `i = 3, count = 2`, `5 and 3`, `4, then 7`, a bare word for a string (`elif`, `[d, r]` for `['d', 'r']`), a sequence split by `->`, `;` or spaces, a set or dict without its braces (`ana, raj`, `A 0, B 5`), `yes` and `no` for True and False, `three` or `once` for a number, `module` for `<module>`, `empty` for an empty container and `inf` for infinity.
  Backticks, a leading `the`, `only` or `both`, a trailing `branch` or `class`, a number's unit or working (`28 comparisons`, `7 + 6 = 13`), a final full stop and an explanation after the value do not count.
  A hedge or a second number (`about 28`, `3 or 4`) makes the answer wrong.
  A check's `accept` values are right too.
  A wrong value gets one plain reason (not a value, a list for a tuple, an int for a float), and the result gives the recorded value as Python prints it (`recordedValue`) beside the recorded prose.
  `exception-line` checks the line too, as in `IndexError, line 4`; exception names ignore case and spacing (`index error`) and may come with a message or `raises` in front.
  A `count` is read the same way (`3 times`, `28 comparisons`), and `never` or `none` is 0.
  An `output` that writes commas where `print` puts spaces between values (`1, 10, 2.5, second`) is right, with a note giving the exact output; so is a printed list, tuple, set or dict typed without its spaces or with `"` for `'`.
  Every value, bracket and line must still be as printed.
- `predict`: the outcome (`prints` with stdout, or `raises` with the exception and what printed first, or null for unanswered), then one answer per follow-up.
  A follow-up with `asks: "outcome"` comes with its `edit`: show the changed program and take an outcome.
  One with `asks: "edit"` takes `{ kind: "edit", line, replacement, file? }`, which the engine runs; it replaces one line with at most `lines` lines, three more than the recorded change.
  The replacement's shared indentation is replaced by the old line's (`src/drill-host/edit.ts`, which the pane uses too), so it may be typed bare or as the listing shows it.
  An edit that only prints constants where the recorded one does not is wrong: it types the output in and changes nothing (`printsConstants`).
- `code`: an editor seeded with `starter`; send `{ kind: "code", program }`.
  A name in `forbidden` counts only as the built-in, method or module: a variable of the player's own may share it.
  The result's `code.tests` says per hidden test whether it passed, what it printed and the error, and for a wrong value what the solution returned, never its input or expected value.
- `table`: one cell per column per row; `choice` columns are pickers.
  Send `{ kind: "table", rows: Record<columnId, string>[] }`.
  An `exact` cell may leave out what its column's label says (`3` for `ACK 3` under "ACK sent", `75 s` for 75 under "TTL left (s)"), and any way of writing no value (`-`, `nothing`, `no ACK`) matches a recorded `None`.
  A number may carry the unit or noun its row asks for (`560 MB` for "How many MB ...") and a scale word (`60k`), and `and` may stand for the last comma of a list; a unit the row does not name (`560 GB`) stays wrong.
  Numbers are compared by value (`2.50` is 2.5, `30M` is 30,000,000), a status code may carry its phrase (`204 No Content`), and a hedge or a second number is wrong.
  The judge sees the row's other cells, so it marks the reason for the choice the player made.
- `multipleChoice`: `options` come in a new random order on every `getDrills`; send the chosen option's text.
- `form` and `written`: free text, marked by the judge.

Judged parts (free text, judged cells and checkpoints) go to the player's Claude Code in one request per attempt; a view with such a part has `judged: true`, and the pane does not submit it while Claude Code is not ready.
When Claude Code is not ready, or does not answer within 60 s, those parts come back `unmarked`, `complete` is false, and they count on neither side of the score.
An unmarked part carries no recorded answer, and the reveal leaves out what the judge marks against, so a player cannot copy it and submit it once the judge is back.
A partial answer marked against a list of points (written exercises, forms) earns the share of the points it covers.
The same answer to the same question is judged once per app session.

`runDrillCode({ subconceptId, ref, program, entry? })` is the Run button: ungraded and unlogged, for a code item, or for a trace or predict item after the player has submitted an attempt (before that it rejects).
`entry` is the file to run as `__main__`, main.py by default; the pane runs the file open in the editor.
One run at a time: a new run cancels the one before, and `cancelDrillRun()` cancels it; a cancelled run resolves with `cancelled: true`.
Runs have their own interpreter slot, so they never delay marking.

Attempts are appended to `drill-attempts.jsonl` in the app's user data folder, one JSON line each, never rewritten.
If a write fails, the result still comes back with `logged: false`, and the record is written with the next attempt.

Known differences from desktop CPython: Pyodide runs about 2x slower, and its 32-bit hashes iterate sets of strings, tuples and negative ints in another order.
`bun run test:e2e:drills` replays every recorded answer in the engine and lists any recorded value it does not reproduce, so run it after changing content.

## Rank, sync and pair

Rank comes from attempts, never from stored totals.
`src/shared/ladder.ts` holds every RR and rank rule as pure functions: `applyAttempt` turns one attempt into RR, rank, mastery and feed lines, and rank is that fold over a player's attempts in upload order.
The Convex functions and the app both import it, so they agree, and the rules can be retuned and replayed (`npx convex run attempts:recompute '{"player": "<id>"}'`).
Its tunable constants are at the top of the file.

Main keeps the ladder logs (`src/main/ladder.ts`): each drill engine attempt is appended directly after it is marked, and each recall match is written when the judge grades it.
Signed out, the active log is the solo log, `ladder-attempts.jsonl` in the user data folder.
Signed in, each account has two logs in `accounts/<key>/`: `ladder-attempts.jsonl` holds server-confirmed attempts in server `seq` order, and `pending-attempts.jsonl` holds local unsent attempts.
A byte-offset cursor over the drill log (`drill-import.json`) catches up any unimported drill attempts in the background without blocking startup or re-reading the log on every drill.
The player's own rank, RR today, activity and drill completions (`getDrillCompletion`, `getDrillCompletions`) are maintained incrementally in memory from the active log, so they show with no account and no network and follow the player across devices.

### Ranked play

`src/main/games.ts` runs placement probes, promotion games and rank defences, and the due work of the subconcept loop: next-day reimplementations and spaced reviews.
The rules are in `src/shared/ladder.ts`, with every number a named constant at the top.

- A game is two attempts in the ladder log: its start (id `gameId`), with its parts, and its end (`${gameId}:end`), with every part's score.
  The fold scores the end, so the server and every computer agree, and the same game finished on two computers counts once.
- `src/drill-host/game.ts` picks a game's items from existing content with a seeded generator: traces and predicts, scenario drills (multiple choice in system design), one coding problem with hidden tests (a structured response in system design), and an oral defence of the coding answer.
  Promotion and defence games hold fixed counts (`GAMES`) and take part of their traces and scenarios from the tiers below.
  A DSA tier with fewer than three scenario drills (Gold, Diamond and Master today) uses none of its own, since every game would serve the same ones; traces take their places and their share of the score.
  A placement probe runs for its tier's time (`PLACEMENT_MINUTES`: 12 minutes at Bronze, 15 at Silver, 20 at Gold, 25 at Platinum, 30 at Diamond and Master) and has no fixed counts: it holds one coding item and as many traces and scenarios of its tier as fit, the first scenario chosen before the rest so that a long one has room.
  Its coding item asks for at least `MIN_CODING_LINES` lines where the tier has enough such items, its traces carry their whole share only from `MIN_TRACE_ANSWERS` answers on (the coding item takes the rest), and multiple choice carries the scenarios' whole share only from `MIN_SCENARIOS` questions on.
  In every game the traces share their weight by the answers they ask for, up to `MAX_TRACE_ANSWERS` each, so one answer never decides a game.
  `itemSeconds` estimates each item's time from its size (lines of code to read or write, without those a starter gives, and answers to give), and a probe's items fill at most `PLACEMENT_FILL` (80%) of its time; the estimate is a rule of thumb, not a measurement.
  Every probe has a trace and a coding item, the coding item takes at most half the time, and the same seed always draws the same items.
  Views carry no `ref`, subconcept or pattern; part titles are "Trace 2", "Scenarios 1", "Problem", "Oral defence".
- Answers wait in `game.json` beside the active log and are all marked when the game ends, with one judge request for every judged part (`src/drill-host/batch.ts`).
  A game is timed from its start; quitting keeps it, reopening resumes it while time remains, and one whose time ran out is scored on what was answered as soon as the app (or another computer of the account) opens.
  An expired game that never got its end is scored as nothing when the next attempt arrives, so leaving cannot dodge a result.
- Placement is offered per track until the player has finished it (a probe failed, or the top one passed) or declined it, also to a player who has played there; probes start at the lowest tier with content, and a passed probe offers the next.
  A passed probe places in subtier 1 of the next tier and a failed one in subtier 1 of its own; the last probe, passed, places in subtier 3 of its tier, the most placement gives (games started from `TOP_PLACEMENT_FROM`).
  A probe's result replaces the rank held (tier, subtier and RR 0); solved items and mastered subconcepts stay, and paid items still pay nothing.
  Declining is a `placement-choice` attempt in the log, so it follows the account to every computer; skipping placement in setup declines it in every track that offers it.
  Placement that is finished or declined can be retaken (0.2.3): a "retake" choice, also in the log, offers the track's first probe again.
  The rank held stays until a probe's result replaces it, with a lower rank too, and the player may decline again.
  A retake is not on offer while placement is, in system design before it opens, or during a game; an app older than 0.2.3 skips the choice in a synced log, so it shows the rank from before the retake until it updates.
  A probe the old rule would refuse (any other attempt in the track cleared `placementNext`, which logs from before 0.2.1 still fold by) is preceded by a "play" choice, so those logs fold to exactly the ranks they did.
  While placement is on offer in a track, its promotion game and rank defence wait; the weekly drop does not.
- A finished game (placement, promotion or defence) can be reviewed from its result (`getGameReview`): each part's answer, marks and correct answers, a failed hidden test's call and expected value, and the subconcept to practise.
  Parts never reached show their correct answers too, and score 0.
  The review is kept with the result in `game-review.json` until the player continues, and an app update drops it.
  A failed reimplementation or spaced review shows the failed tests' calls and expected values in the same way.
- A recall match's result opens a review of the player's answers, question by question: right, partly right or wrong, what was missing, and the right answer, all from the judge's verdict.
- Each track has a weekly clock from its last ranked work (RR earned, or a ranked game ended).
  A week without ranked work drops one subtier, worked out from timestamps when the state is read and recorded by the fold with the next attempt, so nothing is written at the moment of the drop.
  The rank defence opens two days before a drop: a pass restarts the week, a fail drops a subtier at once.
- A reimplementation is due from the calendar day after an exercise's first solve, in a blank editor against the same hidden tests, and pays once.
  A spaced review serves one problem from a mastered subconcept, unlabelled, on the `REVIEW_INTERVALS_DAYS` schedule; a fail costs RR and starts the schedule again.
- Starting, answering and finishing games and submitting due work are writes, refused on an inactive computer.
  While a game runs, main refuses drills, recall matches, the assistant and due work.
- `src/main/clock.ts` is ranked play's clock; `PREPAIR_CLOCK_OFFSET_MS` shifts it, read on every call.
- The last game finished on this computer is kept in `game-result.json` beside the active log until the player has seen it (`markResultSeen`), so a restart cannot lose it.

The renderer calls (all types in `src/shared/ipc.ts`):

| Call | Gives |
| --- | --- |
| `getRanked()` and the `rankedChanged` event | Per track: placement on offer or open to a retake, the promotion game (available, cooling down until, or locked and why), the rank defence (available, or when it opens), the next weekly drop, drops not yet shown, the placed tier; the game in progress, the last result, and the due list for Today. |
| `startGame(track, kind)` | The new game's view: parts, each part's item without its ref, time left. |
| `getGame()` | The game in progress, resumed; finishes one that ran out first. |
| `answerGamePart(gameId, part, answer)` | Saves an answer; it can change until the end. |
| `runGameCode(gameId, part, program, entry?)` | An ungraded run of a coding part. |
| `finishGame(gameId)`, `getGameResult(gameId)` | Score, pass, rank before and after, RR change, cooldown, the next probe, and per-part credit (feedback for the oral defence only). |
| `markResultSeen(gameId)` | The result has been shown: it leaves `lastResult`. |
| `startDue(dueId)`, `runDueCode(...)`, `submitDue(dueId, answer)` | A due reimplementation or review, unlabelled, and its marks, RR change and rank. |
| `markDropsSeen()` | Clears the drops `getRanked` lists as not yet shown. |
| `declinePlacement(track)` | Declines placement in the track, keeping the rank held. |
| `retakePlacement(track)` | Offers placement in the track again, from its first probe, once it is finished or declined. |

The standing's `defenceInDays` is the days until the next weekly drop, once three or fewer.

The screens (direction B of `design/mocks/games`):

- A game in progress (`screens/Game.tsx`, its state in `game.ts`) covers the pane, with the left sidebar folded to its rail and locked, the right sidebar and Settings locked, and history keys off; a placement probe takes the whole window instead.
  Its rail (`components/RankedRail.tsx`) has the clock, counting down once a second from main's `timeLeftMs` rather than the page's clock, every part in order, and what each outcome does.
  Parts are answered in order: Lock in moves to the next part and never back, though the engine would take a changed answer until the end.
  The pane has no header, since the rail names the part: Lock in ends a trace's question row, sits beside a coding part's Run, and is under any other part.
  The part on screen is kept in localStorage per game, and a draft is saved with `answerGamePart` once typing pauses and again as time runs out, so a game reopened after a restart shows the same part and what was typed, and a game ended by the timer is scored on it.
  End game finishes it at once; parts not locked in that were never typed score nothing.
  The coding part runs the player's code with `runGameCode`; the oral defence is a written answer.
- The result (`GameResultScreen`) takes the window until Continue: the rank before and after, the score, each part's credit with the judge's feedback on the oral defence, and the outcome, or for placement the probes played, the rank so far and the next probe to start.
- Today's rank cards and the Ladder's current tier show what the track offers (`components/TrackAction.tsx`): placement, the promotion game, the rank defence while the drop is two days off, a promotion game cooling down with its time, or a drop that is near and when the defence opens.
  Today lists weekly drops that happened while the player was away until dismissed (`markDropsSeen`).
  Placement also offers "Keep <rank>", which declines it.
  Setup's last step offers placement per track; Skip placement declines it.
  For a track whose placement is finished or declined it has "Retake <track> placement", which puts the first probe back on offer.
- Due work (`screens/Due.tsx`, its state in `due.ts`) opens from Today as a queue in the same rail layout, with the sidebars locked while it is open; each item shows its marks, RR change and rank inline once submitted, and nothing is recorded before that, so leaving costs nothing.

### Sign-in

Accounts are WorkOS AuthKit users, and sign-in goes straight to Google (`provider=GoogleOAuth`), so Google must be enabled in the WorkOS environment.
`src/main/auth.ts` signs in through the system browser as a public client: PKCE (S256) and `state`, no client secret, and no API key anywhere in the app.
AuthKit returns to a one-shot listener on `http://127.0.0.1:<random port>/callback`, registered with WorkOS as `http://127.0.0.1:*/callback`, the one plain HTTP address WorkOS allows native apps in production.
It needs no protocol registration, so it works the same unsigned, packaged or in development, on macOS and Windows, and in several app instances at once.
A sign-in can be cancelled, times out after 10 minutes, and refuses a callback whose `state` it did not make.
The refresh token is the session: `session.json` holds it encrypted with the OS keychain (`safeStorage`), it rotates on every refresh, and the new one is written before its access token is used.
Access tokens (5 minutes) stay in memory; one refresh runs at a time.
A refresh WorkOS refuses (`invalid_grant`) signs the machine out; a refresh that fails for a passing reason keeps the session and is tried again.
Without a working OS keychain, sign-in fails with `keychain` and the app stays solo; a saved session the keychain can no longer open is dropped, and the machine is signed out.
Signing out, by the player or by WorkOS, keeps the account's folder, so unsent attempts upload at the next sign-in.

Signing in is optional: the app works fully signed out, and sign-in is only for keeping rank and notes on every computer and for pairing.
The player's own standing in the left sidebar opens the account sheet (`AccountSheet.tsx`), and a short line under it gives the sync state: "Sign in", "Signing in", "Synced", "Syncing" or "Offline" with the count waiting, "Notes paused", "N notes to check" or "Sync error".
Signed out, the sheet says what sign-in is for and offers "Sign in with Google" and "Not now"; while the browser is open it offers "Open the page again" and "Cancel".
Signed in, it shows the account and the sync of attempts and notes, lists conflict copies and notes too large to sync with a way to open each, and signs out, asking again when changes have not uploaded.
"Add partner" sits in the partner's place in the sidebar until the player is paired; it opens the sheet on its Invite tab (a single-use code to copy) or Join tab, after sign-in when needed.
Today shows no partner card and Pair an empty partner slot until there is a real partner: nothing shown is sample people or activity.
Once paired, the partner's standing opens their notes, read only, in the right sidebar.

### Right sidebar

The right sidebar (`components/SidePanel.tsx`, its state in `sidebar.ts`) keeps one row of tabs per page: notes, chats with the study assistant, and the partner's notes.
The split button in that row shows a note and a chat together: each pane shows the tab last used of its kind, and a note cited in the chat opens beside it.
Notes sit above the chat, or left of it once the sidebar is wide enough to give each 320 px.
The line between them drags, moves with the arrow keys and goes back to half on a double-click.
The sidebar's width, the split and its share are kept on this computer, and a small window narrows the sidebar without changing the kept width.

### Sync

`src/main/sync.ts` owns the Convex connection: one `ConvexClient` authenticated with `setAuth`, so the renderer never sees a token and its CSP stays `'self'`.
After sign-in it calls `players.ensure`, which makes the player on first use, and subscribes to `pairs.view` and `players.watchHead`.
On the first sign-in on a machine where no account has signed in before, solo play moves into the account's pending log (`solo-joined.json`).
A single serialized sync loop pulls from `attempts.mine` whenever `syncHeads.attemptsSeq` advances or on start and reconnect, then pushes pending attempts in batches of 50 through `attempts.submit`.
When no other device wrote between the local cursor (`accounts/<key>/sync.json`, `{ lastSeq }`) and a batch, the device appends the confirmed attempts locally using the server's returned timestamps; otherwise it pulls in exact server `seq` order so every device converges on the same log and rank.
Each attempt carries an id made on the device, and the server skips one it already has, so a retry or a crash between upload and local bookkeeping never counts twice.
The server orders a player's attempts by arrival (`seq`) and dates each at the device's time, but never later than its own, and folds each at that date, which every device then keeps.
Main coalesces and diffs updates before pushing `ladderChanged`, `syncStatusChanged` and `completionsChanged` separately to the renderer, where hooks subscribe by store slice so partner activity or sync status changes do not re-render open drills or subconcept views.

Sync states: `signed-out` (solo), `signing-in`, `offline`, `syncing` and `synced`.
The name and character are the account's, not the computer's.
While signed out, this computer's own name and character live in `identity.json` (sent to the renderer as `local` in the ladder data) and seed a new account on first sign-in; first-run setup saves them there.
Once signed in, `players.name` and `players.character` on Convex are the truth across every computer (kept live through `players.watchHead` and cached in `accounts/<key>/account.json`, sent as `account`), and `updateAccount` writes to the server.
The renderer shows `account` when signed in and `local` otherwise, and Settings is the one editor: it calls `updateAccount`, which main applies to whichever is current, so a second computer signing in shows the account's name and never renames it.
Signing out shows this computer's own name again.
The renderer keeps only whether setup is done in `localStorage`; a name and character an earlier version kept there move to `identity.json` once, while signed out.
`openSync` also returns a `SyncSession` for multi-device sync: the authenticated client, the signed-in player with a listener for sign-out and account switches, the shared `watchHead` cursor and connection listeners, a random per-install id and OS host name (`device.json`) and the account's folder.

### Active computer

`src/main/session.ts` enforces one active computer per signed-in account through `playerSessions` (`convex/sessions.ts`), leaving signed-out solo play unchanged (`state: "solo"`).
A lone computer becomes active immediately with zero idle heartbeats.
When a second computer connects while another is recorded active, it sends a short liveness probe; a live holder acknowledges it immediately and the arriving computer stays inactive showing the holder's computer name, while a crashed or sleeping holder times out and the arriving computer becomes active automatically.
An inactive computer blocks writes in the main process (drills, recall matches, notes and account changes) and lets the player choose "use this computer" (`takeOverSession`).
Takeover is a graceful handoff: the previous computer enters `handing-off`, allows a short grace window for an in-flight 500 ms note save debounce, flushes pending attempts and dirty notes, and calls `sessions.releaseHandoff`; the new computer pulls attempts and notes before becoming `active`.
If the previous computer stalls or drops offline during handoff, the new computer takes over after the handoff timeout, and whatever the old computer had unsynced merges or writes conflict copies when it reconnects.
Normal quit, sign-out and OS suspend release the active claim cleanly.

The renderer covers the window whenever main blocks writes (`SessionCover.tsx`): the app stays mounted underneath but inert, so an open drill, a running match or a note keeps its state, and its key shortcuts stop.
Inactive, it reads "prepair is active on <computer>" with one action, "Use this computer", and a short line when a takeover cannot start (offline); this is both what a second computer sees when it starts and what the first sees after a switch, so switching back is the same action.
Handing off, it reads "Moving to <computer>" with the attempts and notes still saving; taking over, "Waiting for <computer> to save your work", then "Getting the latest from <computer>".
`checking` blocks input from its start, as main does, but draws nothing for its first second, so a probe a live computer answers never flashes; after that it reads "Checking for prepair on <computer>".

### Notes sync

`src/main/notes-sync.ts` syncs Markdown notes through Convex using `SyncSession` while keeping the notes folder a plain folder of Markdown files on disk.
All sync bookkeeping stays outside the notes folder, in `accounts/<key>/notes-sync.json` and `userData/notes-owner.json`.
Untouched generated starter notes are never uploaded, and deleting a synced curriculum note resets it to the blank starter on other devices.
The active computer uploads edited notes after a 4-second quiet debounce (capped at 30 seconds while typing, and flushed on blur, handoff and quit) in batches of up to 20 notes through `notes.upsertBatch`.
Other online computers follow live through `players.watchHead`, pulling metadata deltas from `notes.changes` by commit timestamp and fetching only changed bodies from `notes.getBodies`.
Offline divergence uses optimistic `expectedRev` checks: the server copy keeps the canonical path and the local draft is saved beside it as `<name>.conflict-YYYY-MM-DD-<computer-name>.md`, named after the computer the draft was written on, and synced to every device.
Idempotent retries match on content hash and deleted state before checking `expectedRev`, so a dropped response never creates a false conflict.
Synced notes are capped at 512 KiB; larger files stay intact locally and are listed in `getNotesSyncStatus()` (`notesSyncStatusChanged`).
On a shared machine, the first account that signs in claims the machine's notes folder (`notes-owner.json`) and uploads its solo non-starter notes after pulling; any other account signing in on the same folder pauses notes sync (`state: "paused"`, `reason: "different-account"`) so nothing crosses accounts and no files are deleted.
Paired partners read each other's synced notes on demand (`notes.partnerLatest` while the Pair screen is open, plus `listPartnerNotes` and `readPartnerNote`) and cannot write them.
`notesChanged` carries `{ paths, treeChanged }` so only the affected open note tab reloads and the sidebar tree refreshes only when files or word counts change.
Convex (`convex/`): `players` (the WorkOS identity's `tokenIdentifier`, name, character and LeetCode username), `playerStandings` (partner-visible ranks, mastery count, 15-minute `recentRr` buckets and weekly clocks), `playerState` (private fold state, games and `lastSeq`; a player from before games gets their game state rebuilt from their log on their next upload), `solvedItems` (O(1) keys paid once: solved items and reimplemented exercises), `syncHeads` (per-player sync cursor for attempts and notes), `playerSessions` (active computer, liveness probe and handoff state), `noteMeta` (small indexed note metadata and soft-delete tombstones), `noteBodies` (unindexed note text), `groups`, `memberships`, `invites`, `attempts` and `activity`.
Public functions: `players.ensure`, `players.update`, `players.setLeetcode`, `players.watchHead`, `sessions.watch`, `sessions.enter`, `sessions.ackProbe`, `sessions.claimAfterProbe`, `sessions.requestTakeover`, `sessions.releaseHandoff`, `sessions.completeTakeover`, `sessions.release`, `pairs.createInvite`, `pairs.join`, `pairs.view`, `attempts.submit`, `attempts.mine`, `notes.upsertBatch`, `notes.changes`, `notes.getBodies`, `notes.partnerLatest`, `notes.partnerList`, `notes.partnerRead`; `attempts.recompute` (with its scheduled `recomputeStep`) is internal and replays a player's log in bounded batches.
`pairs.view` takes no time cutoff, reads only the partner's standing and recent feed, and does not re-run on the caller's own devices or on attempts that change nothing visible.
Functions learn who is calling only from the WorkOS token: `requirePlayer` in `convex/model.ts` looks the caller up by `tokenIdentifier` (`getPlayer` when signed out is allowed).
`playerState.games` rows written before 0.2.1 have no `placementOffer`; `attempts.submit` rebuilds the games of such a player from their log once, as it does for a player from before games.
`convex/auth.config.ts` accepts tokens whose issuer is `WORKOS_API_URL/user_management/WORKOS_CLIENT_ID`, both deployment env values declared in `convex/convex.config.ts`.
Grades come from the player's machine and are not re-graded on the server, which is accepted for two friends; the server checks shape, ownership and idempotency.

The deployment URL is `VITE_CONVEX_URL`, read when main is built (from `.env.local` in development).
A release build must be built with `VITE_CONVEX_URL` set to the production deployment's URL.
`PREPAIR_CONVEX_URL` overrides it when the app starts; the pair test uses it.
With neither, the app stays solo.
The WorkOS client is `VITE_WORKOS_CLIENT_ID`, also read when main is built; a release build needs the production client's id.
`PREPAIR_WORKOS_API` and `PREPAIR_WORKOS_CLIENT_ID` override WorkOS's address and the client when the app starts, and `PREPAIR_SIGN_IN_TIMEOUT_MS` shortens the sign-in timeout; the pair test uses them.
A deployment needs its env set before a push: `WORKOS_CLIENT_ID`, and `WORKOS_API_URL` set to `https://api.workos.com`.

## Release

On macOS prepair ships for Apple Silicon only; Intel Macs are not supported.
On Windows it ships as an unsigned x64 NSIS installer, `prepair-setup.exe`, that installs for the current user without an administrator prompt.
`electron-builder.yml` configures both.
`bun run package` writes `release/prepair.dmg`, `release/prepair-<version>-mac.zip` and `release/latest.json`, which `scripts/release/manifest.ts` writes with the zip's size and SHA-512.
`bun run package:win`, on Windows, writes `release/prepair-setup.exe` and electron-updater's `release/latest.yml`.

To cut the first release of a line (0.3.0), on a clean `main`, first add the line's entry to `src/shared/whats-new.ts`; the workflow refuses a tag whose line has none (`scripts/release/notes.ts`).
A patch release needs no entry.
Then:

```sh
bun pm version patch      # or minor; commits the version and tags it v<version>
git push --follow-tags
```

The tag starts `.github/workflows/release.yml`: a macOS job (lint, typecheck, package, the packaged-app check) and a Windows job (package, the packaged-app check) run side by side, and only when both pass does a third job publish every file with one `gh release create` on the public releases-only repo `<owner>/prepair-releases`.
Each platform is built on its own runner; electron-builder's NSIS target is most reliable on Windows itself.
It needs the `RELEASES_TOKEN` secret (a fine-grained token with Contents read and write on that repo) and the `VITE_CONVEX_URL` repository variable set to the production Convex deployment.
Sign-in also needs a `VITE_WORKOS_CLIENT_ID` repository variable (the client of the WorkOS environment the production Convex deployment trusts), passed to both build jobs the way `VITE_CONVEX_URL` is.
`https://github.com/<owner>/prepair-releases/releases/latest/download/prepair.dmg` and `.../prepair-setup.exe` always serve the newest builds.
The same job then lists the version's changes as a release of this repository, with a link to the installers.
`scripts/release/changes.ts` writes the list from the commit titles since the version before: `feat` under New, `fix` under Fixed, `perf` under Faster, every other type under Internal.

### Signing and first launch

Neither build is signed with a developer certificate.
On macOS the app is ad-hoc signed: there is no Apple Developer ID, so no hardened runtime and no notarization.
A browser marks the downloaded DMG as quarantined, and the app copied out of it inherits the flag, so macOS refuses the first launch ("could not verify").
The player allows it once:

1. Open `prepair.dmg` and drag prepair into Applications.
2. Open prepair. macOS says it could not verify the app; click Done, not Move to Trash.
3. In System Settings, Privacy & Security, click Open Anyway next to prepair, confirm with a password or Touch ID, then Open.

Or, instead of steps 2 and 3, in Terminal: `xattr -dr com.apple.quarantine /Applications/prepair.app`.
Updates downloaded by the app carry no quarantine flag, so they never ask again.
On Windows, SmartScreen stops the unsigned installer with "Windows protected your PC": click More info, then Run anyway.
A browser may first call the file uncommon; choose Keep.
Windows 11 with Smart App Control turned on blocks unsigned apps outright, with no Run anyway; only signing fixes that.
On Windows prepair uses only the native installer's `claude.exe` (on PATH or in `%USERPROFILE%\.local\bin`); an npm install's `claude.cmd` is not found.
Shortcuts use Ctrl where macOS uses Cmd.
With a Developer ID certificate one day: set `mac.identity` to it, turn `hardenedRuntime` and `notarize` on in `electron-builder.yml`, and give the workflow `CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_API_KEY`, `APPLE_API_KEY_ID` and `APPLE_API_ISSUER`.

### Updates

Both platforms behave the same: a check ten seconds after launch and every four hours, a background download, a native Restart or Later dialog (Later installs on quit), Check for Updates… in the menu, silent failures logged to `update.log` in the user data folder, and nothing in development or when `PREPAIR_NO_UPDATES` is set.
On Windows `src/main/updates.ts` uses `electron-updater`, which reads `latest.yml` from the newest release; it checks an update's signature only when a publisher name is configured, so the unsigned installer updates.
On macOS it cannot.
Squirrel.Mac, which `electron-updater` installs through, refuses updates to an ad-hoc signed app: the new bundle must satisfy the running app's designated requirement, which for an ad-hoc signature is its exact code hash.
So on macOS `src/main/updates.ts` does it itself.
It reads `latest.json` from the newest release, and when it names a later version it downloads the zip, checks its size and SHA-512, unpacks it with `ditto` into `updates/` in the user data folder, and checks the bundle's identifier, version and signature.
Once the app quits, `src/main/update-install.sh` moves the new bundle next to the old one, moves the old one aside, renames the new one into place (putting the old one back if that fails), and relaunches the app after Restart.
If the app cannot replace its bundle (run from the DMG, translocated, or a folder it cannot write), the dialog offers the download page instead and asks the player to move prepair to Applications.
A failure leaves the installed app as it was.
The one unguarded moment is between the installer's two renames, a few microseconds: if the installer is killed exactly then, prepair is missing from Applications and `.prepair-old.app` next to it is the old app.
Tests build with `MAIN_VITE_UPDATE_FEED` to point the app at a local server.

A downloaded update also shows as an icon at the end of the Settings row at the foot of the sidebar (`getUpdateStatus`, `updateStatusChanged`): a click restarts into it, or opens the download page when the app cannot replace itself, and its tooltip says which.
Its click is the dialog's own action (`installUpdate`), so it stays after Later until the app restarts; it is locked with the rest of the sidebar, and main refuses it, while a recall match or a ranked game runs.
A staged update removed before the click is dropped and downloaded again by a later check.
Nothing shows while there is no update, while checking or downloading, or in a build that does not update.

`bun run test:packaged` opens `release/mac-arm64/prepair.app` through Launch Services, as Finder does, with launchd's environment and no shell PATH; it checks the window, a code drill marked by Pyodide, Claude Code detection, the notes folder and the Pyodide cache, and writes screenshots and `result.json` to `artifacts/packaged/<timestamp>/`.
In macOS CI, where Claude Code is installed but not signed in, `PREPAIR_CHECK_CLAUDE=installed` accepts a signed-out Claude Code.
`bun run test:packaged:win` runs the same check on `release/win-unpacked/prepair.exe`; in Windows CI Claude Code is not installed and `PREPAIR_CHECK_CLAUDE=missing` expects detection to say so cleanly.
The Windows build, check and updater are written but have not yet run on a Windows machine.
`bun run test:update` installs 1.0.0 in a temporary Applications folder, serves 1.0.1 locally, and checks each failure mode (same or older version, bad checksum, cut-off download, unwritable folder, read-only DMG, app killed after staging, staged update removed before the update row's click, failed swap, installer killed mid-install) leaves 1.0.0 working before the update itself, made from the update row after Later, with each `update.log`, screenshots and `result.json` in `artifacts/update/<timestamp>/`.

### What's new

`src/shared/whats-new.ts` holds one entry per release line (0.2, 0.3): steps of a short title, one or two sentences and at most one action (start placement, open Settings on a section, or open Today or the Ladder).
On the first launch in a new release line the renderer (`src/renderer/src/whats-new.ts`, `components/WhatsNew.tsx`) shows every line's steps after the line of the version last seen on this computer (`prepair.whatsNew.v1` in localStorage), oldest first, with Back and Next; Done, Esc, the close button or the backdrop close it and mark this version seen.
A patch update (0.2.1 to 0.2.2) shows nothing; a change in one that players should hear about is added to its line's entry, which Settings shows.
A profile with setup not done is a fresh install and is marked as having seen its first version, so it sees none; one with setup done and no record came from 0.2.0 or earlier and sees every line's notes.
It waits while setup, a recall match, a ranked game or its result, due work or the session cover is up, and until ranked status and the session are known.
A placement action shows only while a track offers placement.
Settings opens every line's notes again, on the newest line's first step.

### Landing page

`site/` is the download page: static files in `site/public/` (no build step) and `site/Caddyfile`, which Railway's builder (Railpack) uses in place of its own Caddy template.
It is Railpack's template with two redirects added, `/download/mac` to the newest `prepair.dmg` and `/download/windows` to the newest `prepair-setup.exe`, so the page names no GitHub account.
The page loads nothing from other hosts: its fonts come from the app's `@fontsource` packages, and the content security policy allows only the site itself.
`/health` answers 200 for Railway's health check.

To run it locally as Railway does, from `site/` with [Caddy](https://caddyserver.com) 2 installed:

```sh
portless prepair.web caddy run --config Caddyfile --adapter caddyfile
```

To deploy on Railway, once:

1. New project, Deploy from GitHub repo, and pick this repo (Railway asks to install its GitHub app on it).
2. In the service's Settings, set Root Directory to `/site`, the builder to Railpack, the health check path to `/health` and the watch path to `/site/**`, so only changes under `site/` redeploy it.
   `site/railway.json` holds the same settings; to use it instead, set the config file path to `/site/railway.json`, as Railway's config file does not follow the root directory.
3. Settings, Networking: Generate Domain, or add a custom domain and the DNS record Railway shows.
4. Open `/download/mac` and `/download/windows` on the new domain; each should start a download once the releases repo has a release.

## Contributing

Pull requests are welcome: fork the repository, branch from `main` and open a pull request against it.
Give commits and the pull request a conventional-commit title, such as `fix(drills): a string inside brackets needs its quotes`; the Releases page lists each version's changes from those titles.
`.github/workflows/ci.yml` runs `bun run lint`, `bun run typecheck`, `bun run content:check` (it needs `python3` 3.14) and `bun run test:e2e:drills` on every pull request, so run them first.
`bun run dev` needs no account: with no `VITE_CONVEX_URL` in `.env.local` the app stays solo.
The pair, account and games tests bring their own local Convex backend and WorkOS emulator.

## Licence

MIT, see `LICENSE`.

## Layout
- `src/main`: Electron main process. `notes.ts` owns the notes folder; `notes-sync.ts` syncs notes and reads partner notes; `ladder.ts` the ladder log; `games.ts` ranked games and due work; `auth.ts` the WorkOS sign-in and session; `sync.ts` the signed-in account, upload and pair; `ai.ts` Claude Code and its profile folder (`claude-folder.ts`); `leetcode.ts` the LeetCode check; `updates.ts` and `update-install.sh` the updater.
- `src/preload`: exposes the typed `window.prepair` bridge.
- `src/shared/ipc.ts`: the IPC contract shared by main, preload and renderer.
- `src/renderer`: React UI. Screens read view models (`src/shared/view-models.ts`) from `src/renderer/src/data`, which combines the page content main serves, the attempt log, the ladder snapshot, and the lessons marked read, which this computer keeps.
  Content files never reach the renderer: main loads each content file lazily on demand, validates it with the schema on first use, projects the subconcept's page (`src/main/page.ts`), and serves drills, exercises and questions through the drill engine.
- `src/ai-host`: runs recall matches (examiner and judge) and the study assistant through the local Claude Code via the Agent SDK. No Electron imports.
- `src/drill-host`: the drill engine (see above). No Electron imports.
- `src/content`: curriculum schemas and content files.
- `e2e`: end-to-end tests.
- `site/`: the landing page, served by Caddy on Railway.
- `src/shared/ladder.ts`: the RR and rank rules, shared by the app and the server.
- `convex/`: Convex schema and functions for players, pairs and the attempt log, and the WorkOS auth config.
