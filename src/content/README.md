# Authoring subconcept content

This guide is all you need to write one subconcept of prepair, a ranked interview-prep app.
Each subconcept is one TypeScript file that holds plain data, checked by a schema and by a checker that runs every piece of Python in it.
`CURRICULUM.md` at the repository root is the source of truth for what goes in the file.
The two worked examples are the template, and every subconcept ships at their level:

- DSA: `src/content/subconcepts/dsa/gold/hash-tracking.ts`, written from "Worked example 1: DSA-G2.1 Hash Tracking" in `CURRICULUM.md`.
- System design: `src/content/subconcepts/system-design/gold/rest-resource-design.ts`, written from "Worked example 2: SD-G2.1 REST Resource Design".

Where a content file and the worked example in `CURRICULUM.md` differ, follow the content file: it was revised to meet the quality rules below.

The pilot files show the rarer features in use:

- `dsa/bronze/values-types-and-operators.ts`: a `frames` view over a script run with `setup`, `result` on branch steps, `forbidden`, a two-line follow-up, Bronze distractors worded "Not this: needs X".
- `dsa/bronze/loops-and-accumulators.ts`: a value after each loop turn, `forbidden`, one-sentence glosses of syntax taught later.
- `dsa/master/subsets-and-combinations.ts`: recursion trees bound with `shape: "calls"`, grid `marks`, `runs` checks that make the player derive a bound.
- `dsa/master/adjacency-list-traversal.ts`: an undirected graph, selected steps, a list against a matrix counted with `runs`.
- `dsa/master/topological-sort.ts`: bound graph `marks`.
- `system-design/platinum/timeouts-retries-and-circuit-breakers.ts`: lanes on a time axis, `calc` on every computed number.
- `system-design/platinum/load-balancing.ts`: premises stated in each prompt, two views per step.

## Quality rules

A reviewer reads every file against these rules, and the first pilot files broke each of them.
The checker enforces the ones marked (checked); the rest are on you.

1. **LeetCode stays unsolved.**
   No drill, exercise, visualisation or trigger statement implements the full solution of a problem in your outline's table, reuses its function signature or input format, or restates it.
   Drills train the core loop on a different contract and story, and the last problem still needs transfer.
   Wrong: a drill `course_order(n, pairs)` that returns `[]` on a cycle for Course Schedule II.
   Right: `waves(depends)` that groups named parts into sorted build waves and raises `ValueError` on a cycle.
   When your outline itself asks for a drill or exercise that is the core of a problem in its table, the outline wins: keep the core, and change the story, the names, the input and the output as far as the outline allows.
   These are the accepted exceptions:
   - DSA-G1.2, LeetCode 704 and 35: the exact-match and first-at-least loops over a sorted list, returning a bool, a value or None, a pair or a count.
   - DSA-G5.1, LeetCode 20: bracket matching with two bracket pairs in the outline's predicts, returning an index or a count.
   - DSA-P1.2, LeetCode 912: `merge_sort`.
   - DSA-P2.5, LeetCode 98: the range check down a binary search tree.
   - DSA-P2.6, LeetCode 102: `levels`.
   - DSA-D5.1, LeetCode 33: the search on a rotated sorted list.
   - DSA-D9.1, LeetCode 560: the prefix-sum count loop.
   - DSA-M3.4, LeetCode 518: the coin-change count table.
   - DSA-M5.1, LeetCode 208: the trie.
   - DSA-M8.1, LeetCode 146: the LRU cache.
   A trigger statement tagged with another subconcept may state that subconcept's trigger as a requirement, but never its method.
2. **Openings test a variant.**
   Every rubric opening, and every multiple-choice question that asks for a computed value, uses operands, graphs and numbers that appear nowhere in the primer, drills or visualisations.
   Search your file for each opening's literals before you finish.
   Wrong: the opening asks `-17 // 5` and a predict drill prints it.
   Right: the opening asks `-23 // 4`, which nothing else in the file uses.
3. **Short primers (checked).**
   At most 220 words of prose in at most five text paragraphs; code blocks do not count.
   State each rule once, with an example no drill uses, never answer a drill checkpoint, and leave some of the "why" for the player's notes.
   Wrong: "`range(5, 1)` is empty" when a drill asks for `range(5, 1)`.
   Right: "When the start is already past the stop, the range is empty."
4. **Outline text verbatim (checked).**
   Subskill statements word for word, including any text after a colon, and triggers as the outline's exact phrases, in order, without quotes.
   Wrong: `'"Should we retry?"'`.
   Right: `"retry"`.
5. **Claims hold for the common variants.**
   A claim that "X fails" or "X costs Y" must hold for the usual textbook and LeetCode versions, or name the version.
   Run the other version before you write the claim.
   Wrong: "Dijkstra gets c wrong with a negative edge."
   Right: "The settled-set version gets c wrong; the lazy version gets it right but may pop a node many times."
6. **Premises live in the prompt.**
   Every system design answer follows only from what the prompt states, and agrees with your own trace drills.
   Wrong: "a third of users are logged out" with sessions in memory and nothing about stickiness.
   Right: the prompt says "sticky sessions pin each user to one instance".
7. **Trigger statements describe symptoms.**
   Write the requirement or symptom as a user or interviewer would say it, never the cause or the fix, and tag another subconcept only with a statement built on a trigger its outline lists.
   Wrong: "Every client retried at exactly the same moment."
   Right: "The service recovered, then fell over again 200 ms later, twice."
8. **Only what came before.**
   Programs, starters and exercises use only syntax and ideas from subconcepts at or before yours in the map, unless the prompt glosses them in one sentence.
   In Bronze and Silver, word a distractor from a later subconcept as "Not this: needs X (code)", or lead with the drill's own answer when the later subconcept refines it.
   Wrong: a Bronze 1 trace that indexes `nums[i]` with no word of explanation.
   Right: the prompt adds "`nums[i]` is the item at position `i`, counting from 0."
9. **Two questions per subskill (checked), on the named wrong ideas.**
   System design files need at least two multiple-choice questions per subskill.
   Build distractors on the outline's "Multiple-choice recall" ideas wherever they fit, so each named idea appears at least twice, and never repeat a drill row's numbers.
   Wrong: a question about `GET /books/7` when a trace row uses book 7.
   Right: the question uses book 12.
