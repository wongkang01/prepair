# prepair plan

Status: plan agreed on 2026-12-12 except for the items under Open questions.
Nothing here is built yet.
Items marked "Assumed" are defaults I picked that have not been confirmed.

Audience: two friends for now.
If it works well, more players are added and the project is open sourced.

## What it is

A ranked ladder for software engineering interview prep, played by a pair.
Your rank in each track states how prepared you are, and the two players see each other's rank and progress at all times.
Rank is earned by demonstrated understanding, not by volume of problems solved.

## Learning method

The method comes from the three references.

From the Amigoscode video ("I was bad at DSA. Then I did this."):

- Interviews test whether you notice which tool a problem asks for, not whether you can write the tool.
- Learn structures as questions ("have I seen this before?" means a set) and patterns as triggers ("sorted" means binary search or two pointers, "contiguous" means sliding window, "top anything" means a heap).
- Problems picked from a list sorted by pattern arrive pre-labelled, so practice must also include unlabelled problems.
- 30 minutes on a problem with no hints, then read the solution.
- The next day, reimplement it from memory before opening anything new.
- State the trigger out loud before writing code.
- Volume comes after recognition, not before.

From the ChampionTech reel:

- Do not work a problem list pattern by pattern.
- Split each pattern into what the reel calls clusters and this plan calls subconcepts (Arrays splits into Hash Tracking and others; Hash Tracking holds Contains Duplicate and Intersection of Two Arrays).
- The reel's rule is 5 to 10 easies then 3 to 5 mediums per cluster.
  prepair does not copy it; see "Practice budget" below.

From the Jane Street socratic-tutor skill:

- One question at a time, and the tutor never gives the answer.
- A wrong answer gets a narrower question that exposes the contradiction.
- Subskills are tracked at levels 0 to 5, raised only after two independent checks, one of them unprompted recall.
- Spaced review happens without warning and a failed review lowers the level.
- A final mixed assessment gates completion.
- The skill's "just tell me" override is removed in ranked play.

## Structure

Track, then tier, then pattern, then subconcept, then activities.

Tracks:

- DSA, from Bronze.
- System design, from Gold.
- AI-assisted assessments, after v1.
  This track covers code tracing, code understanding, debugging, and reading test outcomes in an IDE-like environment.
- Live interviews, after v1.

Tiers and what each certifies:

| Tier | DSA | System design |
| --- | --- | --- |
| Bronze | Python syntax, lists vs tuples, simple code tracing. Would not pass an intern screen. | none |
| Silver | Harder university questions, OOP, tracing across several classes. | none |
| Gold | Beginner algorithms, linked lists, tracing across files, the easiest LeetCode problems (Two Sum). | REST APIs, threads vs processes. |
| Platinum | Recursion, trees, harder LeetCode easies. | Concurrency vs parallelism, when to multithread, load balancing. |
| Diamond | Simple LeetCode mediums. | Core building blocks combined into small designs. |
| Master | Most LeetCode mediums. Should pass most interviews. | Full standard design questions. |
| Challenger 1 to 3 | LeetCode hards and any easy or medium at speed. | Senior-level design. |

v1 covers the full Bronze to Master path in both tracks.
Challenger content comes after v1.

Code tracing is in v1 as part of the DSA track, not a separate track.
It is a drill type at every tier (one function, then several classes, then several files, then recursion and tree traversals) and appears in placement and promotion games.
Tracing attempts are tagged so they can later move into the AI-assisted assessment track.

## Practice budget

The goal is pattern recognition and understanding each problem's components, not problem volume.
Content is chosen on the 80-20 principle: the fewest problems that teach the most triggers and components.

- Fewer than 100 LeetCode problems in total from Bronze to Diamond.
  Master adds about 30 more.
- No LeetCode before Gold.
  Bronze and Silver are practised entirely in the app.
- Most subconcepts have 1 to 3 LeetCode problems, and some have none.
- A problem earns its place only by teaching a trigger or component the player has not met yet.
- Repetition comes from in-app subproblem drills and unlabelled spaced review, not from more LeetCode problems.
- When two problems teach the same thing, the one in NeetCode 150 is preferred.
- Bit manipulation is left out.
- Coding items in placement, promotion and rank defence games are problems written for prepair and run in the app.
  A tier's game draws from the subconcepts of that tier across all three of its subtiers.

A subconcept's mediums unlock right after its easies, including in Gold and Platinum.
A subconcept is mastered when every one of its subskills is at level 4 ("can do independently").
Where LeetCode has too few free problems for a subconcept, in-app exercises in the Python runner make up the set.

## The subconcept loop

A subconcept is the unit of play.
Each step unlocks the next.

1. Primer.
   Short reading for the subconcept.
   For system design this is the matching free Hello Interview page, linked out.
   Where the only source is paywalled, the app carries its own short primer.
