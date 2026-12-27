// DSA-G2.1 Hash Tracking: worked example 1 of CURRICULUM.md, the template for DSA subconcepts.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.arrays.hash-tracking",
  code: "DSA-G2.1",
  track: "dsa",
  tier: "gold",
  subtier: 1,
  pattern: "Arrays",
  name: "Hash Tracking",
  summary:
    "Keep the values already seen in a set, so each membership check costs O(1) on average instead of a scan.",
  buildsOn: [
    "dsa.lookup-structures.dictionaries-and-sets",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: [
    "dsa.arrays.frequency-counting",
    "dsa.arrays.complement-and-index-lookup",
    "dsa.grids.grid-flood-fill",
    "dsa.linked-lists.fast-and-slow-pointers",
    "dsa.tries.prefix-trees",
  ],

  triggers: [
    "seen before",
    "contains a duplicate",
    "appears in both",
    "distinct",
    "is it in the list",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: 'A set stores values so that the question "is x in here" is answered without looking at the other values. Python computes a hash of x, goes to the place that hash points to, and checks only there. That makes `x in some_set` O(1) on average, where `x in some_list` is O(n). The price is O(n) extra memory and the rule that elements must be hashable, so numbers, strings and tuples can go in a set and lists cannot.',
      },
      {
        kind: "text",
        text: "Hash tracking is one loop with one set. Walk the input once. For each element, first ask whether it is already in the set, then add it. The set always holds exactly the elements that came before the current one: walking `[10, 30, 10]`, the set is `{10, 30}` when the second 10 is checked.",
      },
      {
        kind: "text",
        text: "For two collections, build a set from one and walk the other. Python's `&`, `|` and `-` on sets do this in one expression: `{1, 2} | {2, 6}` is `{1, 2, 6}`.",
      },
      {
        kind: "text",
        text: "A set knows whether a value was seen. It does not know how many times or where. When the question needs a count or a position, the structure becomes a dictionary, which is the next two subconcepts.",
      },
    ],
    links: [],
    references: [
      {
        title: "Python tutorial: Data Structures",
        url: "https://docs.python.org/3/tutorial/datastructures.html",
        note: "the section on sets",
      },
    ],
  },

  rubric: {
    subskills: [
      {
        id: "trigger",
        title: "Trigger",
        statement: "Hear the trigger and name a set before writing code.",
        opening:
          '"Order numbers arrive one by one, and you must report the first one that has come up before. What do you reach for, and which words told you?"',
        level4:
          '"A set. Has it come up before means have I seen this value before, asked once for each order, and that is a membership question. I need only yes or no for each order, not how many times, so a set is enough and I do not need a dictionary. I stop at the first hit, so the cost is at most one pass, O(n). If the orders came sorted I would compare neighbours and use no extra memory."',
        belowLevel4:
          "The player names a set but cannot say which words pointed to it, or reaches for a nested loop first.",
      },
      {
        id: "membership-cost",
        title: "Why O(1)",
        statement: "Explain why a set answers membership in O(1) on average and a list takes O(n).",
        opening: '"Why is `x in seen` fast when `seen` is a set and slow when it is a list?"',
        level4:
          '"A list compares x with each element in turn, so it is O(n). A set hashes x and looks only in the place the hash points to, so it is O(1) on average. The elements have to be hashable, so numbers, strings and tuples work and lists do not. The whole scan is O(n) time and O(n) extra space, against O(n squared) for comparing every pair."',
        belowLevel4:
          'The player says "sets are faster" with no mechanism, or leaves out the space cost.',
      },
      {
        id: "check-before-add",
        title: "Check before add",
        statement: "Write the seen-set scan with the check before the add.",
        opening: '"Say the loop out loud. Does the order of the two steps inside it matter?"',
        level4:
          '"For each x, if x is in the set I return True, otherwise I add it, and after the loop I return False. The check has to come first. If I add first, x is always in the set when I check, so I would return True on the very first element. I return as soon as I find a repeat, so I may not read the whole input."',
        belowLevel4: "The player cannot say what goes wrong when the steps are swapped.",
        followUps: [
          {
            when: "The player says the order of the two steps does not matter.",
            ask: '"Run your version by hand on a list with one element. What does it return?"',
          },
        ],
      },
      {
        id: "two-collections",
        title: "Two collections",
        statement: "Answer two-collection questions with set operations and a deduplicated result.",
        opening:
          '"Two lists of ids, each with repeats. Return the ids that are in exactly one of the lists, each once."',
        level4:
          '"I build a set from each list, which drops the repeats. The ids in exactly one list are the symmetric difference, `set(a) ^ set(b)`, the same as `(set(a) - set(b)) | (set(b) - set(a))`. It is O(len(a) + len(b)) time and space. An id that appears three times in one list and once in the other is in both, so it is left out. If the answer had to keep input order, I would walk each list, test against the other list\'s set, and keep a third set so nothing is reported twice."',
        belowLevel4: "The result contains repeats, or the player uses a nested loop.",
      },
      {
        id: "alternatives",
        title: "Alternatives",
        statement:
          "Compare the set solution with sorting and with brute force for given constraints.",
        opening: '"When would you not use a set for the duplicate question?"',
        level4:
          '"If memory is tight, I sort and compare neighbours, which is O(n log n) time but reorders the input. Python\'s `sort` works in place, yet while merging it may borrow room for up to n / 2 references, so its extra space is O(n) at worst, still several times less than a set of the same values; a heapsort would need only O(1). If the input is already sorted, comparing neighbours is O(n) with no extra space. If n is tiny the nested loop is fine. If the elements are lists I turn them into tuples first, because lists cannot be hashed."',
        belowLevel4:
          "The player knows one solution only, or cannot give the costs of the alternative.",
      },
      {
        id: "set-limits",
        title: "Limits of a set",
        statement: "Say when a set is not enough: counts or positions need a dictionary.",
        opening: '"What can a set not tell you?"',
        level4:
          '"It cannot tell me how many times a value appeared or where it was. If the question says most frequent, or more than twice, I need a dictionary of counts. If it says return the indices, or within k positions, I need a dictionary from value to index. A set also has no order, so if the answer must come out in input order I walk the input and use the set only for the test."',
        belowLevel4: "The player tries to stretch a set to a counting or an index question.",
      },
    ],
  },

  drills: [
    {
      id: "first-repeat",
      type: "trace",
      title: "first_repeat on [4, 7, 1, 7, 4]",
      subskills: ["check-before-add"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def first_repeat(nums):
            seen = set()
            for i, x in enumerate(nums):
                if x in seen:
                    return i
                seen.add(x)
            return -1

        print(first_repeat([4, 7, 1, 7, 4]))
      `,
      checkpoints: [
        {
          question: "What is in `seen` when `i` is 2, before the check?",
          answer: "`{4, 7}`",
          check: {
            kind: "value",
            expr: "seen",
            expected: "{4, 7}",
            at: { line: 4, when: "i == 2" },
          },
        },
        {
          question: "What is printed?",
          answer: "`3`",
          check: { kind: "stdout", expected: "3\n" },
        },
        {
          question: "What is in `seen` when the function returns?",
          answer: "`{4, 7, 1}`",
          check: { kind: "value", expr: "seen", expected: "{4, 7, 1}", at: { line: 5 } },
        },
        {
          question: "Is the last element ever read?",
          answer: "No, the function returns at index 3.",
          check: { kind: "value", expr: "i", expected: "3", accept: ["False"], at: { line: 5 } },
        },
      ],
    },
    {
      id: "set-operations",
      type: "predict",
      title: "Set operations on two lists",
      subskills: ["two-collections"],
      prompt: ["Give the output without running the code."],
      program: py`
        a = [1, 2, 2, 3]
        b = [2, 2, 3, 5]
        print(sorted(set(b) - set(a)))
        print(len(set(a + b)))
        print([x for x in b if x in set(a)])
      `,
      expected: { kind: "prints", stdout: "[5]\n4\n[2, 2, 3]\n" },
      explanation: [
        "`set(b) - set(a)` keeps the values of `b` that are not in `a`, each once.",
        "`a + b` has seven values but only four distinct ones: 1, 2, 3 and 5.",
        "The third line keeps the repeat because it walks `b` and only tests membership, so the result is not deduplicated.",
      ],
    },
    {
      id: "add-before-check",
      type: "predict",
      title: "has_dup with the add first",
      subskills: ["check-before-add"],
      prompt: ["Give the output without running the code."],
      program: py`
        def has_dup(nums):
            seen = set()
            for x in nums:
                seen.add(x)
                if x in seen:
                    return True
            return False

        print(has_dup([1, 2, 3]))
        print(has_dup([]))
      `,
      expected: { kind: "prints", stdout: "True\nFalse\n" },
      explanation: [
        "The add comes before the check, so the first element is always found.",
        "The fix is to swap the two statements inside the loop.",
      ],
    },
    {
      id: "missing",
      type: "implement",
      title: "missing(expected, got)",
      subskills: ["two-collections"],
      prompt: [
        "A stocktake lists the item codes that should be on the shelf, `expected`, and the codes that were scanned, `got`. Either list may repeat a code.",
        "Write `missing(expected, got)`, which returns a sorted list of the codes in `expected` that were never scanned, each code once, in O(len(expected) + len(got)) time on average apart from the final sort.",
      ],
      starter: py`
        def missing(expected, got):
            pass
      `,
      tests: [
        { call: "missing([4, 9, 5, 4], [9, 8])", expected: "[4, 5]" },
        { call: "missing([], [1])", expected: "[]" },
        { call: "missing([2, 2], [])", expected: "[2]" },
        { call: "missing([3, 1], [1, 3, 3])", expected: "[]" },
      ],
      reference: py`
        def missing(expected, got):
            scanned = set(got)
            out = set()
            for code in expected:
                if code not in scanned:
                    out.add(code)
            return sorted(out)
      `,
      alsoAccepted: [
        py`
          def missing(expected, got):
              return sorted(set(expected) - set(got))
        `,
      ],
      wrong: [
        {
          why: "Collects the codes in a list, so a code repeated in `expected` is reported more than once.",
          code: py`
            def missing(expected, got):
                scanned = set(got)
                out = []
                for code in expected:
                    if code not in scanned:
                        out.append(code)
                return sorted(out)
          `,
        },
        {
          why: "Subtracts the wrong way round, so it returns the scanned codes nobody expected.",
          code: py`
            def missing(expected, got):
                return sorted(set(got) - set(expected))
          `,
        },
        {
          why: "Returns the set itself, which is not a sorted list and never equals one.",
          code: py`
            def missing(expected, got):
                return set(expected) - set(got)
          `,
        },
      ],
    },
    {
      id: "set-of-lists",
      type: "predict",
      title: "A set of lists",
      subskills: ["membership-cost", "alternatives"],
      prompt: ["Give the output without running the code."],
      program: py`
        seen = set()
        for pair in [[1, 2], [1, 2]]:
            seen.add(pair)
        print(len(seen))
      `,
      expected: { kind: "raises", exception: "TypeError", stdout: "" },
      explanation: [
        "Nothing is printed, because the first `add` raises `TypeError`.",
        "A list is mutable, so it cannot be hashed and cannot be an element of a set.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints `1`.",
          line: 3,
          replacement: "seen.add(tuple(pair))",
          expected: { kind: "prints", stdout: "1\n" },
        },
      ],
    },
    {
      id: "unique-in-order",
      type: "trace",
      title: "unique_in_order and its cost",
      subskills: ["membership-cost", "set-limits"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def unique_in_order(nums):
            out = []
            for x in nums:
                if x not in out:
                    out.append(x)
            return out

        print(unique_in_order([3, 1, 3, 2, 1]))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[3, 1, 2]`",
          check: { kind: "stdout", expected: "[3, 1, 2]\n" },
        },
        {
          question: "Which line makes this O(n squared)?",
          answer: "`if x not in out`, because `out` is a list.",
          check: { kind: "judged" },
        },
        {
          question: "How do you fix it and keep the output order?",
          answer:
            "Keep a set beside the list: test `x not in seen`, then append to `out` and add to `seen`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "steps-until-repeat",
      type: "trace",
      title: "steps_until_repeat(19)",
      subskills: ["check-before-add"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def steps_until_repeat(n):
            seen = set()
            while n not in seen:
                seen.add(n)
                n = sum(int(d) ** 2 for d in str(n))
            return n, len(seen)

        print(steps_until_repeat(19))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`(1, 5)`",
          check: { kind: "stdout", expected: "(1, 5)\n" },
        },
        {
          question: "Which values does `n` take, in order, each time the loop condition is tested?",
          answer: "19, 82, 68, 100 and 1, and then 1 again.",
          check: {
            kind: "value",
            expr: "n",
            expected: "[19, 82, 68, 100, 1, 1]",
            at: { line: 3, hit: "all" },
          },
        },
        {
          question: "How many values does `seen` hold when 1 repeats?",
          answer: "Five.",
          check: { kind: "value", expr: "len(seen)", expected: "5", at: { line: 6 } },
        },
      ],
    },
    {
      id: "list-scan-cost",
      type: "trace",
      title: "has_repeat with a list of earlier values",
      subskills: ["membership-cost"],
      prompt: [
        "Trace the program by hand and answer each question.",
        "`earlier` is a list, so each membership test is written out as a loop.",
      ],
      tag: "trace:single-function",
      program: py`
        def has_repeat(nums):
            earlier = []
            for x in nums:
                for y in earlier:
                    if y == x:
                        return True
                earlier.append(x)
            return False

        print(has_repeat([8, 3, 6, 1, 5]))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`False`",
          check: { kind: "stdout", expected: "False\n" },
        },
        {
          question: "How many times does the comparison `y == x` on line 5 run?",
          answer: "10: 0 + 1 + 2 + 3 + 4, one for each earlier value at each step.",
          check: { kind: "runs", line: 5, expected: 10 },
        },
        {
          question:
            "For n values that are all different, how many comparisons is that, and what is the cost in Big-O?",
          answer:
            "0 + 1 + ... + (n - 1), which is n(n - 1) / 2, so O(n squared). A list answers each membership test by looking at every earlier value.",
          check: { kind: "judged" },
        },
        {
          question:
            "With `earlier` as a set, how many membership tests run for n values that are all different?",
          answer:
            "n, one per value (5 for this list). Each is O(1) on average, so the scan is O(n).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "sort-then-neighbours",
      type: "trace",
      title: "has_repeat_sorted on a caller's list",
      subskills: ["alternatives"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def has_repeat_sorted(nums):
            nums.sort()
            for i in range(1, len(nums)):
                if nums[i] == nums[i - 1]:
                    return True
            return False

        data = [6, 2, 9, 2, 4]
        print(has_repeat_sorted(data))
        print(data)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`True`, then `[2, 2, 4, 6, 9]`.",
          check: { kind: "stdout", expected: "True\n[2, 2, 4, 6, 9]\n" },
        },
        {
          question: "How many times does the comparison on line 4 run?",
          answer: "Once: after the sort the two 2s are neighbours at indices 0 and 1.",
          check: { kind: "runs", line: 4, expected: 1 },
        },
        {
          question: "What does the caller lose by using this function, compared with a seen set?",
          answer:
            "The order of `data`: `sort` works in place, so the caller's list comes back sorted.",
          check: { kind: "judged" },
        },
        {
          question: "Give each approach's time, and say when you would pick this one.",
          answer:
            "Sorting is O(n log n) and the seen set is O(n). Pick sorting when memory is tight and reordering the input is allowed.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "exactly-twice",
      type: "predict",
      title: "Names that came back",
      subskills: ["set-limits"],
      prompt: [
        "The program is meant to print the names that appear exactly twice.",
        "Give the output without running the code.",
      ],
      program: py`
        votes = ["kim", "ola", "kim", "raj", "kim", "ola"]
        seen = set()
        again = set()
        for v in votes:
            if v in seen:
                again.add(v)
            seen.add(v)
        print(sorted(again))
        print(len(seen))
      `,
      expected: { kind: "prints", stdout: "['kim', 'ola']\n3\n" },
      explanation: [
        "`again` holds every name seen at least twice, so `kim`, which appears three times, is in it too.",
        "A set records only whether a name was seen. Telling two from three needs a count per name, a dictionary, which DSA-G2.2 covers.",
      ],
    },
    {
      id: "name-the-trigger",
      type: "trigger",
      title: "Eight unlabelled statements",
      subskills: ["trigger", "set-limits"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A turnstile logs badge numbers in the order they pass. Stop the queue at the first badge the turnstile has seen before.",
          answer: "Hash tracking",
          subconcept: "dsa.arrays.hash-tracking",
          why: '"Seen before", asked once per scan, is a membership test against everything that came earlier.',
        },
        {
          text: "Two clubs each send a list of member numbers. Say how many people appear in both lists.",
          answer: "Hash tracking",
          subconcept: "dsa.arrays.hash-tracking",
          why: '"Appear in both lists" is set intersection, and "how many people" counts distinct members.',
        },
        {
          text: "A procedure keeps replacing a number with the sum of the squares of its digits. Say whether it ever produces a number it has produced before.",
          answer: "Hash tracking",
          subconcept: "dsa.arrays.hash-tracking",
          why: "A seen set over a generated sequence.",
        },
        {
          text: "A delivery form asks, thousands of times a day, whether a typed postcode is in the list of 3,000 postcodes the shop serves.",
          answer: "Hash tracking",
          subconcept: "dsa.arrays.hash-tracking",
          why: "The same membership question is asked many times against one collection, so build the set once.",
        },
        {
          text: "Prices are given sorted from low to high. Say whether a pair of them adds up to exactly 100.",
          answer: "Converging pointers",
          subconcept: "dsa.two-pointers.converging-pointers",
          why: '"Sorted" with "pair" is converging pointers, DSA-G3.1. A set works but ignores the order and spends memory.',
        },
        {
          text: "From a list of the day's sales, a shop wants the most common product.",
          answer: "Frequency counting",
          subconcept: "dsa.arrays.frequency-counting",
          why: '"Most common" needs a count per product, DSA-G2.2.',
        },
        {
          text: "A till holds unsorted item prices. Return the indices of two items whose prices add up to the voucher value.",
          answer: "Complement and index lookup",
          subconcept: "dsa.arrays.complement-and-index-lookup",
          why: '"Return the indices" needs a dictionary from value to index, DSA-G2.3.',
        },
        {
          text: "A typing tutor wants the longest substring with no repeated key in a line of keystrokes.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"Longest substring with" is a variable-length window, DSA-D1.2, which keeps a set inside it.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "input", type: "sequence" },
      { id: "seen", type: "mapping" },
    ],
    programs: [
      {
        id: "repeats",
        code: py`
          def repeats(nums):
              seen = set()
              count = 0
              for x in nums:
                  if x in seen:
                      count += 1
                  seen.add(x)
              return count
        `,
        bind: [
          {
            type: "sequence",
            arrays: [{ expr: "nums", pointers: [{ name: "x", expr: "loop_index(4)" }] }],
            vars: [{ name: "count", expr: "count" }],
          },
          { type: "mapping", tables: [{ kind: "set", expr: "seen" }] },
        ],
      },
      {
        id: "shared-count",
        code: py`
          def shared_count(a, b):
              seen, shared = set(), set()
              for x in a:
                  seen.add(x)
              for x in b:
                  if x in seen:
                      shared.add(x)
              return len(shared)
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              { expr: "a", pointers: [{ name: "x", expr: "loop_index(3)" }] },
              { expr: "b", pointers: [{ name: "x", expr: "loop_index(5)" }] },
            ],
          },
          {
            type: "mapping",
            tables: [
              { kind: "set", expr: "seen" },
              { kind: "set", expr: "shared" },
            ],
          },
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
        steps: [
          {
            line: 2,
            caption: "Create an empty set.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Start the count at 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Take 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "5 is not in the set.",
            result: {
              expr: "x in seen",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Add 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [5],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Take 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [5],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "2 is not in the set.",
            result: {
              expr: "x in seen",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [5],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Add 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Take the second 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "5 is already in the set.",
            result: {
              expr: "x in seen",
              value: true,
            },
            ask: {
              kind: "choice",
              prompt: "Is `x in seen` True or False?",
              options: ["True", "False"],
              answer: "True",
              check: {
                expr: "x in seen",
                expected: "True",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Count one repeat.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Adding 5 again leaves the set as it was.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Take 8.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "8 is not in the set.",
            result: {
              expr: "x in seen",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Add 8.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5, 8],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Take the second 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 4,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5, 8],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "2 is already in the set.",
            result: {
              expr: "x in seen",
              value: true,
            },
            ask: {
              kind: "value",
              prompt: "What will `count` be once this element is handled?",
              answer: "2",
              check: {
                expr: "count + 1",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 4,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5, 8],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Count a second repeat.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 4,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5, 8],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The set does not change.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 4,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5, 8],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "No elements are left, so the loop ends.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5, 8],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Return 2.",
            returns: 2,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 2, 5, 8, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [2, 5, 8],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "nums = [6, 1, 9]",
        program: "repeats",
        call: "repeats([6, 1, 9])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Create an empty set.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Start the count at 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Take 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "6 is not in the set.",
            result: {
              expr: "x in seen",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Add 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [6],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Take 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [6],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "1 is not in the set.",
            result: {
              expr: "x in seen",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [6],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Add 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [1, 6],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Take 9.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [1, 6],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "9 is not in the set.",
            result: {
              expr: "x in seen",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [1, 6],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Add 9.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [1, 6, 9],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "No elements are left, so the loop ends.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [1, 6, 9],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Return 0. No value came round twice.",
            returns: 0,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6, 1, 9],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "count",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [1, 6, 9],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "a = [7, 3, 7], b = [3, 3, 8]",
        program: "shared-count",
        call: "shared_count([7, 3, 7], [3, 3, 8])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Create both sets.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take 7 from `a`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Add 7 to `seen`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take 3 from `a`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Add 3 to `seen`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take the second 7.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "7 is already there, so `seen` does not change.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`a` is used up.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take 3 from `b`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "3 is in `seen`.",
            result: {
              expr: "x in seen",
              value: true,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Add 3 to `shared`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take the second 3 from `b`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "3 is in `seen` again.",
            result: {
              expr: "x in seen",
              value: true,
            },
            ask: {
              kind: "choice",
              prompt: "Does `len(shared)` grow on this step?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "x in shared",
                expected: "True",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "`shared` already holds 3, so it does not change.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take 8.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "8 is not in `seen`.",
            result: {
              expr: "x in seen",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`b` is used up.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Return 1: one distinct value is in both lists.",
            returns: 1,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "a",
                    cells: [7, 3, 7],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "b",
                    cells: [3, 3, 8],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "seen",
                    items: [3, 7],
                  },
                  {
                    kind: "set",
                    name: "shared",
                    items: [3],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 217,
      title: "Contains Duplicate",
      url: "https://leetcode.com/problems/contains-duplicate/",
      difficulty: "easy",
      lists: ["NC"],
      reason: "The bare seen-set scan.",
    },
    {
      order: 2,
      number: 349,
      title: "Intersection of Two Arrays",
      url: "https://leetcode.com/problems/intersection-of-two-arrays/",
      difficulty: "easy",
      lists: [],
      reason: "Two collections, with a deduplicated result.",
    },
    {
      order: 3,
      number: 128,
      title: "Longest Consecutive Sequence",
      url: "https://leetcode.com/problems/longest-consecutive-sequence/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Set membership in place of sorting, with a rule for where to start counting.",
    },
  ],

  defence: [
    '"Why a set and not a list or a dictionary?"',
    '"What is the time and space complexity, and what would it be without the set?"',
    '"Give me an input where your early return fires on the second element, and one where it never fires."',
    '"The interviewer now says you may not use extra memory. What changes?"',
  ],
} satisfies SubconceptInput;