10. **A calc on every computed number (checked for exact cells).**
    Times, counts and percentages in an `exact` or `judged` cell carry a `calc`, even a plain division.
    Wrong: `when: "0.5"` with no calc.
    Right: `calc: { when: "10 / 20" }`.
11. **A step changes one thing.**
    One hop, one lane entry, one key or one node per step, and a preset that replays a trace drill uses different inputs from it.
    Wrong: "Users 104, 105 and 106 land on C, A and B."
    Right: three steps, one user each.
12. **Wrong solutions fail deterministically (checked for set order).**
    Never because of set or dict order, timing or the Python version.
    Run each one and know which test it fails and why.
    The checker runs every program, test and preset under two seeds of string hashing and fails anything whose result changes between them.
    Wrong: `list(set(b) & set(a))` failing only because CPython iterates `{4, 9}` as `[9, 4]`.
    Right: returning the set itself, which never equals a sorted list.
13. **Every subskill has its own drill.**
    At least one drill makes each subskill the main point, not one judged checkpoint.
    A complexity subskill needs a drill that makes the player derive the bound, for example with `runs` checks.
14. **Depth.**
    Match the worked examples in the number and variety of drills, and make each drill ask the player to reason about something the others do not.

## Ground rules

- Write every word for prepair, in your own words.
  Never copy a problem statement, article text or diagram from LeetCode, Hello Interview or any other source.
- Link to external pages, never copy them, and use only the links your outline gives.
  The checker rejects any other link.
- The curriculum decides names, ids, tiers, subtiers, triggers, subskills, view types, primer links and LeetCode problems.
  Do not add or drop LeetCode problems.
- Python only.
  Every fact about what code does must come from running it: outputs, values at a checkpoint, hidden tests, reference solutions, and any claim about code in an explanation.
  The checker runs what it can; run the rest yourself with `python3`, in a scratch file you do not keep.
- Plain, direct, short sentences, British spelling as in the curriculum, and no filler.
- No em dashes anywhere; the checker rejects them.
- Primers stay short on purpose, so the player still has to write their own notes.

## Batch protocol

Authors write in parallel in one working tree, so every batch follows these rules.

- Own only your files: the content files your brief names.
  Do not edit `schema.ts`, `map.ts`, this guide, the checker under `scripts/content/`, app code, or another author's file.
- Check and format only your files: `bun run content:check <your files>` and `npx biome check --write <your files>`.
  `bun run typecheck` is safe to run, because it writes nothing.
- Do not run `bun run build`, `bun run test:e2e`, `bun run format` or `bun run lint --write` while others are writing.
  They touch the whole tree or the shared `out/` folder.
- Do not commit, stash, reset or check out anything.
- If the schema cannot express something your outline needs, do not work around it in a way that hides the problem.
  Use the closest honest form, and report what you needed, what the schema allowed and what you did.

## File layout

One file per subconcept, at a path derived from `src/content/map.ts`:

```
src/content/subconcepts/<track>/<tier>/<slug>.ts
```

- `<track>` is `dsa` or `system-design`.
- `<tier>` is the tier in lower case: `bronze`, `silver`, `gold`, `platinum`, `diamond` or `master`.
- `<slug>` is the last part of the content id.
  `dsa.arrays.hash-tracking` lives at `src/content/subconcepts/dsa/gold/hash-tracking.ts`.

`bun run content:check` with no arguments fails for every v1 subconcept that has no file, and prints its exact path.
Nothing else needs editing when you add a file: the checker and the app find content files by globbing.

Each file has one default export, typed with `satisfies SubconceptInput`:

```ts
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.arrays.hash-tracking",
  // ...
} satisfies SubconceptInput;
```

TypeScript then checks the file as you write it, and the schema in `src/content/schema.ts` checks it again at runtime.
The comments on each schema field say what it holds.

Small typed helper functions above the export are welcome in either track when they keep long step lists readable, such as `library()` in the REST file or `chainSystem()` in the P2.3 file.
Keep them local to your file and free of logic that decides an answer.

## Commands

Run these from the repository root.
The checker needs `python3` 3.11 or later.

```
bun run content:check src/content/subconcepts/dsa/gold/your-file.ts
bun run content:steps src/content/subconcepts/dsa/gold/your-file.ts [A B ...]
npx biome check --write src/content/subconcepts/dsa/gold/your-file.ts
bun run typecheck
```

- `content:check` with file paths checks only those files.
  It prints one line per failure, as `file: field: message`, and exits non-zero if there is any.
  Fields name array items by their `id` where they have one, as in `drills[first-repeat].checkpoints[1]`.
- `content:steps` runs each DSA visualisation preset (or the ones you name) and prints a drafted step list from the real run.
  It has nothing to draft for system design, whose steps are written by hand.
- `biome check --write` formats your file; run it after pasting drafted steps.
- `content:check` with no arguments checks every file and fails for each v1 subconcept that still has none.
- `content:check` also accepts a path outside the repository, such as a scratch copy with its schema import made absolute.
  The copy stands in for the tree's file with the same id, so cross-file checks compare it with every other file; only the check of its path fails.

## Step by step

1. Find your subconcept in `CURRICULUM.md`.
   Its outline is headed like `#### DSA-G2.2 Frequency Counting`.
   Read the whole outline, then "Conventions", "Visualisations", "Code tracing by tier" (DSA) or "What plays the role of LeetCode" (system design).
2. Read the worked example of your track in `CURRICULUM.md` and its content file side by side.
   Your file has the same shape.
3. Create the file at its path and fill in the identity fields.
4. Write the primer, the rubric, the drills, the visualisation and the practice set, in that order.
5. Run `content:check` on your file after each part and fix every line it prints.
6. Read the "Done means" list below and go through it.

## Identity

| Field | Where it comes from |
| --- | --- |
| `id` | The outline's "Content ID". |
| `code` | The short id in the outline heading, such as `DSA-G2.2`. |
| `track`, `tier`, `pattern`, `name` | `src/content/map.ts`. The pattern is the pattern's name there, such as `Arrays`. |
| `subtier` | The outline's "Subtier" line: `Gold 1` is `subtier: 1`. |
| `summary` | One or two sentences you write: what the subconcept is for. |
| `buildsOn` | One to three content ids of earlier subconcepts whose ideas this one uses directly. Any pattern, same track. |
| `followedBy` | Content ids of the subconcepts whose `buildsOn` lists this one. Empty when none does. Checked. |
| `triggers` | The outline's trigger phrases, word for word and in order, without their quotes: `"seen before"`, not `'"Have I seen this before?"'`. A trigger written with words outside the quotes, such as `"sorted" together with "pair"`, is kept as written. Checked. |
| `defence` | Four questions asked after an accepted submission or a structured response, in the worked examples' voice. |

