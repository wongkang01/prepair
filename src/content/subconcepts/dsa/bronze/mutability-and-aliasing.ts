// DSA-B2.3 Mutability and Aliasing: the second Bronze 2 subconcept.
import { py, type SubconceptInput } from "../../../schema";

type Slot = string | { ref: string };
const o1 = { ref: "o1" };
const o2 = { ref: "o2" };

/** One `frames` state: the global names, the frame of `fill` while it runs, and the lists by id. */
function names(
  globals: [string, Slot][],
  lists: [string, string[]][],
  more: { fill?: [string, Slot][]; highlight?: string[] } = {},
) {
  const frames = [{ name: "global", vars: globals.map(([name, value]) => ({ name, value })) }];
  if (more.fill) {
    frames.push({ name: "fill", vars: more.fill.map(([name, value]) => ({ name, value })) });
  }
  return {
    type: "frames" as const,
    frames,
    objects: lists.map(([id, items]) => ({ id, kind: "list" as const, items })),
    highlight: more.highlight ?? [],
  };
}

export default {
  id: "dsa.sequences.mutability-and-aliasing",
  code: "DSA-B2.3",
  track: "dsa",
  tier: "bronze",
  subtier: 2,
  pattern: "Sequences",
  name: "Mutability and Aliasing",
  summary:
    "See names as arrows to objects: tell rebinding from mutation, `==` from `is`, an alias from a copy, and say whether a caller sees what a function did to its list.",
  buildsOn: [
    "dsa.sequences.lists-and-tuples",
    "dsa.values-and-control-flow.values-types-and-operators",
  ],
  followedBy: [
    "dsa.python-in-depth.memory-model-and-call-frames",
    "dsa.lookup-structures.dictionaries-and-sets",
    "dsa.program-structure.modules-and-imports",
    "dsa.two-pointers.read-and-write-pointers",
    "dsa.linked-lists.traversal-and-deletion",
    "dsa.binary-trees.dfs-passing-values-down",
    "dsa.object-oriented-programming.encapsulation-and-invariants",
  ],

  triggers: ["changes the original", "a copy of", "same object", "modified inside the function"],

  primer: {
    body: [
      {
        kind: "text",
        text: "A name refers to an object; it does not hold one. `b = a` makes no new list. It binds `b` to the object `a` already refers to, so two names now reach one list.",
      },
      {
        kind: "text",
        text: 'Mutating changes the object itself. `append`, `extend`, `insert`, `pop` and assigning to a position all mutate, and every name that refers to that list sees the change. Rebinding moves one name: `stock = stock + ["salt"]` builds a new list and points only `stock` at it.',
      },
      {
        kind: "text",
        text: "`==` asks whether two objects hold equal values. `is` asks whether two names reach the very same object.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          pens = ["red"]
          inks = ["red"]
          print(pens == inks, pens is inks)   # True False
        `,
      },
      {
        kind: "text",
        text: "To get a list you can change on its own, copy it: `old[:]` and `list(old)` each build a new list holding the same items.",
      },
      {
        kind: "text",
        text: "Calling a function binds each parameter to the object the caller passed, just as an assignment would. Work out what follows for a function that mutates its parameter, and for one that rebinds it.",
      },
    ],
    links: [
      {
        title: "Python Programming FAQ",
        url: "https://docs.python.org/3/faq/programming.html",
        note: "the questions on why changing list y also changed list x, on output parameters, and on copying an object",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "two-names",
        title: "Two names, one list",
        statement:
          "Describe two names bound to one list and predict what each prints after a mutation through either name.",
        opening:
          '"`p = [6, 6]`, then `q = p`, then `q.append(0)`. What do `print(p)` and `print(q)` show? Describe the names and the objects."',
        level4:
          '"There is one list and two names. `q = p` made no copy: it pointed `q` at the list `p` already refers to. `q.append(0)` changes that one list, so both print `[6, 6, 0]`. It does not matter which name I mutate through; every name that reaches the list sees it. The edge case is rebinding: if I then write `q = [1]`, only `q` moves, and `p` still shows `[6, 6, 0]`. If I wanted them separate I would write `q = p[:]`, which copies the two items. `p is q` tells me which case I am in."',
        belowLevel4:
          "The player says `p` is unchanged because the append went through `q`, or thinks `q = p` copies the list.",
        followUps: [
          {
            when: "The player says `p` is still `[6, 6]`.",
            ask: '"How many lists did the three lines create? Count the square brackets that build one."',
          },
        ],
      },
      {
        id: "rebind-or-mutate",
        title: "Rebind or mutate",
        statement:
          "Distinguish rebinding a name (`x = x + [1]`) from mutating an object (`x.append(1)`).",
        opening:
          '"`r = [2]` and `s = r`. Compare running `r = r + [9]` with running `r.append(9)`: what is `s` after each? Where does `r += [9]` fit?"',
        level4:
          '"`r = r + [9]` builds a new list `[2, 9]` and rebinds `r` to it; `s` still refers to the old list, so `s` is `[2]`. `r.append(9)` changes the list both names share, so `s` is `[2, 9]` too. The test is whether the line has `name =` at the front with a new object on the right: that moves one arrow, and nothing else sees it. A method call or an assignment to a position changes the object, and every alias sees it. `r += [9]` looks like the first but acts like the second on a list: it extends the list in place, so `s` changes. Building the new list with `+` copies every item, so it costs n steps for n items, where `append` costs one."',
        belowLevel4:
          "The player treats `r = r + [9]` and `r.append(9)` as the same, or cannot say which names see each change.",
        followUps: [
          {
            when: "The player says `r += [9]` leaves `s` alone.",
            ask: '"Run `s = r` then `r += [9]` and print `s is r`. What do you get?"',
          },
        ],
      },
      {
        id: "equal-or-identical",
        title: "== against is",
        statement: "Explain `==` against `is` using one example where they differ.",
        opening:
          '"`m = [0, 8]`, `n = [0, 8]` and `k = m`. Which of `m == n`, `m is n` and `m is k` are True? When would you use `is` at all?"',
        level4:
          '"`m == n` is True, because the two lists hold equal items in the same order. `m is n` is False, because each pair of square brackets built its own list, so they are two objects. `m is k` is True, because `k = m` only added a name. So `==` compares values and `is` compares identity. They part ways after a mutation too: if I append to `m`, `m == n` turns False but `m is k` stays True. I use `is` when identity is the question: to check whether two names are aliases, and for `x is None`. For numbers and strings I use `==`, because whether two equal ones are the same object is up to Python."',
        belowLevel4:
          "The player says `is` is a stricter `==`, or uses `is` to compare numbers or strings.",
        followUps: [
          {
            when: "The player says `m is n` is True because the lists look the same.",
            ask: '"Append 1 to `m`. Does `n` change? What does that tell you about how many lists there are?"',
          },
        ],
      },
      {
        id: "copy",
        title: "Make a copy",
        statement: "Make an independent copy of a list with a slice or `list()`.",
        opening:
          '"`mine = [3, 3, 1]`. Give a helper a list it may change without touching `mine`, two ways. What would `theirs = mine` do instead?"',
        level4:
          '"`theirs = mine[:]` or `theirs = list(mine)`: both build a new list holding the same three items, so `theirs == mine` is True and `theirs is mine` is False, and changing one leaves the other alone. `theirs = mine` would only add a second name for the same list, so the helper\'s changes would show up in `mine`. A copy costs one step per item and doubles the memory, so I copy only when someone is going to change the list. The edge case: the copy is new only at the top. If the items were lists themselves, both outer lists would still share those inner lists."',
        belowLevel4:
          "The player copies with `theirs = mine`, or cannot say how to check that the copy is a new object.",
        followUps: [
          {
            when: "The player says `theirs = mine` makes a copy.",
            ask: '"After `theirs = mine`, what does `theirs is mine` give?"',
          },
        ],
      },
      {
        id: "caller-sees",
        title: "What the caller sees",
        statement: "Predict whether a caller sees a change made to an argument inside a function.",
        opening:
          '"`def trim(xs): xs.pop(); xs = xs + [1]`. After `nums = [7, 3, 5]` and `trim(nums)`, what is `nums`?"',
        level4:
          '"`[7, 3]`. The call binds `xs` to the same list `nums` refers to, the way `xs = nums` would. `xs.pop()` mutates that list, so the caller sees the 5 go. `xs = xs + [1]` builds a new list and moves only the local name `xs`, so the caller never sees the 1. The rule: what the function does to the object, the caller sees; what it does to the parameter name, the caller does not. So a function that is meant to change the caller\'s list must mutate it, and one that must not change it should copy first or build a new list and return it. Here only one item is removed, but a function that copies first does one step per item."',
        belowLevel4:
          "The player says the caller's list never changes because the function has its own copy, or that it always changes.",
        followUps: [
          {
            when: "The player says `nums` is `[7, 3, 1]`.",
            ask: '"After `xs = xs + [1]`, is `xs` still the same list as `nums`? How could you check?"',
          },
        ],
      },
    ],
  },

  drills: [
    {
      id: "two-aliases-one-copy",
      type: "trace",
      title: "Two aliases and one copy",
      subskills: ["two-names", "copy"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        team = ["ash", "bo"]
        squad = team
        backup = team[:]
        squad.append("cal")
        team[0] = "dev"
        backup.append("eli")
        squad = ["fin"]
        print(team, squad, backup)
      `,
      checkpoints: [
        {
          question: "What are `team` and `backup` after line 4?",
          answer:
            "`team` is `['ash', 'bo', 'cal']`, because `squad` is another name for the same list. `backup` is still `['ash', 'bo']`.",
          check: {
            kind: "value",
            expr: "(team, backup)",
            expected: "(['ash', 'bo', 'cal'], ['ash', 'bo'])",
            at: { line: 5 },
          },
        },
        {
          question: "What is `squad` after line 5?",
          answer: "`['dev', 'bo', 'cal']`: the change made through `team` shows through `squad`.",
          check: {
            kind: "value",
            expr: "squad",
            expected: "['dev', 'bo', 'cal']",
            at: { line: 6 },
          },
        },
        {
          question: "Just before line 7, is `squad is team` True or False? And just after?",
          answer:
            "True before: one list, two names. False after: line 7 points `squad` at a new list.",
          check: {
            kind: "value",
            expr: "squad is team",
            expected: "False",
            accept: ["(True, False)"],
            at: { line: 8 },
          },
        },
        {
          question: "What is printed?",
          answer: "`['dev', 'bo', 'cal'] ['fin'] ['ash', 'bo', 'eli']`",
          check: {
            kind: "stdout",
            expected: "['dev', 'bo', 'cal'] ['fin'] ['ash', 'bo', 'eli']\n",
          },
        },
        {
          question: "How many list objects exist just before line 7, and how many just after?",
          answer:
            "Two before: the one `team` and `squad` share, and `backup`. Three after, because line 7 builds a new list.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "plus-or-append",
      type: "trace",
      title: "Three ways to add to a list",
      subskills: ["rebind-or-mutate"],
      prompt: [
        "You met `+=` on numbers in DSA-B1.3. Line 6 uses it on a list: work out what it does.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        a = [1, 2]
        b = a
        a = a + [3]
        print(a, b)
        c = b
        c += [4]
        print(b, c)
        b.append(5)
        print(a, b, c)
      `,
      checkpoints: [
        {
          question:
            "After line 3, what are `a` and `b`, and are they the same list? Give the lists, then yes or no.",
          answer:
            "`a` is `[1, 2, 3]` and `b` is `[1, 2]`. They are different lists: `+` built a new one and only `a` moved to it.",
          check: {
            kind: "value",
            expr: "(a, b, a is b)",
            expected: "([1, 2, 3], [1, 2], False)",
            at: { line: 4 },
          },
        },
        {
          question:
            "After line 6, what is `b`, and is `c` still the same list as `b`? Give the list, then yes or no.",
          answer:
            "`b` is `[1, 2, 4]`, and `c is b` is True. On a list, `+=` extends the list in place instead of building a new one.",
          check: {
            kind: "value",
            expr: "(b, c is b)",
            expected: "([1, 2, 4], True)",
            at: { line: 7 },
          },
        },
        {
          question: "What is printed?",
          answer:
            "`[1, 2, 3] [1, 2]`, then `[1, 2, 4] [1, 2, 4]`, then `[1, 2, 3] [1, 2, 4, 5] [1, 2, 4, 5]`.",
          check: {
            kind: "stdout",
            expected:
              "[1, 2, 3] [1, 2]\n[1, 2, 4] [1, 2, 4]\n[1, 2, 3] [1, 2, 4, 5] [1, 2, 4, 5]\n",
          },
        },
        {
          question:
            "Lines 3 and 6 both look like adding a list. Which one rebinds a name, and which one mutates an object?",
          answer:
            "Line 3 rebinds: `a = a + [3]` builds a new list and moves `a`. Line 6 mutates: `c += [4]` changes the list `c` and `b` share.",
          check: { kind: "judged" },
        },
        {
          question: "If line 6 were `c = c + [4]`, what would line 7 print?",
          answer: "`[1, 2] [1, 2, 4]`: `c` would move to a new list and `b` would be left alone.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "equal-or-same",
      type: "predict",
      title: "== and is for four names",
      subskills: ["equal-or-identical"],
      prompt: ["Give the output without running the code."],
      program: py`
        x = [4, 5]
        y = [4, 5]
        z = x
        w = x[:]
        print(x == y, x is y)
        print(x == z, x is z)
        print(x == w, x is w)
        z.append(6)
        print(x == y, x == z, x is z)
      `,
      expected: {
        kind: "prints",
        stdout: "True False\nTrue True\nTrue False\nFalse True True\n",
      },
      explanation: [
        "Lines 1 and 2 each build a list, so `x` and `y` are equal but not the same object.",
        "`z = x` adds a name, so `x is z` is True. `x[:]` builds a copy, which is equal but a different object.",
        "Appending through `z` changes the list `x` refers to, so `x` is no longer equal to `y`, and `x` and `z` are still one object.",
      ],
      followUps: [
        {
          question: "Line 2 becomes `y = x`. What is printed now?",
          line: 2,
          replacement: "y = x",
          expected: {
            kind: "prints",
            stdout: "True True\nTrue True\nTrue False\nTrue True True\n",
          },
        },
      ],
    },
    {
      id: "add-bonus",
      type: "trace",
      title: "add_bonus(scores, 5)",
      subskills: ["caller-sees"],
      prompt: [
        "`def` defines a function. `add_bonus(scores, 5)` runs its body with `marks` and `bonus` set from the call, and `return` hands a value back. Functions come in DSA-B3.1.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def add_bonus(marks, bonus):
            marks.append(bonus)
            marks = marks + [0]
            marks.append(bonus)
            return len(marks)

        scores = [50, 60]
        n = add_bonus(scores, 5)
        print(scores, n)
      `,
      checkpoints: [
        {
          question: "When line 2 is about to run, is `marks` the same list as `scores`?",
          answer: "Yes. The call bound `marks` to the very list `scores` refers to.",
          check: {
            kind: "value",
            expr: "marks is scores",
            expected: "True",
            at: { line: 2 },
          },
        },
        {
          question: "After line 3, is `marks` still the same list as `scores`?",
          answer:
            "No. `marks + [0]` built a new list, and only the local name `marks` moved to it.",
          check: {
            kind: "value",
            expr: "(marks is scores, marks)",
            expected: "(False, [50, 60, 5, 0])",
            accept: ["False"],
            at: { line: 4 },
          },
        },
        {
          question: "What is `marks` when line 5 runs?",
          answer: "`[50, 60, 5, 0, 5]`",
          check: {
            kind: "value",
            expr: "marks",
            expected: "[50, 60, 5, 0, 5]",
            at: { line: 5 },
          },
        },
        {
          question: "What is printed?",
          answer: "`[50, 60, 5] 5`. The caller sees only the append on line 2.",
          check: { kind: "stdout", expected: "[50, 60, 5] 5\n" },
        },
        {
          question: "Delete line 3. What is printed now?",
          answer:
            "`[50, 60, 5, 5] 4`: both appends now reach the caller's list, which has four items.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "stamp-or-rename",
      type: "predict",
      title: "Two functions, one list",
      subskills: ["caller-sees", "rebind-or-mutate"],
      prompt: [
        "`s.upper()` returns a copy of the string `s` in capitals.",
        "Give the output without running the code.",
      ],
      program: py`
        def stamp(names):
            names[0] = names[0].upper()
            return names

        def rename(names):
            names = ["zed"]
            return names

        crew = ["kit", "lou"]
        out = stamp(crew)
        print(crew, out is crew)
        new = rename(crew)
        print(crew, new)
      `,
      expected: {
        kind: "prints",
        stdout: "['KIT', 'lou'] True\n['KIT', 'lou'] ['zed']\n",
      },
      explanation: [
        "`stamp` assigns to a position of the list it was given, which is the caller's list, and returns that same list.",
        "`rename` only rebinds its own name `names`, so the caller's list is untouched and the new list comes back as the result.",
      ],
      followUps: [
        {
          question: 'Line 6 becomes `names.append("zed")`. What is printed now?',
          line: 6,
          replacement: 'names.append("zed")',
          expected: {
            kind: "prints",
            stdout: "['KIT', 'lou'] True\n['KIT', 'lou', 'zed'] ['KIT', 'lou', 'zed']\n",
          },
        },
      ],
    },
    {
      id: "plan-the-week",
      type: "predict",
      title: "Copies and an alias",
      subskills: ["copy"],
      prompt: ["Give the output without running the code."],
      program: py`
        week = [8, 9, 7]
        plan = list(week)
        plan[0] = 0
        snap = week
        alt = week[:]
        week.append(6)
        print(plan, snap, alt)
        print(len(week), len(snap), len(alt))
      `,
      expected: { kind: "prints", stdout: "[0, 9, 7] [8, 9, 7, 6] [8, 9, 7]\n4 4 3\n" },
      explanation: [
        "`list(week)` and `week[:]` each build a new list, so writing into `plan` and appending to `week` do not affect each other.",
        "`snap = week` is an alias, so it sees the 6.",
        "Each copy holds the items `week` had when it was made: `alt` was made before the append.",
      ],
      followUps: [
        {
          question: "Line 4 becomes `snap = week[:]`. What is printed now?",
          line: 4,
          replacement: "snap = week[:]",
          expected: { kind: "prints", stdout: "[0, 9, 7] [8, 9, 7] [8, 9, 7]\n4 3 3\n" },
        },
      ],
    },
    {
      id: "log-and-view",
      type: "trace",
      title: "An alias that stops being one",
      subskills: ["two-names", "copy"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        log = []
        view = log
        for t in range(3):
            view.append(t * 10)
            if t == 1:
                view = view[:]
        print(log, view)
      `,
      checkpoints: [
        {
          question: "Each time line 4 is about to run, is `view` the same list as `log`?",
          answer: "True, True, then False: line 6 on the second turn moved `view` to a copy.",
          check: {
            kind: "value",
            expr: "view is log",
            expected: "[True, True, False]",
            at: { line: 4, hit: "all" },
          },
        },
        {
          question:
            "What are `log` and `view` just after line 6 runs, and are they the same list? Give the lists, then yes or no.",
          answer: "Both are `[0, 10]`, but they are now two separate lists.",
          check: {
            kind: "value",
            expr: "(log, view, view is log)",
            expected: "([0, 10], [0, 10], False)",
            at: { line: 6, moment: "after" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[0, 10] [0, 10, 20]`. The 20 went into the copy, which `log` does not reach.",
          check: { kind: "stdout", expected: "[0, 10] [0, 10, 20]\n" },
        },
        {
          question: "If line 6 were `view = log`, what would be printed?",
          answer:
            "`[0, 10, 20] [0, 10, 20]`: `view` would be pointed back at the same list, so every append reaches `log`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "capped",
      type: "implement",
      title: "capped(readings, limit)",
      subskills: ["copy"],
      prompt: [
        "A dashboard draws sensor readings, but any reading above `limit` must be drawn at `limit`. The raw readings are kept for the log and must not change.",
        "Write `capped(readings, limit)`, which returns a new list in which every value above `limit` is replaced by `limit`, and leaves `readings` exactly as it was.",
      ],
      starter: py`
        def capped(readings, limit):
            pass
      `,
      tests: [
        {
          setup: "r = [3, 12, 7, 15]\nout = capped(r, 10)",
          call: "(out, r)",
          expected: "([3, 10, 7, 10], [3, 12, 7, 15])",
        },
        { call: "capped([], 5)", expected: "[]" },
        { call: "capped([5, 6], 5)", expected: "[5, 5]" },
        {
          setup: "r = [1, 2]\nout = capped(r, 9)",
          call: "out == r and out is not r",
          expected: "True",
        },
      ],
      reference: py`
        def capped(readings, limit):
            out = readings[:]
            for i in range(len(out)):
                if out[i] > limit:
                    out[i] = limit
            return out
      `,
      alsoAccepted: [
        py`
          def capped(readings, limit):
              out = []
              for x in readings:
                  if x > limit:
                      out.append(limit)
                  else:
                      out.append(x)
              return out
        `,
      ],
      wrong: [
        {
          why: "Writes `out = readings`, which is an alias, so the caller's readings are capped too.",
          code: py`
            def capped(readings, limit):
                out = readings
                for i in range(len(out)):
                    if out[i] > limit:
                        out[i] = limit
                return out
          `,
        },
        {
          why: "Rebinds the loop name `x` instead of writing into the list, so nothing is capped.",
          code: py`
            def capped(readings, limit):
                out = list(readings)
                for x in out:
                    if x > limit:
                        x = limit
                return out
          `,
        },
        {
          why: "Caps the caller's list in place and returns a copy of it, so the result looks right but the raw readings are lost.",
          code: py`
            def capped(readings, limit):
                for i in range(len(readings)):
                    if readings[i] > limit:
                        readings[i] = limit
                return readings[:]
          `,
        },
      ],
    },
    {
      id: "pad",
      type: "implement",
      title: "pad(row, width, fill)",
      subskills: ["rebind-or-mutate", "caller-sees"],
      prompt: [
        "A table printer needs every row to have the same number of cells.",
        "Write `pad(row, width, fill)`, which adds `fill` to the end of the caller's list `row` until it has `width` items, and returns `None`. A row that already has `width` items or more is left alone. The caller must see the change in its own list.",
      ],
      starter: py`
        def pad(row, width, fill):
            pass
      `,
      tests: [
        {
          setup: "r = [1]\nout = pad(r, 3, 0)",
          call: "(out, r)",
          expected: "(None, [1, 0, 0])",
        },
        { setup: "r = [1, 2, 3, 4]\npad(r, 2, 0)", call: "r", expected: "[1, 2, 3, 4]" },
        { setup: 'r = []\npad(r, 2, "-")', call: "r", expected: "['-', '-']" },
        {
          setup: "r = [5]\nkeep = r\npad(r, 2, 9)",
          call: "keep is r and keep == [5, 9]",
          expected: "True",
        },
      ],
      reference: py`
        def pad(row, width, fill):
            while len(row) < width:
                row.append(fill)
      `,
      alsoAccepted: [
        py`
          def pad(row, width, fill):
              for _ in range(width - len(row)):
                  row.append(fill)
              return None
        `,
      ],
      wrong: [
        {
          why: "Rebinds `row` with `+`, so each turn builds a new list that only the function's name reaches, and the caller's list never changes.",
          code: py`
            def pad(row, width, fill):
                while len(row) < width:
                    row = row + [fill]
          `,
        },
        {
          why: "Copies the row first, then pads the copy, so the caller's list never changes.",
          code: py`
            def pad(row, width, fill):
                row = row[:]
                while len(row) < width:
                    row.append(fill)
          `,
        },
        {
          why: "Builds and returns a padded new list instead of changing the caller's list.",
          code: py`
            def pad(row, width, fill):
                out = list(row)
                while len(out) < width:
                    out.append(fill)
                return out
          `,
        },
      ],
    },
    {
      id: "basket-and-menus",
      type: "scenario",
      title: "Old prices and two menus",
      subskills: ["two-names", "caller-sees"],
      prompt: [
        "Both functions in the starter run without an error, but neither gives the right result. Fix them.",
        "`apply_offer(basket, off)`: `basket` is a list of prices in pence. Take `off` pence from every price in the caller's own list, and return a list of the prices as they were before the offer, so that it can be undone. No price is lower than `off`.",
        "`two_menus(dishes, lunch_extra, dinner_extra)`: a cafe serves the same dishes at lunch and at dinner, and adds one extra dish to the end of each menu. Return the two menus as `(lunch, dinner)`, each a list. `dishes` must stay as it was.",
      ],
      starter: py`
        def apply_offer(basket, off):
            before = basket
            for i in range(len(basket)):
                basket[i] = basket[i] - off
            return before


        def two_menus(dishes, lunch_extra, dinner_extra):
            lunch = dishes
            dinner = dishes
            lunch.append(lunch_extra)
            dinner.append(dinner_extra)
            return lunch, dinner
      `,
      tests: [
        {
          setup: "b = [100, 250]\nold = apply_offer(b, 10)",
          call: "(old, b)",
          expected: "([100, 250], [90, 240])",
        },
        { setup: "b = []\nold = apply_offer(b, 5)", call: "(old, b)", expected: "([], [])" },
        {
          call: 'two_menus(["soup", "pie"], "salad", "curry")',
          expected: "(['soup', 'pie', 'salad'], ['soup', 'pie', 'curry'])",
        },
        {
          setup: 'd = ["soup"]\ntwo_menus(d, "salad", "curry")',
          call: "d",
          expected: "['soup']",
        },
        { call: 'two_menus([], "tart", "stew")', expected: "(['tart'], ['stew'])" },
      ],
      reference: py`
        def apply_offer(basket, off):
            before = basket[:]
            for i in range(len(basket)):
                basket[i] = basket[i] - off
            return before


        def two_menus(dishes, lunch_extra, dinner_extra):
            return dishes + [lunch_extra], dishes + [dinner_extra]
      `,
      alsoAccepted: [
        py`
          def apply_offer(basket, off):
              before = list(basket)
              for i in range(len(basket)):
                  basket[i] = basket[i] - off
              return before


          def two_menus(dishes, lunch_extra, dinner_extra):
              lunch = dishes[:]
              dinner = dishes[:]
              lunch.append(lunch_extra)
              dinner.append(dinner_extra)
              return lunch, dinner
        `,
        py`
          def apply_offer(basket, off):
              before = []
              for i in range(len(basket)):
                  before.append(basket[i])
                  basket[i] = basket[i] - off
              return before


          def two_menus(dishes, lunch_extra, dinner_extra):
              lunch = []
              dinner = []
              for dish in dishes:
                  lunch.append(dish)
                  dinner.append(dish)
              lunch.append(lunch_extra)
              dinner.append(dinner_extra)
              return lunch, dinner
        `,
      ],
      wrong: [
        {
          why: "Lowers the prices in a copy, so the old prices come back but the caller's basket never gets the offer.",
          code: py`
            def apply_offer(basket, off):
                before = basket
                basket = basket[:]
                for i in range(len(basket)):
                    basket[i] = basket[i] - off
                return before


            def two_menus(dishes, lunch_extra, dinner_extra):
                lunch = dishes[:]
                dinner = dishes[:]
                lunch.append(lunch_extra)
                dinner.append(dinner_extra)
                return lunch, dinner
          `,
        },
        {
          why: "Copies the basket after the loop, when the old prices are already gone.",
          code: py`
            def apply_offer(basket, off):
                for i in range(len(basket)):
                    basket[i] = basket[i] - off
                before = basket[:]
                return before


            def two_menus(dishes, lunch_extra, dinner_extra):
                lunch = dishes[:]
                dinner = dishes[:]
                lunch.append(lunch_extra)
                dinner.append(dinner_extra)
                return lunch, dinner
          `,
        },
        {
          why: "Makes one copy and gives it two names, so both menus end with both extra dishes.",
          code: py`
            def apply_offer(basket, off):
                before = basket[:]
                for i in range(len(basket)):
                    basket[i] = basket[i] - off
                return before


            def two_menus(dishes, lunch_extra, dinner_extra):
                lunch = dishes[:]
                dinner = lunch
                lunch.append(lunch_extra)
                dinner.append(dinner_extra)
                return lunch, dinner
          `,
        },
        {
          why: "Copies the dishes for lunch only, so the two menus are right but `dishes` gains the dinner dish.",
          code: py`
            def apply_offer(basket, off):
                before = basket[:]
                for i in range(len(basket)):
                    basket[i] = basket[i] - off
                return before


            def two_menus(dishes, lunch_extra, dinner_extra):
                lunch = dishes[:]
                dinner = dishes
                lunch.append(lunch_extra)
                dinner.append(dinner_extra)
                return lunch, dinner
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "names", type: "frames" }],
    programs: [
      {
        id: "aliases",
        code: py`
          cart = ["egg"]
          saved = cart
          cart.append("oil")
          saved = saved + ["jam"]
          same = saved
          same.append("tea")
          print(cart, saved)
        `,
        bind: [{ type: "frames" }],
      },
      {
        id: "pass-a-list",
        code: py`
          def fill(box, item):
              box.append(item)
              box = [item]
              box.append(item)

          shelf = ["pen"]
          fill(shelf, "cap")
          print(shelf)
        `,
        bind: [{ type: "frames" }],
      },
    ],
    presets: [
      {
        id: "A",
        label: "Two names, then a new list",
        program: "aliases",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "Build a list and point `cart` at it.",
            views: [names([["cart", o1]], [["o1", ["egg"]]], { highlight: ["o1"] })],
          },
          {
            line: 2,
            caption: "`saved = cart` builds nothing: it adds a second arrow to the same list.",
            ask: {
              kind: "choice",
              prompt: "How many lists exist now?",
              options: ["One", "Two"],
              answer: "One",
              check: { expr: "saved is cart", expected: "True" },
            },
            views: [
              names(
                [
                  ["cart", o1],
                  ["saved", o1],
                ],
                [["o1", ["egg"]]],
              ),
            ],
          },
          {
            line: 3,
            caption: "Mutate the list through `cart`. Both arrows still point at it.",
            ask: {
              kind: "value",
              prompt: "What is `saved` now?",
              answer: "['egg', 'oil']",
              check: { expr: "saved", expected: "['egg', 'oil']" },
            },
            views: [
              names(
                [
                  ["cart", o1],
                  ["saved", o1],
                ],
                [["o1", ["egg", "oil"]]],
                { highlight: ["o1"] },
              ),
            ],
          },
          {
            line: 4,
            caption: "`+` builds a new list, and only the `saved` arrow moves to it.",
            ask: {
              kind: "choice",
              prompt: "Does `cart` change?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "cart", expected: "['egg', 'oil']" },
            },
            views: [
              names(
                [
                  ["cart", o1],
                  ["saved", o2],
                ],
                [
                  ["o1", ["egg", "oil"]],
                  ["o2", ["egg", "oil", "jam"]],
                ],
                { highlight: ["o2"] },
              ),
            ],
          },
          {
            line: 5,
            caption: "`same = saved` adds a third arrow, to the new list.",
            views: [
              names(
                [
                  ["cart", o1],
                  ["saved", o2],
                  ["same", o2],
                ],
                [
                  ["o1", ["egg", "oil"]],
                  ["o2", ["egg", "oil", "jam"]],
                ],
              ),
            ],
          },
          {
            line: 6,
            caption: "Mutate the new list through `same`: `saved` sees it, `cart` does not.",
            views: [
              names(
                [
                  ["cart", o1],
                  ["saved", o2],
                  ["same", o2],
                ],
                [
                  ["o1", ["egg", "oil"]],
                  ["o2", ["egg", "oil", "jam", "tea"]],
                ],
                { highlight: ["o2"] },
              ),
            ],
          },
          {
            line: 7,
            caption: "Print the two lists.",
            views: [
              names(
                [
                  ["cart", o1],
                  ["saved", o2],
                  ["same", o2],
                ],
                [
                  ["o1", ["egg", "oil"]],
                  ["o2", ["egg", "oil", "jam", "tea"]],
                ],
              ),
            ],
          },
        ],
      },
      {
        id: "B",
        label: 'fill(shelf, "cap")',
        program: "pass-a-list",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "Define `fill`. Nothing runs yet.",
            views: [names([], [])],
          },
          {
            line: 6,
            caption: "Build a list and point `shelf` at it.",
            views: [names([["shelf", o1]], [["o1", ["pen"]]], { highlight: ["o1"] })],
          },
          {
            line: 1,
            event: "call",
            stack: [
              { function: "<module>", line: 7 },
              { function: "fill", line: 1 },
            ],
            caption: "Call `fill`: its new frame binds `box` to the list `shelf` points at.",
            ask: {
              kind: "choice",
              prompt: "Does `box` point at the same list as `shelf`?",
              options: ["Yes", "No, at a copy"],
              answer: "Yes",
              check: { expr: "box is shelf", expected: "True" },
            },
            views: [
              names([["shelf", o1]], [["o1", ["pen"]]], {
                fill: [
                  ["box", o1],
                  ["item", "cap"],
                ],
              }),
            ],
          },
          {
            line: 2,
            stack: [
              { function: "<module>", line: 7 },
              { function: "fill", line: 2 },
            ],
            caption: "Mutate the shared list through `box`.",
            views: [
              names([["shelf", o1]], [["o1", ["pen", "cap"]]], {
                fill: [
                  ["box", o1],
                  ["item", "cap"],
                ],
                highlight: ["o1"],
              }),
            ],
          },
          {
            line: 3,
            stack: [
              { function: "<module>", line: 7 },
              { function: "fill", line: 3 },
            ],
            caption: "Rebind `box` to a new list. Only the arrow in `fill`'s frame moves.",
            views: [
              names(
                [["shelf", o1]],
                [
                  ["o1", ["pen", "cap"]],
                  ["o2", ["cap"]],
                ],
                {
                  fill: [
                    ["box", o2],
                    ["item", "cap"],
                  ],
                  highlight: ["o2"],
                },
              ),
            ],
          },
          {
            line: 4,
            stack: [
              { function: "<module>", line: 7 },
              { function: "fill", line: 4 },
            ],
            caption:
              "Mutate the new list, which `shelf` does not reach. `fill` ends and returns None.",
            ask: {
              kind: "choice",
              prompt: "Does this append reach `shelf`?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "box is shelf", expected: "False" },
            },
            returns: null,
            views: [
              names(
                [["shelf", o1]],
                [
                  ["o1", ["pen", "cap"]],
                  ["o2", ["cap", "cap"]],
                ],
                {
                  fill: [
                    ["box", o2],
                    ["item", "cap"],
                  ],
                  highlight: ["o2"],
                },
              ),
            ],
          },
          {
            line: 7,
            caption:
              "Back in the caller: the frame is gone, and with it the only arrow to the new list.",
            views: [names([["shelf", o1]], [["o1", ["pen", "cap"]]])],
          },
          {
            line: 8,
            caption: "Print `shelf`: it shows the first append only.",
            ask: {
              kind: "value",
              prompt: "What is printed?",
              answer: "['pen', 'cap']",
              check: { expr: "shelf", expected: "['pen', 'cap']" },
            },
            views: [names([["shelf", o1]], [["o1", ["pen", "cap"]]])],
          },
        ],
      },
    ],
  },

  problems: [],

  exercises: [
    {
      id: "without-first",
      kind: "code",
      title: "without_first(items)",
      subskills: ["copy", "caller-sees"],
      statement: [
        "A race list puts last year's winner first. The results page wants everyone after the winner, but the full list is used again later.",
        "Write `without_first(items)`, which returns a new list of every item but the first, and does not change `items`. An empty list gives an empty list.",
      ],
      starter: py`
        def without_first(items):
            pass
      `,
      tests: [
        {
          setup: "xs = [4, 5, 6]\nout = without_first(xs)",
          call: "(out, xs)",
          expected: "([5, 6], [4, 5, 6])",
        },
        { call: "without_first([])", expected: "[]" },
        { call: 'without_first(["solo"])', expected: "[]" },
        {
          setup: "xs = [1, 2]\nout = without_first(xs)\nout.append(3)",
          call: "xs",
          expected: "[1, 2]",
        },
      ],
      reference: py`
        def without_first(items):
            return items[1:]
      `,
      alsoAccepted: [
        py`
          def without_first(items):
              out = list(items)
              if len(out) > 0:
                  out.pop(0)
              return out
        `,
      ],
      wrong: [
        {
          why: "Pops from `items` itself, so the caller loses its first item.",
          code: py`
            def without_first(items):
                if len(items) > 0:
                    items.pop(0)
                return items
          `,
        },
        {
          why: "Copies through an alias, `out = items`, so the pop still reaches the caller's list.",
          code: py`
            def without_first(items):
                out = items
                if len(out) > 0:
                    out.pop(0)
                return out
          `,
        },
        {
          why: "Slices from 2, which is off by one and drops the second item as well.",
          code: py`
            def without_first(items):
                return items[2:]
          `,
        },
      ],
    },
    {
      id: "clear-in-place",
      kind: "code",
      title: "clear_in_place(items)",
      subskills: ["rebind-or-mutate", "caller-sees"],
      statement: [
        "A game keeps the player's inventory in one list that several parts of the program refer to. When the player dies, the inventory must empty everywhere at once.",
        "Write `clear_in_place(items)`, which empties the caller's list itself and returns `None`. Every name that refers to the list must see it empty. Do not use `clear`: work it out with what you know.",
      ],
      starter: py`
        def clear_in_place(items):
            pass
      `,
      forbidden: ["clear"],
      tests: [
        {
          setup: "bag = [1, 2, 3, 4]\nout = clear_in_place(bag)",
          call: "(out, bag)",
          expected: "(None, [])",
        },
        {
          setup: 'bag = ["map"]\nhud = bag\nclear_in_place(bag)',
          call: "hud is bag and hud == []",
          expected: "True",
        },
        { setup: "bag = []\nclear_in_place(bag)", call: "bag", expected: "[]" },
      ],
      reference: py`
        def clear_in_place(items):
            while len(items) > 0:
                items.pop()
      `,
      alsoAccepted: [
        py`
          def clear_in_place(items):
              while items:
                  items.pop()
        `,
        py`
          def clear_in_place(items):
              for _ in range(len(items)):
                  items.pop()
        `,
      ],
      wrong: [
        {
          why: "Rebinds the parameter to a new empty list, so only the function's own name sees it, and the caller's list keeps its items.",
          code: py`
            def clear_in_place(items):
                items = []
          `,
        },
        {
          why: "Pops while a `for` loop walks the same list, so the loop runs out halfway and half the items stay.",
          code: py`
            def clear_in_place(items):
                for x in items:
                    items.pop()
          `,
        },
        {
          why: "Returns a new empty list instead of emptying the caller's list.",
          code: py`
            def clear_in_place(items):
                return []
          `,
        },
      ],
    },
    {
      id: "why-sort-reorders",
      kind: "written",
      title: "Why b.sort() reorders a",
      subskills: ["two-names", "rebind-or-mutate"],
      statement: [
        "A program runs `b = a` and then `b.sort()`, and afterwards `a` is sorted too.",
        "Explain in writing why that happens. Say what `b = a` did and did not do, whether `sort` rebinds or mutates, and give two ways to sort without touching `a`.",
      ],
      judgeLooksFor: [
        "`b = a` builds no new list: it binds `b` to the same object `a` refers to, so `a is b` is True.",
        "`sort` mutates the list in place; it does not rebind `b`, so every name that refers to the list sees the new order.",
        "A copy first, `b = a[:]` or `b = list(a)`, then `b.sort()`, leaves `a` alone.",
        "`sorted(a)` builds a new sorted list and leaves `a` alone (DSA-S1.3); accept it as one of the two ways.",
      ],
    },
  ],

  defence: [
    '"Which lines in your code change an object, and which only move a name?"',
    '"Does your function change the caller\'s list? How would you prove it with `is`?"',
    '"Where do you copy, and what does that copy cost for a list of n items?"',
    '"What happens if the caller passes the same list twice, or an empty list?"',
  ],
} satisfies SubconceptInput;
