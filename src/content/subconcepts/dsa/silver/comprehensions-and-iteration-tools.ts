// DSA-S1.3 Comprehensions and Iteration Tools: the second Silver subconcept.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.python-in-depth.comprehensions-and-iteration-tools",
  code: "DSA-S1.3",
  track: "dsa",
  tier: "silver",
  subtier: 1,
  pattern: "Python in Depth",
  name: "Comprehensions and Iteration Tools",
  summary:
    "Replace hand-written loops with comprehensions, `enumerate`, `zip`, `sorted` with a key, and `any`, `all`, `sum`, `min` and `max`, and read each one back as the loop it stands for.",
  buildsOn: [
    "dsa.values-and-control-flow.loops-and-accumulators",
    "dsa.sequences.lists-and-tuples",
    "dsa.lookup-structures.dictionaries-and-sets",
  ],
  followedBy: ["dsa.searching-and-sorting.elementary-sorting", "dsa.intervals.sort-and-merge"],

  triggers: [
    "transform every element",
    "keep only those that",
    "sorted by",
    "with its index",
    "pair up",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A comprehension builds a collection from a loop in one expression. `[w.upper() for w in tags if w]` reads as: for each `w` in `tags`, if `w` is truthy, put `w.upper()` in a new list. Square brackets give a list, braces a set, and `{k: v for ...}` a dictionary. With two `for` clauses, the first is the outer loop.",
      },
      {
        kind: "text",
        text: "`enumerate(items)` gives `(index, item)` pairs, counting from 0 unless you pass a start. `zip(a, b)` gives `(a[i], b[i])` pairs and stops at the end of the shorter input.",
      },
      {
        kind: "text",
        text: "`sorted(items, key=f)` returns a new list ordered by `f(item)`. `items.sort(key=f)` reorders the list itself and returns `None`. A key that returns a tuple compares first items, then second items on a tie. The sort is stable: items with equal keys keep their order. `lambda p: p[1]` is a one-line function that returns `p[1]`.",
      },
      {
        kind: "text",
        text: "`sum`, `min`, `max`, `any` and `all` accept any iterable, including a generator expression such as `sum(len(w) for w in tags)`, which makes its values one at a time instead of building a list first. `any` stops at the first true value, and `all` at the first false one.",
      },
    ],
    links: [
      {
        title: "Python tutorial: Data Structures",
        url: "https://docs.python.org/3/tutorial/datastructures.html",
        note: "the sections on list comprehensions and on looping techniques",
      },
      {
        title: "Python how-to: Sorting Techniques",
        url: "https://docs.python.org/3/howto/sorting.html",
        note: "the sections on key functions and on sort stability",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "comprehensions",
        title: "Comprehensions",
        statement:
          "Rewrite a filter-and-map loop as a list, set or dictionary comprehension, and the reverse.",
        opening:
          '"Rewrite this as one comprehension: `abbrev = {}`, then `for w in words:`, `if len(w) > 14:`, `abbrev[w] = w[:4]`. Then say when you would keep the loop."',
        level4:
          '"`abbrev = {w: w[:4] for w in words if len(w) > 14}`. It reads in the same order as the loop: the `for` clause, then the `if` filter, with the key and value in front. It does the same work, one turn per word, and builds the dict in one expression. A word that appears twice just writes the same entry again, as the loop would. I keep the loop when the body has more than one statement, has side effects such as printing, or stops early, or when a nested comprehension gets hard to read. To go back, I start with an empty dict, write the `for` and the `if` in the same order, and put the assignment in the body."',
        belowLevel4:
          "The player puts the filter in the wrong place, or cannot turn a comprehension back into a loop.",
        followUps: [
          {
            when: "The player writes `w[:4] if len(w) > 14 for w in words`.",
            ask: '"What is the difference between an `if` after the `for` and an `if ... else` in front of it?"',
          },
        ],
      },
      {
        id: "enumerate-zip",
        title: "enumerate and zip",
        statement: "Use `enumerate` and `zip` in place of index arithmetic.",
        opening:
          '"`old` and `new` are lists of prices, one per product, the same length. Print the position and both prices of every product whose price went up, with no `range(len(...))`."',
        level4:
          '"`for i, (a, b) in enumerate(zip(old, new)):`, then `if b > a: print(i, a, b)`. zip pairs the prices by position and enumerate adds the index, so there is no index arithmetic to get wrong. It is one pass, one turn per product. If the lists could differ in length, zip stops at the shorter one with no error, so a missing price is skipped silently; from Python 3.10, `zip(old, new, strict=True)` raises `ValueError` instead. I keep `range` when I need positions that are not one per item, such as every other index."',
        belowLevel4:
          "The player writes `range(len(old))` and indexes both lists, or does not know what `zip` does with inputs of different lengths.",
        followUps: [
          {
            when: "The player says `zip` raises an error on lists of different lengths.",
            ask: '"How many pairs does `zip` give for a list of 5 and a list of 2?"',
          },
        ],
      },
      {
        id: "sort-key",
        title: "Sorting with a key",
        statement: "Sort with `sorted(key=...)`, and explain the difference from `list.sort`.",
        opening:
          '"Sort a list of `(city, population)` pairs by population, smallest first, with ties in Z to A order of city. Then: what does `pairs.sort()` return?"',
        level4:
          '"`sorted(pairs, key=lambda p: (-p[1], p[0]), reverse=True)`. Tuple keys compare item by item, and reversing the whole order turns largest-first into smallest-first and A to Z into Z to A, which is the mix I want. The key `(p[1], p[0])` with no reverse would put the tied cities A to Z, and I cannot negate a string to flip it. Another way is two sorts: by city with `reverse=True`, then by population; the second sort is stable, so each tie keeps its Z to A order. `sorted` returns a new list and leaves pairs alone; `pairs.sort()` sorts the list in place and returns None, so `pairs = pairs.sort()` loses the data. The key is called once per item."',
        belowLevel4:
          "The player treats `sort` and `sorted` as the same, or cannot combine a smallest-first order with a Z to A tie-break.",
        followUps: [
          {
            when: "The player says `pairs.sort()` returns the sorted list.",
            ask: '"What does `print(pairs.sort())` show?"',
          },
        ],
      },
      {
        id: "reducers",
        title: "any, all, sum, min, max",
        statement: "Use `any`, `all`, `sum`, `min` and `max` with a generator expression.",
        opening:
          '"Write two expressions, and build no lists. The first says whether every reading in `readings` is from 34 to 43, both ends included. The second gives the largest reading above 41, or 0 when there is none."',
        level4:
          '"`all(34 <= t <= 43 for t in readings)` and `max((t for t in readings if t > 41), default=0)`. A generator expression hands its values to all or max one at a time, so no list is built. all stops at the first reading outside the range, so it may read only part of readings, and any stops at the first true value. On an empty readings, all gives True, because no reading fails, and max with no default raises ValueError, which is why I pass one. Counting works the same way: `sum(1 for t in readings if t > 41)`."',
        belowLevel4:
          "The player builds a list first for no reason, or does not know what `all`, `max` or `min` give for an empty input.",
        followUps: [
          {
            when: "The player calls `max` with no default.",
            ask: '"No reading is above 41. What does your second expression do then?"',
          },
        ],
      },
    ],
  },

  drills: [
    {
      id: "nested-comprehension",
      type: "trace",
      title: "Two for clauses and a filter",
      subskills: ["comprehensions"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        sizes = ["S", "M"]
        colours = ["red", "blue", "tan"]
        skus = [s + "-" + c for s in sizes for c in colours if c != "blue"]
        print(skus)
        lengths = {c: len(c) for c in colours}
        print(lengths)
        firsts = {c[0] for c in colours + ["teal"]}
        print(sorted(firsts))
      `,
      checkpoints: [
        {
          question: "What is `skus` after line 3?",
          answer: "`['S-red', 'S-tan', 'M-red', 'M-tan']`",
          check: {
            kind: "value",
            expr: "skus",
            expected: "['S-red', 'S-tan', 'M-red', 'M-tan']",
            at: { line: 4 },
          },
        },
        {
          question: "Which loop variable on line 3 belongs to the outer loop, `s` or `c`?",
          format: "s or c",
          answer:
            "`s`: `for s in sizes` is the first clause. Every colour for `'S'` comes before any colour for `'M'`.",
          check: {
            kind: "value",
            expr: "skus[1]",
            expected: "'S-tan'",
            accept: [
              "'s'",
              "'for s in sizes'",
              "'s in sizes'",
              "'sizes'",
              "'first'",
              "'first one'",
            ],
            at: { line: 4 },
          },
        },
        {
          question: 'How many times is `c != "blue"` tested while line 3 runs?',
          answer: "6: once for each of the 2 sizes times 3 colours.",
          check: {
            kind: "value",
            expr: "len(sizes) * len(colours)",
            expected: "6",
            at: { line: 4 },
          },
        },
        {
          question: "What is printed?",
          answer:
            "`['S-red', 'S-tan', 'M-red', 'M-tan']`, then `{'red': 3, 'blue': 4, 'tan': 3}`, then `['b', 'r', 't']`.",
          check: {
            kind: "stdout",
            expected:
              "['S-red', 'S-tan', 'M-red', 'M-tan']\n{'red': 3, 'blue': 4, 'tan': 3}\n['b', 'r', 't']\n",
          },
        },
        {
          question: "How many letters does `firsts` hold, when four colours went in?",
          answer:
            "It is a set comprehension: `'tan'` and `'teal'` both give `'t'`, and a set keeps one.",
          check: { kind: "value", expr: "len(firsts)", expected: "3", at: { line: 8 } },
        },
        {
          question: "Write line 3 as nested loops that build the same list.",
          answer:
            '`skus = []`, then `for s in sizes:`, inside it `for c in colours:`, inside that `if c != "blue":` and `skus.append(s + "-" + c)`.',
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "filter-or-choose",
      type: "predict",
      title: "An if after the for, an if before it",
      subskills: ["comprehensions"],
      prompt: [
        "`a if cond else b` gives `a` when `cond` is true and `b` otherwise.",
        "Give the output without running the code.",
      ],
      program: py`
        nums = [4, -1, 0, 7, -3]
        print([n for n in nums if n > 0])
        print([n if n > 0 else 0 for n in nums])
        print([a * b for a in nums[:2] for b in nums[3:]])
      `,
      expected: { kind: "prints", stdout: "[4, 7]\n[4, 0, 0, 7, 0]\n[28, -12, -7, 3]\n" },
      explanation: [
        "An `if` after the `for` is a filter: items that fail it are dropped, so the list can be shorter.",
        "An `if ... else` in front of the `for` chooses a value for every item, so the list keeps all five positions.",
        "With two `for` clauses, `a` is the outer loop: 4 times 7 and 4 times -3, then -1 times 7 and -1 times -3.",
      ],
      followUps: [
        {
          question:
            "Line 2 becomes `print([n for n in nums if n])`. What does the program print now?",
          line: 2,
          replacement: "print([n for n in nums if n])",
          expected: {
            kind: "prints",
            stdout: "[4, -1, 7, -3]\n[4, 0, 0, 7, 0]\n[28, -12, -7, 3]\n",
          },
        },
      ],
    },
    {
      id: "short-titles",
      type: "implement",
      title: "short_titles(titles, most)",
      subskills: ["comprehensions"],
      prompt: [
        "A blog turns post titles into web addresses. An address is the title in lower case with each space replaced by `-`, as in `Hello World` to `hello-world`.",
        'Write `short_titles(titles, most)`, which returns the addresses of the titles with at most `most` words, in the order given. `t.replace(" ", "-")` returns a copy of `t` with every space replaced by `-`. Build the list with one comprehension: `append`, `extend` and `insert` are not allowed.',
      ],
      starter: py`
        def short_titles(titles, most):
            pass
      `,
      forbidden: ["append", "extend", "insert"],
      tests: [
        {
          call: "short_titles(['Hello World', 'A Very Long Post Title', 'Notes'], 3)",
          expected: "['hello-world', 'notes']",
        },
        { call: "short_titles([], 2)", expected: "[]" },
        {
          call: "short_titles(['One Two', 'One Two', 'Three Four Five'], 2)",
          expected: "['one-two', 'one-two']",
        },
        { call: "short_titles(['Big Day Out'], 3)", expected: "['big-day-out']" },
      ],
      reference: py`
        def short_titles(titles, most):
            return [t.lower().replace(" ", "-") for t in titles if len(t.split()) <= most]
      `,
      alsoAccepted: [
        py`
          def short_titles(titles, most):
              return ["-".join(t.lower().split()) for t in titles if len(t.split()) <= most]
        `,
      ],
      wrong: [
        {
          why: "Uses `<` instead of `<=`, so a title with exactly `most` words is dropped.",
          code: py`
            def short_titles(titles, most):
                return [t.lower().replace(" ", "-") for t in titles if len(t.split()) < most]
          `,
        },
        {
          why: "Builds a set with braces, so a repeated title appears once and the result is not a list.",
          code: py`
            def short_titles(titles, most):
                return {t.lower().replace(" ", "-") for t in titles if len(t.split()) <= most}
          `,
        },
        {
          why: "Filters on the address instead of the title. The address has no spaces, so it always counts as one word and every title is kept.",
          code: py`
            def short_titles(titles, most):
                addresses = [t.lower().replace(" ", "-") for t in titles]
                return [a for a in addresses if len(a.split()) <= most]
          `,
        },
      ],
    },
    {
      id: "tuple-key-sort",
      type: "predict",
      title: "sorted with a tuple key",
      subskills: ["sort-key"],
      prompt: [
        "`lambda r: r[1]` is a one-line function that takes `r` and returns `r[1]`.",
        "Give the output without running the code.",
      ],
      program: py`
        runs = [("ana", 31), ("ben", 28), ("cy", 31), ("di", 25)]
        print(sorted(runs, key=lambda r: r[1]))
        print(sorted(runs, key=lambda r: (len(r[0]), r[1])))
        print(sorted(runs, key=lambda r: r[1], reverse=True)[:2])
        print(sorted(["bb", "a", "ccc", "dd"], key=len))
      `,
      expected: {
        kind: "prints",
        stdout:
          "[('di', 25), ('ben', 28), ('ana', 31), ('cy', 31)]\n[('di', 25), ('cy', 31), ('ben', 28), ('ana', 31)]\n[('ana', 31), ('cy', 31)]\n['a', 'bb', 'dd', 'ccc']\n",
      },
      explanation: [
        "The key decides the order. With `r[1]` alone, the two 31s tie, and a stable sort keeps them in input order.",
        "`(len(r[0]), r[1])` puts the two-letter names first, and orders names of the same length by their number.",
        "`reverse=True` still keeps tied items in their input order, so `ana` stays ahead of `cy`.",
        "`key=len` ties `bb` and `dd`, which stay in input order.",
      ],
    },
    {
      id: "sort-or-sorted",
      type: "predict",
      title: "sort against sorted",
      subskills: ["sort-key"],
      prompt: ["Give the output without running the code."],
      program: py`
        marks = [72, 55, 90]
        ranked = marks.sort()
        print(ranked)
        print(marks)
        top = sorted(marks, reverse=True)
        print(top, marks)
      `,
      expected: { kind: "prints", stdout: "None\n[55, 72, 90]\n[90, 72, 55] [55, 72, 90]\n" },
      explanation: [
        "`marks.sort()` reorders the list in place and returns `None`, so `ranked` is `None`.",
        "`sorted` builds a new list and leaves `marks` as it was.",
      ],
      followUps: [
        {
          question: "Line 2 becomes `ranked = sorted(marks)`. What is printed now?",
          line: 2,
          replacement: "ranked = sorted(marks)",
          expected: {
            kind: "prints",
            stdout: "[55, 72, 90]\n[72, 55, 90]\n[90, 72, 55] [72, 55, 90]\n",
          },
        },
      ],
    },
    {
      id: "leaderboard",
      type: "implement",
      title: "leaderboard(results)",
      subskills: ["sort-key"],
      prompt: [
        "A quiz night records each team as a `(name, score)` tuple.",
        "Write `leaderboard(results)`, which returns the team names ranked by score, highest first, with tied teams in alphabetical order. The caller's `results` list must not change.",
      ],
      starter: py`
        def leaderboard(results):
            pass
      `,
      tests: [
        {
          call: "leaderboard([('owls', 12), ('cats', 15), ('bees', 12)])",
          expected: "['cats', 'bees', 'owls']",
        },
        { call: "leaderboard([])", expected: "[]" },
        {
          call: "leaderboard([('zeta', 4), ('alpha', 4), ('mid', 9)])",
          expected: "['mid', 'alpha', 'zeta']",
        },
        {
          setup: "r = [('b', 1), ('a', 2)]\nout = leaderboard(r)",
          call: "r",
          expected: "[('b', 1), ('a', 2)]",
        },
      ],
      reference: py`
        def leaderboard(results):
            ranked = sorted(results, key=lambda r: (-r[1], r[0]))
            return [name for name, score in ranked]
      `,
      alsoAccepted: [
        py`
          def leaderboard(results):
              by_name = sorted(results)
              by_score = sorted(by_name, key=lambda r: r[1], reverse=True)
              return [r[0] for r in by_score]
        `,
      ],
      wrong: [
        {
          why: "Sorts by score alone, so tied teams stay in input order instead of alphabetical order.",
          code: py`
            def leaderboard(results):
                ranked = sorted(results, key=lambda r: r[1], reverse=True)
                return [name for name, score in ranked]
          `,
        },
        {
          why: "Reverses the whole tuple key, so tied teams come out Z to A.",
          code: py`
            def leaderboard(results):
                ranked = sorted(results, key=lambda r: (r[1], r[0]), reverse=True)
                return [name for name, score in ranked]
          `,
        },
        {
          why: "Sorts the caller's list in place with `sort`, so `results` comes back reordered.",
          code: py`
            def leaderboard(results):
                results.sort(key=lambda r: (-r[1], r[0]))
                return [name for name, score in results]
          `,
        },
      ],
    },
    {
      id: "enumerate-and-zip",
      type: "predict",
      title: "enumerate from 1, zip of unequal lists",
      subskills: ["enumerate-zip"],
      prompt: ["Give the output without running the code."],
      program: py`
        days = ["mon", "tue", "wed"]
        temps = [12, 15, 11, 9]
        for i, d in enumerate(days, 1):
            print(i, d)
        print(list(zip(days, temps)))
        steps = list(zip(temps, temps[1:]))
        print(steps)
        print([b - a for a, b in steps])
      `,
      expected: {
        kind: "prints",
        stdout:
          "1 mon\n2 tue\n3 wed\n[('mon', 12), ('tue', 15), ('wed', 11)]\n[(12, 15), (15, 11), (11, 9)]\n[3, -4, -2]\n",
      },
      explanation: [
        "`enumerate(days, 1)` counts from 1 instead of 0.",
        "`zip` stops when the shorter input runs out, so the 9 in `temps` gets no day.",
        "`zip(temps, temps[1:])` pairs each reading with the next one, so four readings give three pairs.",
      ],
    },
    {
      id: "rises",
      type: "implement",
      title: "rises(levels)",
      subskills: ["enumerate-zip"],
      prompt: [
        "A river gauge records one water level a day.",
        "Write `rises(levels)`, which returns the indices of the days whose level is higher than the day before, in order. Use `enumerate` and `zip`: `range` and `len` are not allowed.",
      ],
      starter: py`
        def rises(levels):
            pass
      `,
      forbidden: ["range", "len"],
      tests: [
        { call: "rises([3, 5, 4, 6])", expected: "[1, 3]" },
        { call: "rises([])", expected: "[]" },
        { call: "rises([2])", expected: "[]" },
        { call: "rises([1, 1, 2])", expected: "[2]" },
        { call: "rises([9, 8, 7])", expected: "[]" },
      ],
      reference: py`
        def rises(levels):
            pairs = zip(levels, levels[1:])
            return [i for i, (before, now) in enumerate(pairs, 1) if now > before]
      `,
      alsoAccepted: [
        py`
          def rises(levels):
              out = []
              for i, (before, now) in enumerate(zip(levels, levels[1:])):
                  if now > before:
                      out.append(i + 1)
              return out
        `,
      ],
      wrong: [
        {
          why: "Counts from 0, so each index is the day before the rise.",
          code: py`
            def rises(levels):
                pairs = zip(levels, levels[1:])
                return [i for i, (before, now) in enumerate(pairs) if now > before]
          `,
        },
        {
          why: "Uses `>=`, so a day level with the one before counts as a rise.",
          code: py`
            def rises(levels):
                pairs = zip(levels, levels[1:])
                return [i for i, (before, now) in enumerate(pairs, 1) if now >= before]
          `,
        },
        {
          why: "Zips the lists the other way round, so it finds the days that fell.",
          code: py`
            def rises(levels):
                pairs = zip(levels[1:], levels)
                return [i for i, (before, now) in enumerate(pairs, 1) if now > before]
          `,
        },
      ],
    },
    {
      id: "short-circuit",
      type: "trace",
      title: "any and all over a generator",
      subskills: ["reducers"],
      prompt: [
        "Each generator expression calls `is_late` only when `any` or `all` asks for the next value.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def is_late(t):
            print("check", t)
            return t > 9

        times = [7, 8, 10, 6, 11]
        print(any(is_late(t) for t in times))
        print(all(is_late(t) for t in times))
        print(sum(1 for t in times if t > 7))
        print(max(t for t in times if t < 7))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer:
            "`check 7`, `check 8`, `check 10`, `True`, then `check 7`, `False`, then `3` and `6`, one per line.",
          check: {
            kind: "stdout",
            expected: "check 7\ncheck 8\ncheck 10\nTrue\ncheck 7\nFalse\n3\n6\n",
          },
        },
        {
          question: "How many times does line 2 run in the whole program?",
          answer:
            "4: three times for `any`, which stops at 10, and once for `all`, which stops at 7.",
          check: { kind: "runs", line: 2, expected: 4 },
        },
        {
          question: "How many times does line 2 run with `t` equal to 10?",
          answer:
            "Once, inside `any`. `all` gets False from `is_late(7)` and already knows its answer, so it never asks for 10.",
          check: { kind: "runs", line: 2, when: "t == 10", expected: 1 },
        },
        {
          question:
            "Line 6 becomes `print(any([is_late(t) for t in times]))`, with square brackets. How many `check` lines does it print, and why?",
          answer:
            "5. The list comprehension calls `is_late` on every time before `any` sees the list, so `any` can stop early but nothing is saved.",
          check: { kind: "judged" },
        },
        {
          question: "What does line 8 count?",
          answer: "The times above 7.",
          check: { kind: "judged" },
        },
        {
          question: "Line 5 becomes `times = [8, 9]`. What happens when line 9 runs, and why?",
          answer: "It raises `ValueError`. No time is below 7, so `max` is given no values.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "empty-inputs",
      type: "predict",
      title: "Built-ins on empty input",
      subskills: ["reducers"],
      prompt: ["Give the output without running the code."],
      program: py`
        print(all([]), any([]))
        print(sum(x for x in []))
        print(max([], default=-1))
        print(min(n for n in [3, 8] if n > 8))
      `,
      expected: { kind: "raises", exception: "ValueError", stdout: "True False\n0\n-1\n" },
      explanation: [
        "`all` of nothing is True, because no item fails; `any` of nothing is False, because no item passes.",
        "`sum` of nothing is its start value, 0.",
        "`max` and `min` have no answer for an empty input: `default` gives one, and without it they raise `ValueError`. On line 4 the filter leaves nothing.",
      ],
      followUps: [
        {
          question:
            "Line 4 becomes `print(min((n for n in [3, 8] if n > 8), default=0))`. What is printed now?",
          line: 4,
          replacement: "print(min((n for n in [3, 8] if n > 8), default=0))",
          expected: { kind: "prints", stdout: "True False\n0\n-1\n0\n" },
        },
      ],
    },
    {
      id: "recipe-and-stock",
      type: "scenario",
      title: "A recipe and a stock check",
      subskills: ["enumerate-zip", "reducers"],
      prompt: [
        "Write the two functions.",
        "`numbered_steps(steps)`: a cookbook prints the steps of a recipe with their numbers. `steps` is a list of strings. Return a list with one line per step, in the same order: the step's number, counting from 1, then a full stop, a space and the step, as in `1. mix`. The same step can come up more than once. No steps gives `[]`.",
        "`can_ship(stock, wanted)`: a shop checks an order before packing it. The two lists have the same length, and each position stands for one product: `stock` says how many the shop has, `wanted` how many the customer ordered. Return `True` when there is enough of every product, and `False` otherwise. Having exactly the number ordered is enough. Two empty lists give `True`.",
      ],
      starter: py`
        def numbered_steps(steps):
            pass


        def can_ship(stock, wanted):
            pass
      `,
      tests: [
        { call: "numbered_steps(['mix', 'bake'])", expected: "['1. mix', '2. bake']" },
        {
          call: "numbered_steps(['stir', 'wait', 'stir'])",
          expected: "['1. stir', '2. wait', '3. stir']",
        },
        { call: "numbered_steps([])", expected: "[]" },
        { call: "can_ship([5, 2, 9], [1, 2, 3])", expected: "True" },
        { call: "can_ship([9, 1], [2, 4])", expected: "False" },
        { call: "can_ship([1, 9], [2, 4])", expected: "False" },
        { call: "can_ship([3, 0], [3, 0])", expected: "True" },
        { call: "can_ship([], [])", expected: "True" },
      ],
      reference: py`
        def numbered_steps(steps):
            return [str(n) + ". " + step for n, step in enumerate(steps, 1)]


        def can_ship(stock, wanted):
            return all(have >= need for have, need in zip(stock, wanted))
      `,
      alsoAccepted: [
        py`
          def numbered_steps(steps):
              lines = []
              n = 1
              for step in steps:
                  lines.append(str(n) + ". " + step)
                  n = n + 1
              return lines


          def can_ship(stock, wanted):
              for i in range(len(wanted)):
                  if stock[i] < wanted[i]:
                      return False
              return True
        `,
        py`
          def numbered_steps(steps):
              return [f"{i + 1}. {steps[i]}" for i in range(len(steps))]


          def can_ship(stock, wanted):
              return not any(need > have for have, need in zip(stock, wanted))
        `,
      ],
      wrong: [
        {
          why: "Looks up each step's position with `index`, which finds the first copy, so the second `stir` is numbered 1 again.",
          code: py`
            def numbered_steps(steps):
                return [str(steps.index(step) + 1) + ". " + step for step in steps]


            def can_ship(stock, wanted):
                return all(have >= need for have, need in zip(stock, wanted))
          `,
        },
        {
          why: "Compares the two totals, so plenty of one product hides a shortage of another.",
          code: py`
            def numbered_steps(steps):
                return [str(n) + ". " + step for n, step in enumerate(steps, 1)]


            def can_ship(stock, wanted):
                return sum(stock) >= sum(wanted)
          `,
        },
        {
          why: "Compares the lists with `>=`, which is settled by the first position where they differ and never looks at the rest.",
          code: py`
            def numbered_steps(steps):
                return [str(n) + ". " + step for n, step in enumerate(steps, 1)]


            def can_ship(stock, wanted):
                return stock >= wanted
          `,
        },
        {
          why: "Uses `any`, so one product in stock is enough to ship, and an empty order gives False.",
          code: py`
            def numbered_steps(steps):
                return [str(n) + ". " + step for n, step in enumerate(steps, 1)]


            def can_ship(stock, wanted):
                return any(have >= need for have, need in zip(stock, wanted))
          `,
        },
        {
          why: "Counts from 0, so the first step is numbered 0.",
          code: py`
            def numbered_steps(steps):
                return [str(n) + ". " + step for n, step in enumerate(steps)]


            def can_ship(stock, wanted):
                return all(have >= need for have, need in zip(stock, wanted))
          `,
        },
      ],
    },
    {
      id: "contacts-and-books",
      type: "scenario",
      title: "Contacts and a bookshelf",
      subskills: ["comprehensions", "sort-key"],
      prompt: [
        "Write the two functions.",
        '`address_book(rows)`: a club keeps its sign-up sheet as a list of `(name, email)` tuples. The email is `""` when the person gave none. Return a dictionary from name to email that leaves out every row with no email. When a name has several rows with an email, the last of them counts. An empty list gives `{}`.',
        "`by_year(books)`: a library shelves its books oldest first. `books` is a list of `(title, year)` tuples. Return a new list of the same tuples, the lowest year first. Books from the same year stay in the order they were given. The caller's list must not change. An empty list gives `[]`.",
      ],
      starter: py`
        def address_book(rows):
            pass


        def by_year(books):
            pass
      `,
      tests: [
        {
          call: "address_book([('ana', 'ana@x.org'), ('ben', ''), ('cy', 'cy@x.org')])",
          expected: "{'ana': 'ana@x.org', 'cy': 'cy@x.org'}",
        },
        {
          call: "address_book([('ana', 'old@x.org'), ('ana', 'new@x.org'), ('ana', '')])",
          expected: "{'ana': 'new@x.org'}",
        },
        { call: "address_book([('ben', '')])", expected: "{}" },
        { call: "address_book([])", expected: "{}" },
        {
          call: "by_year([('Reef', 2001), ('Atlas', 2010), ('Maps', 1987)])",
          expected: "[('Maps', 1987), ('Reef', 2001), ('Atlas', 2010)]",
        },
        {
          call: "by_year([('Zebra', 2001), ('Apple', 2001), ('Moss', 1999)])",
          expected: "[('Moss', 1999), ('Zebra', 2001), ('Apple', 2001)]",
        },
        { call: "by_year([])", expected: "[]" },
        {
          setup: "shelf = [('Reef', 2001), ('Maps', 1987)]\nout = by_year(shelf)",
          call: "shelf",
          expected: "[('Reef', 2001), ('Maps', 1987)]",
        },
      ],
      reference: py`
        def address_book(rows):
            return {name: email for name, email in rows if email != ""}


        def by_year(books):
            return sorted(books, key=lambda book: book[1])
      `,
      alsoAccepted: [
        py`
          def address_book(rows):
              book = {}
              for name, email in rows:
                  if email:
                      book[name] = email
              return book


          def by_year(books):
              out = list(books)
              out.sort(key=lambda book: book[1])
              return out
        `,
        py`
          def address_book(rows):
              return dict([row for row in rows if row[1]])


          def by_year(books):
              years = sorted({year for title, year in books})
              return [book for year in years for book in books if book[1] == year]
        `,
      ],
      wrong: [
        {
          why: "Chooses a value for every row instead of leaving rows out, so people with no email are kept with None.",
          code: py`
            def address_book(rows):
                return {name: email if email else None for name, email in rows}


            def by_year(books):
                return sorted(books, key=lambda book: book[1])
          `,
        },
        {
          why: "Builds the whole dictionary and then drops the empty emails, so a later empty row wipes out an address given before it.",
          code: py`
            def address_book(rows):
                everyone = {name: email for name, email in rows}
                return {name: email for name, email in everyone.items() if email}


            def by_year(books):
                return sorted(books, key=lambda book: book[1])
          `,
        },
        {
          why: "Sorts with no key, so the tuples are ordered by title first.",
          code: py`
            def address_book(rows):
                return {name: email for name, email in rows if email}


            def by_year(books):
                return sorted(books)
          `,
        },
        {
          why: "Breaks a tie by title, so books from the same year lose the order they were given in.",
          code: py`
            def address_book(rows):
                return {name: email for name, email in rows if email}


            def by_year(books):
                return sorted(books, key=lambda book: (book[1], book[0]))
          `,
        },
        {
          why: "Returns what `sort` returns, which is None, and reorders the caller's list.",
          code: py`
            def address_book(rows):
                return {name: email for name, email in rows if email}


            def by_year(books):
                return books.sort(key=lambda book: book[1])
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "cells", type: "sequence" }],
    programs: [
      {
        id: "keep-and-scale",
        code: py`
          def keep_and_scale(nums):
              out = []
              for x in nums:
                  if x % 3 != 0:
                      out.append(x * 10)
              return out
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              { expr: "nums", pointers: [{ name: "x", expr: "loop_index(3)" }] },
              { expr: "out" },
            ],
          },
        ],
      },
      {
        id: "adults",
        code: py`
          def adults(names, ages):
              out = []
              for name, age in zip(names, ages):
                  if age >= 18:
                      out.append(name)
              return out
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              { expr: "names", pointers: [{ name: "name", expr: "loop_index(3)" }] },
              { expr: "ages", pointers: [{ name: "age", expr: "loop_index(3)" }] },
              { expr: "out" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "nums = [4, 9, 5, 6]",
        program: "keep-and-scale",
        call: "keep_and_scale([4, 9, 5, 6])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start with an empty output list.",
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: null }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Visit the first cell: `x` is 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: 0 }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "4 % 3 is 1, so 4 passes the filter.",
            result: { expr: "x % 3 != 0", value: true },
            ask: {
              kind: "choice",
              prompt: "Is 4 kept or dropped?",
              options: ["Kept", "Dropped"],
              answer: "Kept",
              check: { expr: "x % 3 != 0", expected: "True" },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: 0 }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Transform 4 into 40 and add it to `out`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: 0 }] },
                  { name: "out", cells: [40], pointers: [], highlight: [0] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Visit the next cell: `x` is 9.",
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: 1 }] },
                  { name: "out", cells: [40], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "9 % 3 is 0, so 9 is dropped.",
            result: { expr: "x % 3 != 0", value: false },
            ask: {
              kind: "choice",
              prompt: "Is 9 kept or dropped?",
              options: ["Kept", "Dropped"],
              answer: "Dropped",
              check: { expr: "x % 3 != 0", expected: "False" },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: 1 }] },
                  { name: "out", cells: [40], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Visit the next cell: `x` is 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: 2 }] },
                  { name: "out", cells: [40], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "5 passes the filter.",
            result: { expr: "x % 3 != 0", value: true },
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: 2 }] },
                  { name: "out", cells: [40], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Transform 5 into 50 and add it to `out`.",
            ask: {
              kind: "value",
              prompt: "What is `out` now?",
              answer: "[40, 50]",
              check: { expr: "out", expected: "[40, 50]" },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: 2 }] },
                  { name: "out", cells: [40, 50], pointers: [], highlight: [1] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Visit the last cell: `x` is 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: 3 }] },
                  { name: "out", cells: [40, 50], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "6 % 3 is 0, so 6 is dropped.",
            result: { expr: "x % 3 != 0", value: false },
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: 3 }] },
                  { name: "out", cells: [40, 50], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "No cells are left, so the loop ends.",
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: null }] },
                  { name: "out", cells: [40, 50], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 6,
            caption:
              "Return `[40, 50]`, the list `[x * 10 for x in nums if x % 3 != 0]` would build.",
            returns: [40, 50],
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [4, 9, 5, 6], pointers: [{ name: "x", index: null }] },
                  { name: "out", cells: [40, 50], pointers: [] },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "nums = [3, 12]",
        program: "keep-and-scale",
        call: "keep_and_scale([3, 12])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start with an empty output list.",
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [3, 12], pointers: [{ name: "x", index: null }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Visit the first cell: `x` is 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [3, 12], pointers: [{ name: "x", index: 0 }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "3 % 3 is 0, so 3 is dropped.",
            result: { expr: "x % 3 != 0", value: false },
            ask: {
              kind: "choice",
              prompt: "Is 3 kept or dropped?",
              options: ["Kept", "Dropped"],
              answer: "Dropped",
              check: { expr: "x % 3 != 0", expected: "False" },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [3, 12], pointers: [{ name: "x", index: 0 }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Visit the next cell: `x` is 12.",
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [3, 12], pointers: [{ name: "x", index: 1 }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "12 % 3 is 0, so 12 is dropped too.",
            result: { expr: "x % 3 != 0", value: false },
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [3, 12], pointers: [{ name: "x", index: 1 }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "No cells are left, and nothing was kept.",
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [3, 12], pointers: [{ name: "x", index: null }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Return an empty list: a filter may keep nothing.",
            ask: {
              kind: "value",
              prompt: "How many cells does the result have?",
              answer: "0",
              check: { expr: "len(out)", expected: "0" },
            },
            returns: [],
            views: [
              {
                type: "sequence",
                arrays: [
                  { name: "nums", cells: [3, 12], pointers: [{ name: "x", index: null }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "four names, three ages",
        program: "adults",
        call: 'adults(["kit", "lou", "pam", "ned"], [17, 30, 18])',
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start with an empty output list.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "names",
                    cells: ["kit", "lou", "pam", "ned"],
                    pointers: [{ name: "name", index: null }],
                  },
                  { name: "ages", cells: [17, 30, 18], pointers: [{ name: "age", index: null }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`zip` gives the first pair: `kit` and 17.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "names",
                    cells: ["kit", "lou", "pam", "ned"],
                    pointers: [{ name: "name", index: 0 }],
                  },
                  { name: "ages", cells: [17, 30, 18], pointers: [{ name: "age", index: 0 }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "17 is under 18, so `kit` is dropped.",
            result: { expr: "age >= 18", value: false },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "names",
                    cells: ["kit", "lou", "pam", "ned"],
                    pointers: [{ name: "name", index: 0 }],
                  },
                  { name: "ages", cells: [17, 30, 18], pointers: [{ name: "age", index: 0 }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`zip` gives the next pair: `lou` and 30.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "names",
                    cells: ["kit", "lou", "pam", "ned"],
                    pointers: [{ name: "name", index: 1 }],
                  },
                  { name: "ages", cells: [17, 30, 18], pointers: [{ name: "age", index: 1 }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "30 passes the filter.",
            result: { expr: "age >= 18", value: true },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "names",
                    cells: ["kit", "lou", "pam", "ned"],
                    pointers: [{ name: "name", index: 1 }],
                  },
                  { name: "ages", cells: [17, 30, 18], pointers: [{ name: "age", index: 1 }] },
                  { name: "out", cells: [], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Add `lou` to `out`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "names",
                    cells: ["kit", "lou", "pam", "ned"],
                    pointers: [{ name: "name", index: 1 }],
                  },
                  { name: "ages", cells: [17, 30, 18], pointers: [{ name: "age", index: 1 }] },
                  { name: "out", cells: ["lou"], pointers: [], highlight: [0] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`zip` gives the next pair: `pam` and 18.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "names",
                    cells: ["kit", "lou", "pam", "ned"],
                    pointers: [{ name: "name", index: 2 }],
                  },
                  { name: "ages", cells: [17, 30, 18], pointers: [{ name: "age", index: 2 }] },
                  { name: "out", cells: ["lou"], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "18 passes, because the test is `>=`.",
            result: { expr: "age >= 18", value: true },
            ask: {
              kind: "choice",
              prompt: "Is `pam` kept or dropped?",
              options: ["Kept", "Dropped"],
              answer: "Kept",
              check: { expr: "age >= 18", expected: "True" },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "names",
                    cells: ["kit", "lou", "pam", "ned"],
                    pointers: [{ name: "name", index: 2 }],
                  },
                  { name: "ages", cells: [17, 30, 18], pointers: [{ name: "age", index: 2 }] },
                  { name: "out", cells: ["lou"], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Add `pam` to `out`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "names",
                    cells: ["kit", "lou", "pam", "ned"],
                    pointers: [{ name: "name", index: 2 }],
                  },
                  { name: "ages", cells: [17, 30, 18], pointers: [{ name: "age", index: 2 }] },
                  { name: "out", cells: ["lou", "pam"], pointers: [], highlight: [1] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`ages` has run out, so `zip` stops and `ned` is never paired.",
            ask: {
              kind: "choice",
              prompt: "Does the loop get a turn for `ned`?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "loop_index(3) is None", expected: "True" },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "names",
                    cells: ["kit", "lou", "pam", "ned"],
                    pointers: [{ name: "name", index: null }],
                  },
                  { name: "ages", cells: [17, 30, 18], pointers: [{ name: "age", index: null }] },
                  { name: "out", cells: ["lou", "pam"], pointers: [] },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Return `['lou', 'pam']`.",
            returns: ["lou", "pam"],
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "names",
                    cells: ["kit", "lou", "pam", "ned"],
                    pointers: [{ name: "name", index: null }],
                  },
                  { name: "ages", cells: [17, 30, 18], pointers: [{ name: "age", index: null }] },
                  { name: "out", cells: ["lou", "pam"], pointers: [] },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  problems: [],

  exercises: [
    {
      id: "squares-of-evens",
      kind: "code",
      title: "squares_of_evens(nums)",
      subskills: ["comprehensions"],
      statement: [
        "Write `squares_of_evens(nums)`, which returns the squares of the even numbers in `nums`, in the order they appear, as one list comprehension. `append` is not allowed.",
      ],
      starter: py`
        def squares_of_evens(nums):
            pass
      `,
      forbidden: ["append"],
      tests: [
        { call: "squares_of_evens([1, 2, 3, 4])", expected: "[4, 16]" },
        { call: "squares_of_evens([])", expected: "[]" },
        { call: "squares_of_evens([-2, 0, 5])", expected: "[4, 0]" },
        { call: "squares_of_evens([6, 6])", expected: "[36, 36]" },
        { call: "squares_of_evens([1, 3, 2])", expected: "[4]" },
      ],
      reference: py`
        def squares_of_evens(nums):
            return [n * n for n in nums if n % 2 == 0]
      `,
      wrong: [
        {
          why: "Builds a set, so a repeated square appears once and the result is not a list.",
          code: py`
            def squares_of_evens(nums):
                return {n * n for n in nums if n % 2 == 0}
          `,
        },
        {
          why: "Tests the position instead of the number, so it squares the items at even indices.",
          code: py`
            def squares_of_evens(nums):
                return [n * n for i, n in enumerate(nums) if i % 2 == 0]
          `,
        },
      ],
    },
    {
      id: "top-three",
      kind: "code",
      title: "top_three(scores)",
      subskills: ["sort-key"],
      statement: [
        "In a card game the best hand is the one closest to 21 points, whether it is over or under. `scores` maps each player's name to the points in their hand.",
        "Write `top_three(scores)`, which returns the names of the three players closest to 21, the closest first. When two players are equally close, the one with more points comes first. Players with the same points come in alphabetical order. With fewer than three players, return them all. `abs(x)` gives `x` without its minus sign.",
      ],
      starter: py`
        def top_three(scores):
            pass
      `,
      tests: [
        {
          call: "top_three({'ola': 19, 'kim': 24, 'raj': 20, 'ana': 13})",
          expected: "['raj', 'ola', 'kim']",
        },
        { call: "top_three({'al': 18, 'zed': 24})", expected: "['zed', 'al']" },
        { call: "top_three({})", expected: "[]" },
        {
          call: "top_three({'zed': 17, 'amy': 17, 'bo': 17, 'cy': 17})",
          expected: "['amy', 'bo', 'cy']",
        },
        {
          call: "top_three({'uma': 22, 'eli': 20, 'dot': 22, 'fay': 21})",
          expected: "['fay', 'dot', 'uma']",
        },
      ],
      reference: py`
        def top_three(scores):
            return sorted(scores, key=lambda n: (abs(scores[n] - 21), -scores[n], n))[:3]
      `,
      alsoAccepted: [
        py`
          def top_three(scores):
              names = sorted(scores)
              names.sort(key=lambda n: scores[n], reverse=True)
              names.sort(key=lambda n: abs(scores[n] - 21))
              return names[:3]
        `,
      ],
      wrong: [
        {
          why: "Puts the most points first, so a hand of 24 beats a hand of 20, which is closer to 21.",
          code: py`
            def top_three(scores):
                return sorted(scores, key=lambda n: (-scores[n], n))[:3]
          `,
        },
        {
          why: "Leaves the points out of the key, so 18 and 24, which are equally close, come in alphabetical order.",
          code: py`
            def top_three(scores):
                return sorted(scores, key=lambda n: (abs(scores[n] - 21), n))[:3]
          `,
        },
        {
          why: "Leaves the name out of the key, so players with the same points stay in the dictionary's order: `zed` comes first.",
          code: py`
            def top_three(scores):
                return sorted(scores, key=lambda n: (abs(scores[n] - 21), -scores[n]))[:3]
          `,
        },
        {
          why: "Sorts by `scores[n] - 21` with its sign, so the hands furthest under 21 come first.",
          code: py`
            def top_three(scores):
                return sorted(scores, key=lambda n: (scores[n] - 21, n))[:3]
          `,
        },
      ],
    },
    {
      id: "all-unique",
      kind: "code",
      title: "all_unique(items)",
      subskills: ["reducers", "comprehensions"],
      statement: [
        "Write `all_unique(items)`, which returns `True` when no value appears twice in `items` and `False` otherwise. The items are numbers or strings.",
        "Write the body as one line, a single `return`.",
      ],
      starter: py`
        def all_unique(items):
            pass
      `,
      tests: [
        { call: "all_unique([1, 2, 3])", expected: "True" },
        { call: "all_unique([1, 2, 1])", expected: "False" },
        { call: "all_unique([])", expected: "True" },
        { call: "all_unique(['a', 'b', 'a'])", expected: "False" },
        { call: "all_unique([5, 5])", expected: "False" },
      ],
      reference: py`
        def all_unique(items):
            return len(set(items)) == len(items)
      `,
      alsoAccepted: [
        py`
          def all_unique(items):
              return all(items.count(x) == 1 for x in items)
        `,
      ],
      wrong: [
        {
          why: "Compares only neighbours, so a repeat with something between its two copies is missed.",
          code: py`
            def all_unique(items):
                return all(a != b for a, b in zip(items, items[1:]))
          `,
        },
        {
          why: "Asks whether any value repeats, which is the opposite question.",
          code: py`
            def all_unique(items):
                return any(items.count(x) > 1 for x in items)
          `,
        },
      ],
    },
  ],

  defence: [
    '"Read your comprehension back to me as a loop, in order."',
    '"What does your key return for one item, and how are ties broken?"',
    '"Does your code still work on an empty input? What does each built-in you used give then?"',
    '"Where would a plain loop be clearer than what you wrote?"',
  ],
} satisfies SubconceptInput;