`buildsOn` and `followedBy` describe what the player needs, not where the map puts things.
Hash Tracking builds on Dictionaries and Sets (Bronze) and Big-O from Code Structure (Silver), not on its neighbour in the Arrays pattern.
Use any subconcept the outline names first; otherwise read the outlines of likely candidates and pick the ones whose subskills yours relies on.
The first subconcept of the track has no `buildsOn`.

The checker confirms `id`, `name`, `track`, `tier` and `pattern` against the map, and `code`, `name`, `tier`, `subtier`, `triggers` and the subskill statements against the outline.
It also checks that each `buildsOn` id is on the same track at your tier or below, and each `followedBy` id at your tier or above.
The two lists must agree across files: when A builds on B, B is followed by A, and the other way round.
When you add an id to `buildsOn`, add your id to that file's `followedBy`.

## Primer

- `primer.body` is a list of blocks: `{ kind: "text", text }` for one paragraph, and `{ kind: "code", language, code }` for a code block.
- In text, backticks mark inline code.
- At most 220 words of prose in at most five text paragraphs, as in the worked examples; code blocks do not count, and the checker counts the rest.
  Write the body even when the outline gives primer links: the body is the short in-app summary, and the links are the full reading.
- Give each rule one example that no drill, opening or visualisation uses, and leave at least one subskill's "why" for the player to work out.
- `primer.links` holds the outline's "Primer" links, with the link text as the outline gives it, such as `Depth-First Search Fundamentals`; a bracketed part after it, such as `(recursion and the call stack)`, goes in `note`. Checked.
  When the outline says "primer written in-app", `links` is empty.
- `primer.references` holds the outline's "Reference" links.
- `note` on a link says which part to read, such as `"the section on sets"`.
  Write a note only when the outline names the part or you have opened the page and seen the heading; otherwise leave it out.

## Rubric

`rubric.subskills` has one entry per subskill in the outline, in the same order, three to six of them.

| Field | Content |
| --- | --- |
| `id` | A short slug, such as `check-before-add`. Drills and questions refer to it. |
| `title` | A label for lists, one to four words, at most 32 characters. |
| `statement` | The outline's subskill, word for word, including any text after a colon. Checked. |
| `opening` | The examiner's opening question, in quotes, on a variant whose literals appear nowhere else in the file. |
| `level4` | What a level 4 answer sounds like when spoken, in quotes. One strong answer to `opening`, with the reason. The judge treats it as an example, not a checklist: a correct answer that gives everything the opening asks is level 4 without the cost, edge case or alternative named here. When the opening limits the answer ("in one sentence"), so does `level4`. |
| `belowLevel4` | The usual sign the player is below level 4. |
| `followUps` | Optional. `{ when, ask }`: a narrower question for a specific wrong answer. |

Big-O is taught in DSA-S4.1.
Before it, in Bronze and in Silver subconcepts that come earlier, a level 4 answer states cost in plain counts instead, such as "the body runs n times" or "n times m for the nested loop", and still gives an edge case and an alternative.

The examiner and the judge see the rubric; the player never does.

## Drills

Every drill has `id`, `type`, `title` (a short label for the drill list), `subskills` (rubric ids) and `prompt` (one paragraph per string, shown to the player).
Write at least one drill of each of the four types, from the outline's "Drills" line; the worked examples have seven to eleven, each asking the player to reason about something different.
Every subskill needs at least one drill.

### DSA trace

```ts
{
  id: "first-repeat",
  type: "trace",
  title: "first_repeat on [4, 7, 1, 7, 4]",
  subskills: ["check-before-add"],
  prompt: ["Trace the program by hand and answer each question."],
  tag: "trace:single-function",
  program: py`
    def first_repeat(nums):
        ...
    print(first_repeat([4, 7, 1, 7, 4]))
  `,
  checkpoints: [
    {
      question: "What is in `seen` when `i` is 2, before the check?",
      answer: "`{4, 7}`",
      check: { kind: "value", expr: "seen", expected: "{4, 7}", at: { line: 4, when: "i == 2" } },
    },
    { question: "What is printed?", answer: "`3`", check: { kind: "stdout", expected: "3\n" } },
  ],
}
```

- `tag` comes from "Code tracing by tier": `trace:single-function` (Bronze), `trace:multi-class` (Silver), `trace:multi-file` (Gold), `trace:recursion` (Platinum), `trace:stateful` (Diamond), `trace:algorithm` and `trace:codebase` (Master).
  Use the tag that describes the drill's shape; a tag from a tier above yours is rejected.
- Size: match the worked example, not the "Size" column of the tier table.
  A drill program is short enough to trace by hand in a few minutes; put the tier's new source of difficulty in it.
- `program` is one source string (run as `main.py`) or a list of two or more `{ path, code }` files, one of them `main.py`, for multi-file traces.
- Three to eight checkpoints.
  `answer` is what the player sees after answering; `check` says how the checker confirms it.
- At least one checkpoint must run; if the program raises, a `raises` checkpoint must say so.

| `check.kind` | Confirms |
| --- | --- |
| `stdout` | Everything the program prints, exactly, apart from a final newline. |
| `value` | `expr` equals `expected` (a Python expression) under `==`, with numbers of the same type: `3` does not match `3.0`, and `1` does not match `True`. With `at`, it is read at a point in the run; without `at`, in `main.py`'s globals after the run. The optional `accept` lists other answers marked right, as Python values; see below. |
| `runs` | How many times the run reaches `line` (of `file`, default `main.py`), counted just before the line runs, only where the optional `when` is true: `{ kind: "runs", line: 5, expected: 10 }`. A `when` that raises on every hit, such as one naming a variable that does not exist yet, fails the check instead of counting 0. A `for` header is reached once per turn and once more when the loop runs out, so count a line in the body instead. Use it for "how many times does the inner body run" and to make the player derive a bound. |
| `raises` | The run ends with `exception`, optionally on `line` of `file`. |
| `judged` | Nothing runs: for complexity, fixes and other answers with no runtime value. Run a changed program yourself to confirm the answer. |