2. Subproblem drills, in the app.
   Code tracing, predict the output, implement one sub-step (build a frequency map, advance a window), and write the code a described need calls for.
   Code drills run in an in-app Python runner against hidden tests, from Bronze.
   Assumed: the runner is Pyodide in a worker, so it is sandboxed and identical for both players.
3. Notes.
   The player writes the subconcept's notes in their own words.
   Notes are visible to the partner.
4. Recall match.
   The local AI examines the player closed-book.
   The AI has read the notes and the subconcept rubric, and the player cannot see either.
   The match fills the content pane.
   While it runs, navigation and the assistant sidebar are locked, so the primer, notes and AI help are out of reach.
5. LeetCode set.
   Links unlock only now.
   Before each link opens, the player writes the trigger they expect.
   A 30 minute timer runs.
   After an accepted submission the AI asks the player to defend the solution (why this structure, complexity, one edge case).
   In system design this step is a set of active-recall multiple-choice and structured-response questions graded by the AI.
   There is no diagram canvas.
6. Next-day reimplementation.
   The player rewrites yesterday's solution from memory in the app editor.
7. Spaced, unlabelled review.
   Problems from earlier subconcepts reappear without their pattern name, on a schedule.

## Rank and RR

- Each track has its own rank: tier, subtier, and RR from 0 to 100.
- Every tier has subtiers 1 to 3, where 1 is the lowest and 3 the highest.
- Reaching 100 RR in subtier 1 or 2 moves the player up a subtier with no game.
  Promotion games happen only at tier boundaries.
- RR is awarded per match and scaled by performance.
  Recall matches, reimplementations, LeetCode defences, and subconcept mastery pay the most.
  Drills pay little.
- Repeating something already mastered pays nothing, so rank cannot be ground out.
- RR is lost on failed spaced reviews.
  This keeps rank a statement about current preparedness rather than past effort.
- Zero-RR rule: losing RR while at 0 RR demotes the player one subtier.
  It never drops the player below subtier 1 of their tier.
- Weekly drop: each track has a weekly clock that starts at the player's last ranked work there.
  Ranked work is any attempt that earns RR in the track, or any ranked game (placement, promotion, defence) whatever its result.
  A week with no ranked work drops the player one subtier, crossing into the tier below from subtier 1, never below the lowest rank of the track.
  The clock then restarts from the drop, so three weeks away is three subtiers.
  The drop is worked out from timestamps, so every computer and the server apply it the same way, and no attempt is written when it happens.
  Earning RR is never paused.
- Rank defence: the way to hold a rank through a quiet week.
  It is a shorter version of the promotion game for the tier the player holds, and opens in the last 2 days before a weekly drop.
  The pass mark matches the promotion game.
  A pass counts as the week's ranked work and restarts the clock with no rank change; a fail drops one subtier at once and restarts the clock.
  A defence still running when the week ends holds the clock until it is finished.
  Missed reviews cost no RR on their own, since the weekly drop already covers inactivity.
- Promotion game: at 100 RR in subtier 3 of a tier.
  It is timed, unlabelled, and cumulative across that tier and every tier below it.
  It mixes tracing, scenarios, a coding problem, and an oral defence.
  A pass moves the player to subtier 1 of the next tier.
  The pass mark is above 80 percent.
  A score from 40 to 80 percent costs RR and starts a cooldown.
  A score below 40 percent demotes the player one subtier.
- Placement matches per track place a player instead of starting them at a fixed rank.
  They are offered until the player finishes or declines them, also to players who played before placement existed; the result replaces the rank held, and declining keeps it for good.
  While placement is on offer in a track, its promotion game and rank defence wait.
- Overall rank is capped at one tier above the weakest active track, so a Platinum DSA and Gold system design player is Gold or Platinum overall, never higher.
  System design counts only once DSA reaches Gold.

All RR is derived from an append-only log of attempts.
The RR rules can then be retuned without losing history.

## Multiplayer

- Two players form a pair by invite.
- A leaderboard shows both ranks per track and overall, and is always visible.
- An activity feed shows what the partner did (subconcept mastered, promotion passed or failed, review streak).
- v1 is an asynchronous ladder only.
  Head-to-head matches come later and are scored on speed and accuracy of answers.
- The data model uses a group of N players from the start, with the UI limited to two.

## AI integration

The AI runs on the player's machine through their own Claude Code install and subscription.

- The app detects the `claude` binary, checks its version and login state, and shows setup steps if either is missing.
- The app drives it through the Claude Agent SDK for TypeScript, which is the same approach T3 Code uses.
- Each session gets a custom system prompt (the examiner), with built-in tools disabled and the player's own settings, skills, and CLAUDE.md not loaded.
  The local CLI supports this: `--system-prompt`, `--tools ""`, `--setting-sources`, `--strict-mcp-config`, `--plugin-dir`, `--json-schema`, and stream-json input and output.
- The app exposes its own tools to the session through an in-process MCP server: fetch the subconcept rubric, fetch the player's notes, record the assessment.
- Two roles keep grading honest.
  The examiner holds the conversation.
  A separate stateless judge call grades the finished transcript against the rubric and returns structured JSON.
  A transcript where the examiner leaked an answer, or where the player talked it out of its role, scores zero.