`at` places a `value` check:

- `line` is a line of `file` (default `main.py`), counted from 1.
  `file`, here and in `runs` and `raises` checks, must be one of the program's files.
- `moment: "before"` (the default) reads the frame just before the line runs; `"after"` reads it once the line has run.
  A line that calls a function has run once the call has returned and the line has finished, so `x = f(y)` read `"after"` sees `x`.
- `when` is a Python condition in the frame, such as `"i == 2"`.
  A hit where it raises does not count; if it raises and the point is never hit, the check fails with the error.
  Write it so it can be read at every hit: `"heap is not down"` rather than `"heap is up"` when `up` is assigned later.
- When the point is hit more than once you must set `hit`: a 1-based number, `"last"`, `"all"` (the values of every hit, as a list) or `"deepest"` (the hit with the most active calls).
- Expressions may use `call_stack()`, the active function names outermost first, and `loop_index(line)`, described under visualisations.
- To count how often a line runs, use a `runs` check, not a `value` check with `hit: "all"`.

The value after each turn of a `for` loop is the value at its header, before the header runs, from the second hit on: `at: { line: 3, when: "loop_index(3) >= 1", hit: "all" }`, where line 3 is the header.
The first hit is before any turn, and the last is after the final turn.

Ask for what you check, and check what you ask.
A player answers the question in front of them, so the check must take every form that question allows.
"Which branch sets `label`?" is answered with a branch, not with the conditions that pick it; "Is `x` already in `seen`?" is answered yes or no; "Which names are local?" does not ask for an order.
When `expected` records something else, either change `expr` to give what the question asks, or list the other right answers in `accept`, as Python values: `accept: ["'elif'"]` beside `expected: "(False, True, 'second')"`.
The marker already takes the usual variations (`yes` for True, `x and rate`, `the elif`, a set without braces, `line 7`), so `accept` is for a different form of the answer, not a different spelling.
Nothing runs an `accept` entry, so each must follow from `expected` and the question; the checker only confirms it is a value that differs from `expected` and the entries before it.
Never accept the mistake the item teaches: no list where the item is about a list against a tuple, and no order-free answer where the order is the point.
If a question can be answered with a phrase, say which form it wants: a line number, a class name, "the value, then the index".
When a question asks for something no value can hold, such as "why", reword it to ask for the value the check reads, and keep the reason in `answer`.

Compare values, not text: `expected: "{4, 7, 1}"` passes when the set is `{1, 4, 7}`.
Numbers must match in type inside sets and dict keys too: `{1}` does not match `{True}` or `{1.0}`.
Output that prints a set of strings changes from run to run, and the checker rejects it; sort it first.

### DSA predict

```ts
{
  id: "set-of-lists",
  type: "predict",
  title: "A set of lists",
  subskills: ["membership-cost"],
  prompt: ["Give the output without running the code."],
  program: py`...`,
  expected: { kind: "raises", exception: "TypeError", stdout: "" },
  explanation: ["Nothing is printed, because the first `add` raises `TypeError`."],
  followUps: [
    {
      question: "Change one line so that the program prints `1`.",
      line: 3,
      replacement: "seen.add(tuple(pair))",
      expected: { kind: "prints", stdout: "1\n" },
    },
  ],
}
```

- `expected` is `{ kind: "prints", stdout }` or `{ kind: "raises", exception, stdout }`, where `stdout` is what printed before the exception.
- Give only the exception's type: message wording differs between Python versions.
- Name the output an edit must give, unless only one output fits the question.
  When the recorded change is two lines, say "one line with one or two lines".
- A follow-up replaces one line of `file` (default `main.py`), keeping its indentation, and the checker runs the changed program.
  The line must exist in that file.
  `replacement` may hold several lines joined by `\n`, such as `"a = b\nb = a + b"`; each gets the old line's indentation.

### DSA implement

```ts
{
  id: "missing",
  type: "implement",
  title: "missing(expected, got)",
  subskills: ["two-collections"],
  prompt: ["Write `missing(expected, got)`, which returns ..."],
  starter: py`
    def missing(expected, got):
        pass
  `,
  tests: [
    { call: "missing([4, 9, 5, 4], [9, 8])", expected: "[4, 5]" },
    { call: "missing([], [1])", expected: "[]" },
  ],
  reference: py`...`,
  alsoAccepted: [py`...`],
  wrong: [{ why: "Collects the codes in a list, so ...", code: py`...` }],
}
```

- A single source string is `solution.py`, and each test runs in a fresh namespace after `from solution import *`.
- A multi-file task uses lists of `{ path, code }`; its tests import what they need in `setup`.
- A test is `{ setup?, call, expected }` or `{ setup?, call, raises }`; `call` and `expected` are Python expressions compared with `==`.
  Use `setup` for statements, such as building an input or checking that a list was changed in place.
  When the type is the point, test it: `{ call: "type(is_leap(2024)).__name__", expected: "'bool'" }`.
- The checker requires: the reference and every `alsoAccepted` solution pass every test; the starter fails at least one; each `wrong` solution fails at least one.
  A wrong solution is a plausible mistake from the rubric's "below level 4" column, and `why` names it.
- Each test has two seconds, which a solution cannot catch with `except Exception`.
  A starter or wrong solution stops at its first failing test, so one that loops for ever costs two seconds.

When the task rules out a tool, list it in `forbidden`, and say so in the prompt:

```ts
forbidden: ["len", "sum"],
```

- An entry is a Python name (a built-in, function, method or module, such as `len`, `sort` or `Counter`) or one of the keywords `if`, `for`, `while` and `import`.
  A forbidden module also catches `from module import name`.
- The checker reads the source: the reference and every accepted solution must not use a forbidden word, and a wrong solution that uses one counts as failing.
- Other rules about how to solve need a test that bites, or stay in the prompt only:
  - "in one pass": pass an iterator, as in `{ setup: "data = iter([3, 1, 2])", call: "f(data)", ... }`, so a second pass sees nothing.
  - "stops at the first match": put an item after the match that would raise if it were read.
  - "in place": check the same list in `setup`, as in `nums = [3, 1]; out = f(nums)`, then `call: "out is None and nums == [1, 3]"`.
  - "one `if` / `elif` chain" or "use nested loops": no test can tell, so state it in the prompt as guidance and do not claim it is checked.

### Trigger (both tracks)

```ts
{
  id: "name-the-trigger",
  type: "trigger",
  title: "Seven unlabelled statements",
  subskills: ["trigger"],
  prompt: ["Each statement is shown without a label.", "Name the pattern and the words that decided it."],
  statements: [
    {
      text: "A turnstile logs badge numbers ... Stop the queue at the first badge the turnstile has seen before.",
      answer: "Hash tracking",
      subconcept: "dsa.arrays.hash-tracking",
      why: '"Seen before", asked once per scan, is a membership test against everything that came earlier.',
    },
    {
      text: "From a list of the day's sales, a shop wants the most common product.",
      answer: "Frequency counting",
      subconcept: "dsa.arrays.frequency-counting",
      why: '"Most common" needs a count per product, DSA-G2.2.',
    },
  ],
}
```

- `subconcept` is the content id of the subconcept that owns the answer: yours, or the one a distractor belongs to, from `map.ts`.
- At least one statement must be yours and at least one must belong to another subconcept.
- Statements are written for prepair and carry no pattern label.
- In Bronze and Silver the answer is often a building block rather than a pattern, such as an operator, `for` against `while`, or a branch shape.
  That is fine: the distractors are then statements whose answer belongs to a neighbouring subconcept.
  A distractor from a later subconcept is answered as "Not this: needs X (code)", such as `"Not an operator: needs a loop (DSA-B1.3)"`.
  When the later subconcept is a refinement of the drill's own answer, lead with that answer instead, such as `"A stack, with a pairing check (stack matching, DSA-G5.1)"`.
- Two options of one drill must never both answer a statement.
  When one label is another plus detail, or a shorter wording of it, use one label for both statements and put the detail in `why`.
  When two different labels really are both right, list the second in the statement's `accept`: `accept: ["Frequency counting"]`.
  An entry must be another option of the drill.
- The player types the words that decided it, and any clue in the statement that points to the answer is right, in any wording.
  The words `why` quotes from the statement are right without asking the judge, so quote the statement exactly.
- When the skill is writing the code, such as choosing between branch shapes, write a scenario drill instead.
- Each statement describes a requirement or symptom, never the cause or the fix, and uses a trigger phrase from the outline of the subconcept it is tagged with.
- Each statement tells its own story.
  The checker compares every trigger statement with every other, in your file and in all the others, by their runs of three words, and rejects a pair that shares at least half of them.
  That catches a statement pasted or lightly edited from another, even with its sentences swapped.
  It does not catch one reworded, or built on the same template with new nouns, such as "keep asking for a PIN" and "keep asking for a password"; avoiding those is on you.

### Scenario (DSA)

```ts
{
  id: "share-the-flour",
  type: "scenario",
  title: "Sharing things out",
  subskills: ["operators"],
  prompt: ["Write the two functions. ...", "`flour_each(grams, people)`: a baker splits a bag evenly between people. Return the grams each one gets."],
  // Then as an implement drill: starter, tests, reference, alsoAccepted, wrong.
}
```

- A scenario drill has an implement drill's body and rules, and takes the place of a trigger drill where the player should use a building block, not name it.
  Games and placement probes put it in their trigger slot, so it stays small: about one to three short functions, estimated by `itemSeconds` at 300 seconds at most (checked), and about 200 in Bronze.
- The prompt describes the need, the inputs and what to return, exactly enough that one reading gives one right result for every hidden test.
  It never names the building block, pattern or operator to use, and neither do the title, the function names or the starter.
- State every boundary, empty input, type and tie the tests check.
- The starter gives the signatures, so nothing is lost for a name.
- A `wrong` solution uses the building block a player would confuse with the right one, and its `why` says what goes wrong.
- When no test can tell the right building block from another that gives the same results, that other one is a right answer; list it in `alsoAccepted`.

### System design trace, predict and implement

These are answer tables.

```ts
{
  id: "safe-or-idempotent",
  type: "predict",
  title: "Safe or idempotent",
  subskills: ["safe-and-idempotent"],
  prompt: ["For each call, say whether it is safe, whether it is idempotent, and why."],
  table: {
    promptLabel: "Call",
    columns: [
      { id: "safe", label: "Safe", marking: "choice", options: ["Yes", "No"] },
      { id: "reason", label: "Reason", marking: "judged" },
    ],
    rows: [{ prompt: "`POST /loans`", cells: { safe: "No", reason: "Each call can create a new loan." } }],
  },
}
```

- `promptLabel` heads the first column, which holds each row's `prompt`.
- A column is marked `exact` (the app compares the typed answer), `choice` (the player picks one of `options`) or `judged` (the judge compares a typed answer).
- Every row has a cell for every column.
- `exact` matching ignores case, spacing, thousands commas and a final full stop (`normaliseExact` in `schema.ts`), so `"27,000"` already accepts `"27000"`.
  The app also takes a unit the row or label names (`560 MB`), a scale word (`60k`) and `and` for the last comma of a list, so `accept` is for answers that differ in substance, such as `"150 or 130"` for `"130 or 150"`.
  `accept` lists genuinely different answers allowed in an `exact` or `choice` column, as `{ status: ["404"] }`; the checker rejects one that already matches.
- In a `choice` column no option is another option with a qualification, such as `Yes` and `Yes, at a cost`, and each row says what its answer depends on.
- A validation error accepts 400 and 422, and a successful update or delete accepts 200 and 204, unless the row says which one the API uses.
- Name the rows of a sequence by stage, not by number, so a player who splits the steps differently is still marked against the right row.
- Put every premise an answer depends on in the drill prompt or the row: stickiness, retries, time budgets, pool sizes, tie-breaking.
- `exact` and `choice` cells are right or wrong.
  When a weaker answer deserves part of the credit, give it through the `judged` column beside it, and say how in `markingNotes`.
- `calc` holds the arithmetic behind the numbers in an `exact` or `judged` cell, by column id: a Python expression, or a list of them, each of whose values must be a number written in the cell.
  `calc: { calls: "3 ** 3 * 1_000" }` confirms the cell "27,000".
  Give one for every computed number in a cell, `exact` or `judged`, even a plain division such as `"10 / 20"`.
- The checker requires a calc behind every number in an `exact` cell, apart from a lone HTTP status code in a column whose id or label says "status" or "code", and numbers written in the row's own prompt.
  It cannot find a computed number in a `judged` cell that has no calc, so that part is on you.
  A minus sign counts only at the start of a cell or after a space or bracket: `10-20 ms` holds 10 and 20.