- Claude Code is the only supported harness, and both players are on macOS.

Risk: Anthropic's rules on third-party apps using subscription logins have changed over time.
Driving the player's own install on their own machine is the least exposed form of this, but I have not checked the current terms.
Check them before open sourcing.

### Assistant sidebar

The right sidebar is an on-demand AI assistant, like Copilot chat in VS Code.
It answers questions the content page does not cover, and it can be collapsed.
What it may say depends on the phase of the step the player is on, and the app sets that phase, not the model.

- Learn (primer, notes): it may explain and give answers.
  It does not write the player's notes for them.
- Practice (subproblem drills, LeetCode set): hints and questions only, never the answer or solution code.
- Testing (recall match, reimplementation, spaced review, placement, promotion and rank defence games): locked.

Assumed: the mapping of steps to phases above, beyond the recall match that was stated outright.

## Platform: Electron

A web app cannot start a local CLI, so some local process is required.
Laravel is a PHP server framework and does not apply here.
The Rust and Go counterparts to Electron are Tauri and Wails.

Recommendation: Electron.

- The Agent SDK is TypeScript on Node, so Electron's main process hosts it directly.
- Tauri or Wails would need either a bundled Node sidecar or a hand-written stream-json client in Rust or Go, and would lose the SDK's in-process tools and typed messages.
- One language covers the UI, the AI host, and the sync backend, so RR rules and content schemas are shared types.
- Electron's costs are bundle size and memory, and neither matters for a study app.

The AI host is written as a standalone local Node module behind a typed interface.
That keeps a "hosted web UI plus `npx prepair` companion" option open without a rewrite.

## Sync backend

Convex.

- Reactive queries give a live leaderboard and feed with no websocket code.
- Schema and functions are TypeScript end to end.
- RR is computed on the server from submitted attempts, so both clients always agree.

Synced: accounts, pairs, attempts, mastery, rank, notes, and content version.
Local only: AI sessions and transcripts, unless a transcript is needed for a dispute.

Trust: grades come from the local AI, so a modified client could forge them.
This is accepted for two friends.
A public release would need server-side re-grading.

## Content

- Curriculum (tracks, patterns, subconcepts, drills, rubrics, LeetCode and Hello Interview links) lives in the repo as typed, versioned files and is seeded to the backend.
- Both players get identical content.
- Subconcepts, concepts, drills, and rubrics are AI-drafted, then frozen in the repo.
  Only the recall conversation is generated live.
- The drafting source for concepts is the author's notes vault, mainly `cs/concepts` (222 notes with tags and a `cluster` field) and `cs/courses`.
  It already covers Python and OOP, algorithms, operating systems, networking, and databases, which maps onto Bronze to Platinum and the early system design tiers.
- The vault is one input, not a constraint.
  The curriculum does not have to match it.
- DSA also draws on Hello Interview's pattern course (starting at https://www.hellointerview.com/learn/code/two-pointers/overview) for pattern breakdowns.
  Subconcepts get step-through visualisations of the algorithm's state in the same spirit.
- System design follows the structure of Hello Interview's System Design in a Hurry (https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction).
- The full curriculum is planned in `CURRICULUM.md`.
- Drafted content is rewritten into drills and rubrics, not copied.
  The vault derives from course material, so copied text would be a problem once the repo is public.
  Primers are kept short so players still write their own notes.
- Python only for now.
- LeetCode problems and Hello Interview material are linked, never copied.
- Neither player has Hello Interview Premium or LeetCode Premium, so only free pages and free problems are used.
- LeetCode completion is checked against the player's public recent accepted submissions (an unofficial endpoint), with the AI defence as the real proof.

## Milestones

0. Spike. Done on 2026-12-12.
   Electron shell that detects `claude`, runs one recall match with tools disabled, and gets a structured grade from the judge.
1. Single-player slice.
   DSA only, the three Gold arrays subconcepts (DSA-G2.1 to G2.3), drills in the Python runner, notes, recall match, RR, rank display.
   The UI follows the mock direction you pick from `design/mocks/`.
   The content schema grows to hold triggers, drills, visualisation steps, primers and problems.
2. Sync and pair.
   Accounts, invite, leaderboard, activity feed.
3. LeetCode step.
   Trigger statement, timer, verification, defence, next-day reimplementation, spaced review.
4. Placement, promotion and rank defence games.
5. System design track from Gold, with multiple-choice and structured-response questions.
6. Content.
   Every subconcept from Bronze to Master in both tracks is authored to the level of the two worked examples in `CURRICULUM.md`.
   v1 ships when this is complete.
7. Later: Challenger content, AI-assisted assessment track, live mock interviews, more than two players, head-to-head matches, open sourcing.

There is no deadline.

## Open questions

None at the moment.
Failing a rank defence drops one subtier (decided on 2026-12-15 with the weekly drop).