- A trace follows one request or sequence of events; put the starting state in `prompt`.
- `implement` has `answer` (the reference answer as a table) instead of `table`.
- `markingNotes` tells the judge, and then the player, what else is accepted, such as "Any hold from 15 to 45 minutes".
  Write one wherever the player chooses a number or an example.
  Notes reach only `judged` columns, so give a second right option of a `choice` column in `accept`.

A judged answer is marked on what its question asks for, so ask "Why?" when the reason is the skill, and keep `answer` to what was asked.

## Exercises (DSA)

When the outline has "Exercises (in app)", `exercises` holds exactly that many items, in the same order.
Each has `id`, `kind`, `title`, `subskills` and `statement`, written for prepair.

| `kind` | Body |
| --- | --- |
| `code` | As an implement drill: `starter`, `forbidden`, `tests`, `reference`, `alsoAccepted`, `wrong`. A "fix this function" exercise puts the broken function in `starter`. |
| `trace` | As a trace drill: `tag`, `program`, `checkpoints`. |
| `predict` | As a predict drill: `program`, `expected`, `explanation`, `followUps`. |
| `written` | `judgeLooksFor`: what a full written answer contains. For "explain in writing" items only. |

## Visualisations

A visualisation is the stepper shell: a code pane (DSA only), one or two views, a caption, presets, and a step counter.
Each step is a frozen record: the line that just ran, the state of each view once it has run, a caption, and an optional question asked before the step is revealed.
`visualisation.views` lists the views as `{ id, type }`, and their types must be exactly the outline's "Visualisation" line.

### DSA: programs, bindings and presets

```ts
visualisation: {
  views: [
    { id: "input", type: "sequence" },
    { id: "seen", type: "mapping" },
  ],
  programs: [
    {
      id: "repeats",
      code: py`...`,
      bind: [
        { type: "sequence", arrays: [{ expr: "nums", pointers: [{ name: "x", expr: "loop_index(4)" }] }] },
        { type: "mapping", tables: [{ kind: "set", expr: "seen" }] },
      ],
    },
  ],
  presets: [
    {
      id: "A",
      label: "nums = [5, 2, 5, 8, 2]",
      program: "repeats",
      call: "repeats([5, 2, 5, 8, 2])",
      lines: "all",
      steps: [/* drafted with content:steps, then captioned */],
    },
  ],
}
```

- A program is the code shown in the code pane, plus one binding per view, in the same order as `views`.
- A binding says how the checker reads a view's state from a real run, with Python expressions evaluated in the frame of the step once it has run.
- A preset runs a program: `call` is the call to trace.
  Without `call`, the program runs as a script and is traced from line 1.
  `setup` runs first, untraced and unshown.

What counts as a step:

- A line step is one line of the program that has run.
  A line has run when its own frame moves on: to its next line, its return, or an exception.
  A line that calls a function therefore comes after the steps of that call, and its state is the state once the whole line is done: `x = f(y)` shows `x` assigned.
- A call step marks a function starting, on its `def` line, with `event: "call"`: the new frame holds its arguments and nothing else has run.
  Every call made during the run has one; the preset's own `call` does not, so its first step is its first line.
- The step for the line that returns carries `returns`, so every call's return is a step, including `return n * f(n - 1)` after the inner call.
  The next step in the caller shows the frame gone and the value received.
- An inlined comprehension on one line is one step, however many items it loops over.
  Lines inside generator expressions and lambdas are not steps; functions they call are.

`lines: "all"` means every step, in order, which suits short functions.
`lines: "selected"` means some of them, in order, which suits longer runs where a step per loop turn or per pop is enough.
Each selected step is the next run of its line (or the next call, with `event: "call"`) after the step before it.
To pick a later run of the line, give the step `when`, a Python condition read once the line has run: the step is then the next run where it is true, as in `when: "x == 4"`.

Each step:

| Field | Content |
| --- | --- |
| `line` | The line that just ran, or the `def` line of a call step. |
| `event` | `"call"` on a call step; left out on a line step. |
| `when` | Selected presets only: the condition that picks which run of the line this is. |
| `stack` | Every active call as `{ function, line }`, outermost first. Present exactly when more than one call is active; outer calls sit on their call line. |
| `caption` | One short sentence naming the action. |
| `result` | Optional: `{ expr, value }`, the value of an expression on the line, drawn beside it, such as the condition of an `if` or `while`. Checked. |
| `ask` | Optional prediction question: `{ kind: "choice", prompt, options, answer, check }` or `{ kind: "value", prompt, answer, check }`. `check` is `{ expr, expected }`, evaluated at this step, with numbers of the same type. |
| `views` | One state per view, in the order of `views`. |
| `returns` | The value the current call returns on this step. Checked when present. |
| `raises` | The exception this line raises. Required exactly when the line raises, including a caller's line that an exception passes through. |

Helpers in every binding, `when`, `result` and `ask.check` expression:

- `loop_index(line)`: the index of the current iteration of the `for` loop whose header is on `line`, or `None` before the loop starts, once it ends, and on the step where it runs out.
- `next_line`: the line that runs next in this call, or `None`.
- `returning`: the value the call returns on this step, or `None`.
- `call_stack()`: the active function names, outermost first.

A name that has not been assigned yet reads as absent: empty for a collection, `None` for anything else.
That applies to the whole expression: if any name in it is unassigned, the binding reads as absent.

Why the steps are written down and then replayed, instead of generated at build time: the content file stays the complete, readable record the app and reviewers use, each step carries a caption and a question that only an author can write, and the checker still proves every line number and every bound value against a real run, so a step can never drift from the code.
`content:steps` removes the hand work: it prints the real run as steps, with every bound value filled in.

How to write a preset's steps:

1. Write the program, its bindings and the preset with `steps: []`.
2. Run `bun run content:steps <your file> A`.
3. Paste the printed list as the preset's `steps`.
   If you delete any steps, set `lines: "selected"`, and add `when` where a step must skip an earlier run of its line.
4. Replace each caption.
   A drafted caption reads `TODO: ` and what the step changed, such as `TODO: seen = {3, 1}` or `TODO: call find(2)`, to remind you what happened; the checker rejects any caption that still starts with `TODO`.
   Fill any `"TODO"` table column names too.
5. Add highlights, marks and notes that no binding gives, and asks with their checks.
6. Run `biome check --write` on your file, then `content:check`.

The checker compares only the fields a binding reads.
Labels, highlights, unbound marks and pointers you add by hand are yours.

### View types

| Type | State, per step | Binding (DSA) | Checked against the run |
| --- | --- | --- | --- |
| `frames` | `frames`: `{ name, vars: [{ name, value }] }` outermost first, the module frame named `global`; `objects`: lists, tuples, sets, dicts, instances and classes by id, referred to as `{ ref: "o1" }`; `highlight`. | `{ type: "frames", names? }`: the names to show, or every name except modules, functions and dunder names. | Frames and objects in full. Object ids are given in the order objects are first seen. |
| `sequence` | `arrays`: `{ name, cells, pointers: [{ name, index }], range, highlight, locked }`; `vars`. | `{ type: "sequence", arrays: [{ expr, pointers: [{ name, expr }], range: { from, to } }], vars: [{ name, expr }] }`. | Cells, pointer indices by name, the range when bound, vars by name. |
| `mapping` | `tables`: a `set` with `items`, a `dict` with `entries` as `[key, value]` pairs, or a `table` with `columns` and `rows`; each with `name` and `highlight`. | `{ type: "mapping", tables: [{ kind, expr }] }`. | Set items as a set, dict entries in order, table rows in order. |
| `linked-list` | `nodes`: `{ id, value, next, prev? }` in creation order; `pointers`: `{ name, node }`; `highlight`. | `{ type: "linked-list", pointers: [{ name, expr }], value: "val", next: "next", prev? }`. Every node reachable from a pointer is drawn. | Nodes and pointers. Node ids are given in the order nodes are first seen. |
| `tree` | `root`; `nodes`: `{ id, value, children, mark?, note? }`, a binary tree keeping `null` for a missing child; `pointers`. | A data tree: `{ type: "tree", shape: "binary", expr, value, children: ["left", "right"], marks? }`, `shape: "nary"` with `children` naming the one attribute that holds a list or dict, such as `children: ["kids"]`, or `{ type: "tree", shape: "heap", expr, pointers?, marks? }` with `expr` giving the heap list. A recursion tree: `{ type: "tree", shape: "calls", function, expr }`. | Data trees: root, node ids, values and children, pointers, and marks when bound. Recursion trees: root, node ids, values, children and notes. |
| `grid` | `name`, `rows`, `rowLabels?`, `colLabels?`, `pointers`: `{ name, cell: [row, col] }`, `marks`. | `{ type: "grid", expr, pointers: [{ name, expr }], marks? }`, each pointer giving a `(row, col)` pair or `None`. | Rows and pointers, and marks when bound. |
| `graph` | `directed`; `nodes`: `{ id, value?, mark? }`; `edges`: `{ from, to, label? }`. | `{ type: "graph", edges, directed?, values?, marks? }`: a dict from node to neighbours or to `(neighbour, weight)` pairs, and a dict from node to the value drawn on it. Node ids are `str(node)`. | `directed`, node ids and edges as sets, node values when bound, and marks when bound. |
| `intervals` | `rows`: `{ name, bars: [{ start, end, mark? }] }`. | `{ type: "intervals", rows: [{ name, expr }] }`, each giving a list of pairs. | Bar starts and ends, in order. |
| `lanes` | `lanes`: `{ id, label, vars }`; `timeUnit?`; `timeline`: actions `{ kind: "action", lane, text, time? }` and messages `{ kind: "message", from, to, text, lost, time? }`, oldest first; `shared`. | System design only: no code. | Schema only: every `lane`, `from` and `to` is a lane id. |
| `system` | `components`: `{ id, label, kind, status, data, counters }`, where `data` holds mapping tables drawn inside a store; `links`; `request`: the hop on this step, `{ from, to, text, lost }`, or `null`. | System design only: no code. | Schema only: every link and request end is a component id. |
| `keyspace` | `layout` (`ring`, `ranges` or `buckets`); `nodes`: `{ id, label, position?, status }`; `keys`: `{ key, position?, node, moved }`. | System design only: no code. | Schema only: every key's `node` is a node id. |

Lane, component and keyspace node ids are unique within their view, and each row of a `table` has one value per column.
A `choice` ask's `answer` must be one of its `options`, and no option may appear twice.

Values in views:

- Python lists and tuples are arrays, a set is an array, a dict in a table is `[key, value]` pairs.
- A float with a fraction is a JSON number, such as `2.5`.
  A float JSON cannot hold exactly is `{ float: "<repr>" }`: `{ float: "3.0" }` for a whole number, so the view tells `3.0` from `3`, and `{ float: "inf" }` for infinity, as in Dijkstra's starting distances.
- Anything else is its repr as a string; an object with a default repr becomes `"<Name object>"`.

Recursion trees:

- `{ type: "tree", shape: "calls", function: "backtrack", expr: "path[:]" }` draws one node per call of `backtrack` so far, as a child of the call it was made from, ids `c1`, `c2` and so on in call order.
- `expr` is read in the new call's frame when it starts, and is the node's `value`.
  Copy what will change later, as `path[:]` does.
- A call that has returned shows its return value as `note`, unless it returned `None`.
- Drafted marks are `"active"` for calls still running and `"done"` for finished ones; they are not checked, so change them to `"found"` or `"dim"` where that says more.
  A `"call"` pointer at the current node is yours to add.
- `function` must be called once from outside itself in the preset; a second top-level call is reported.

Marks:

- `marks` on a `tree`, `grid` or `graph` binding is a Python expression giving a dict from node (heap index, or `(row, col)` cell) to a mark name, or `None` for no mark, such as `'{n: s for n, s in state.items() if s != "new"}'`.
- When it is bound, every node's mark is checked; nodes the dict leaves out must have no mark.
- Bind marks when one clear expression gives them.
  When the marking depends on where the step is, such as a node drawn as done on the step that skips a stale heap entry, leave marks unbound and write them by hand from the drafted state.

Other notes:

- An undirected graph's adjacency lists each edge under both ends.
  Bind it with `directed: false`: each edge is drawn once, either way round, and the state says `directed: false` too.
- A heap in a `mapping` table reads best bound to `sorted(heap)`, smallest first; a `tree` with `shape: "heap"` shows the real layout when the outline lists `tree`.
- A grid row may be shorter than the others, such as a path row under the input row; name the rows with `rowLabels`.
- When a view draws something no run can give, bind it as `{ type: "unbound", reason }`.
  The line sequence is still checked.
  Prefer a binding whenever one exists.

### System design visualisations

There is no code pane, and no drafting: you write the steps by hand.
Each preset has `steps` of `{ caption, ask?, views }`, and an ask has no `check`.
`switches` holds a switch that changes the scenario, with the complete step list it gives.
Local helper functions that build a repeated state, like `library()` in the REST file, keep long step lists readable.

- A step changes the drawing in one move: one hop in a `system` view, one entry in a `lanes` timeline, one key or node in a `keyspace`.
  When a step stands for several identical hops, such as three retries, draw one hop labelled with the count, and give it one `lanes` entry whose text names the count.
- An `ask` is shown before its step is drawn, so it asks about what the step will do, and it may not name anything that first appears in that step.
  Wrong: the step that adds node D asks "Which keys move to D?" when nothing earlier mentions D.
  Right: the same step asks "A node joins between B and C. Which keys move to it?"
- `lanes` on a time axis: give every timeline entry a `time` and the state a `timeUnit` (`"ms"`, `"s"` or `"min"`).
  Times never go back along the timeline.
  Leave times out entirely when the outline has no time axis.
- A component's own state, such as a circuit breaker's state, failure count and "open until", goes in its lane's `vars`, and can be repeated as a `counter` on the component in a `system` view.
- `status` is `up`, `down` or `unhealthy` on a `system` component, and `up`, `down`, `unhealthy`, `added` or `removed` on a `keyspace` node.
  Use `down` for a crash and `unhealthy` once health checks take it out.
- `keyspace` with `layout: "buckets"` also draws load balancing: each request or user is a key in its instance's bucket, so the load bar counts them.
- Numbers in captions and asks are not checked.
  Work each one out in a scratch Python script before you write it, and prefer putting computed numbers in answer tables, where `calc` checks them.

## Practice

### DSA: LeetCode problems

`problems` copies the outline's table exactly: `order`, `number`, `title`, `url`, `difficulty` (`easy`, `medium`), `lists` (`NC`, `TI`, or empty for "neither") and `reason`.
The checker compares every field with the outline.
Bronze, Silver and some Gold subconcepts have none; then `problems` is `[]` and the exercise set carries the practice.

### System design: the question set

```ts
questions: {
  multipleChoice: [...],
  forms: [...],
  structured: [...],
  design: [...],
}
```

- `multipleChoice`: each question has an `id`, one `subskill`, the `question` and four `options` in display order.
  Exactly one option is `{ correct: true, text }`.
  Each distractor is `{ correct: false, text, wrongIdea }`, where `wrongIdea` names the wrong idea it is built on.
  Build the distractors on the ideas the outline's "Multiple-choice recall" line names wherever they fit, quoting the idea in `wrongIdea`, so that each named idea appears at least twice.
  A question whose subskill no named idea touches, such as a status code, uses other common wrong ideas.
- At least two questions per subskill; the checker requires two.
- A question never reuses a drill row's numbers or ids, and one that asks for a computed value uses numbers found nowhere else in the file.
- `forms`: the labelled fields of a structured response, shared by the questions that use them.
  Each field has `id`, `label`, `asks` (what goes in it) and `subskills` (what the judge grades from it).
  An API question uses five fields, as in the REST file.
  A design question uses six: requirements, core entities, API, components and the calls between them, data flow as numbered steps, and deep dives.
  Other structured prompts get one form per shape of answer, shared by the prompts with that shape.
- `structured`: one item per prompt in the outline's "Structured-response questions", with `form` and `judgeLooksFor`, the points the judge needs to see.
  Each point answers a request in the prompt or in a field's `asks`; the judge counts the points, so one nobody asked for costs a complete answer its full mark.
  Where the player chooses the example, the failure or the fix, the point says what any good choice has, with yours after "such as".
- `design`: one item per link in the outline's "Design questions", with a `prompt` written for prepair, the `link`, its `form`, and a `judgeLooksFor` of five to seven points for that product, answering what the form's fields ask.
  The link opens only after the answer is submitted.

## Done means

- `bun run content:check <your file>` prints `OK`.
- You went through the quality rules one by one, and searched the file for each opening's literals.
- `npx biome check <your file>` passes and `bun run typecheck` passes.
- Every outline item is in the file: each subskill, each drill type, the visualisation's view types, each primer and reference link, each LeetCode problem or exercise, each structured prompt and design question.
- No `TODO` is left, and every caption says what the step did.
- Every claim about code in an `answer`, `explanation`, `why` or caption was confirmed by running the code.
- Every computed number in a system design answer table has a `calc`, in `judged` cells as well as `exact` ones.
- You read the file once as the player would and once as the examiner would, and the text is plain, short and British.

## Common mistakes

- Writing code without the `py` tag, so line 1 is a blank line and every line number is off by one.
  Inside `py`, backslashes are kept as written and `${` is not allowed.
- Answering from memory instead of running the code.
- Using a link the outline does not give, or a primer page the outline does not list.
- Copying a LeetCode problem statement into an exercise.
  Exercise statements are written for prepair, with their own story.
- A `wrong` solution that is wrong in a way the tests do not cover, so the checker reports that it passes.
- Shadowing a built-in in a test's `setup` to forbid it; use `forbidden`.
- Printing a set of strings, or an object's default repr, whose text changes from run to run.
- Leaving out `hit` when a checkpoint's line runs more than once.
- Counting how often a line runs with `expr: "1"` and `expected: "[1] * 15"`; use a `runs` check.
- Writing a drill whose function and input format match a LeetCode problem in your table.
- Reading a value `before` a line when the question asks about it after the line.
- A check that wants something its question does not ask for: a tuple of conditions for "Which branch?", a count for "Does it clash?", a value for "Why?".
- Writing `expected: "3"` when the run gives `3.0`.
- Giving the exception message in an answer: give the type only.
- A trigger drill with no distractor, or a distractor whose `subconcept` is not a content id in `map.ts`.
- DSA steps written by hand instead of drafted with `content:steps`.
- Putting a time or a state into a lanes entry's `text` instead of `time` or the lane's `vars`.
- Adding `accept` entries that differ from the cell only by a comma or case.
- Editing a shared file to make your content pass.
