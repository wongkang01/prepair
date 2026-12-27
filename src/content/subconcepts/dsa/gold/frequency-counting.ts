// DSA-G2.2 Frequency Counting.
import { py, type SubconceptInput } from "../../../schema";

/**
 * The two views of a `first_single` step: the word with the counting and reading pointers, and the
 * count table with the row being read highlighted.
 */
function tally(
  word: string,
  count: number | null,
  read: number | null,
  entries: [string, number][],
  reading: string[] = [],
) {
  return [
    {
      type: "sequence" as const,
      arrays: [
        {
          name: "word",
          cells: [...word],
          pointers: [
            { name: "count", index: count },
            { name: "read", index: read },
          ],
          locked: true,
        },
      ],
    },
    {
      type: "mapping" as const,
      tables: [{ kind: "dict" as const, name: "counts", entries, highlight: reading }],
    },
  ];
}

const A = "sassafras";
const B = "noon";

export default {
  id: "dsa.arrays.frequency-counting",
  code: "DSA-G2.2",
  track: "dsa",
  tier: "gold",
  subtier: 1,
  pattern: "Arrays",
  name: "Frequency Counting",
  summary:
    "Build a table of how many times each value appears in one O(n) pass, then answer questions about counts by comparing tables or by walking the input again in order.",
  buildsOn: [
    "dsa.lookup-structures.dictionaries-and-sets",
    "dsa.arrays.hash-tracking",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: [
    "dsa.array-patterns.fixed-length-sliding-window",
    "dsa.array-patterns.heap-basics",
    "dsa.two-pointers-and-windows.variable-length-sliding-window",
    "dsa.prefix-sums.prefix-sum-with-a-hash-map",
    "dsa.heaps.heap-scheduling-and-k-way-merge",
  ],

  triggers: [
    "how many times",
    "anagram",
    "most common",
    "can be built from the letters of",
    "appears exactly once",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A count dictionary maps each value to the number of times it has appeared. One pass builds it: for each item x, `counts[x] = counts.get(x, 0) + 1`, where `get` supplies 0 the first time x turns up. `collections.Counter(items)` builds the same table in one call.",
      },
      {
        kind: "text",
        text: "Two collections hold the same items the same number of times exactly when their tables are equal. One can be built from the other when every count in the first is at most the matching count in the second. `Counter` subtraction keeps only counts that stay above zero: `Counter('abb') - Counter('bc')` is `Counter({'a': 1, 'b': 1})`.",
      },
      {
        kind: "text",
        text: "To find the first item, in input order, that has a given count, build the table in one pass, then walk the input again and read each item's count.",
      },
      {
        kind: "text",
        text: "When the keys are lowercase letters, a list of 26 counts can stand in for the dictionary. `ord(ch)` gives a character's code number, and a to z have consecutive codes, so `ord(ch) - ord('a')` is 0 for a and 25 for z.",
      },
      {
        kind: "text",
        text: "Building a table reads each item once, so it is O(n). Sorting two collections and comparing them also works, at a higher cost.",
      },
    ],
    links: [],
    references: [
      {
        title: "Python library: collections",
        url: "https://docs.python.org/3/library/collections.html",
        note: "the section on Counter objects",
      },
    ],
  },

  rubric: {
    subskills: [
      {
        id: "build-counts",
        title: "Build the counts",
        statement: "Build a count dictionary in one pass with `get` or `collections.Counter`.",
        opening:
          '"A bakery logs every loaf sold today as a list of names. Build a table of how many of each were sold, and tell me what changes if you use `Counter`."',
        level4:
          '"I start with an empty dictionary and walk the list once. For each name I set `counts[name] = counts.get(name, 0) + 1`; `get` gives 0 for a name I have not met, so there is no `KeyError`. That is O(n) time and O(k) space for k different loaves. `Counter(names)` does the same in one call, reads a missing name as 0 without adding it, and has `most_common`. A set would only say which loaves sold, not how many. An empty list gives an empty table."',
        belowLevel4:
          "The player writes `counts[x] += 1` and hits `KeyError`, or counts each value with `list.count` inside a loop.",
        followUps: [
          {
            when: "The player counts with `names.count(name)` for each name.",
            ask: '"How many items does that read for a list of n names, all different?"',
          },
        ],
      },
      {
        id: "compare-counts",
        title: "Compare two tables",
        statement:
          "Compare two count dictionaries to decide whether one collection can be formed from another.",
        opening:
          '"A sign-maker has a box of plastic letters. Can the box spell TOFFEE SHOP? How do you decide, and what do you report if it cannot?"',
        level4:
          '"I count the letters the sign needs and the letters in the box, then check each needed letter: the box must hold at least as many. Sets are not enough, because TOFFEE needs two Fs and two Es, and a box with one F passes a set test. `Counter(sign) - Counter(box)` is empty exactly when the box is enough, and anything left is what to buy. That is O(n + m) time. The space does not count as a letter, so I drop it first."',
        belowLevel4:
          "The player compares sets and misses repeated letters, or subtracts the tables the wrong way round.",
      },
      {
        id: "second-pass",
        title: "Second pass in order",
        statement:
          "Make a second pass over the input, in order, to find the first element with a given count.",
        opening:
          '"A queue of customer ids has repeats. Return the first id, in queue order, that occurs exactly seven times."',
        level4:
          '"Two passes. The first builds the counts. The second walks the queue from the front and returns the first id whose count is 7. I cannot decide during the first pass: when an id reaches 7, it may still reach 8 later, and the first id to reach 7 need not be the earliest one in the queue. Both passes are O(n), so O(n) time and O(k) space. If no id occurs exactly seven times I return `None`. Walking the dictionary instead gives first-seen order, which here is the same, but walking sorted keys would not be."',
        belowLevel4:
          "The player returns as soon as a count reaches the target during the first pass, or walks the table in sorted order.",
      },
      {
        id: "letter-array",
        title: "26 counts",
        statement:
          "Use a fixed array of 26 counts for lowercase letters and say when it beats a dictionary.",
        opening:
          '"Your input is a string of lowercase letters up to ten million long. Would you count with a dictionary or with a list of 26? What happens if a capital letter or a space gets in?"',
        level4:
          "\"A list of 26. The slot is `ord(ch) - ord('a')`, there is no hashing, the memory is fixed at 26 slots whatever the length, and comparing two tables is 26 steps. It is only safe for a to z. A space gives -65 and raises `IndexError`, and so do capitals A to F. Capitals G to Z give -26 to -7, which Python reads from the end of the list, so they silently count as other letters. With mixed input I lower-case first or use a dictionary, which takes any key.\"",
        belowLevel4:
          "The player cannot work out the slot for a letter, or does not know that a negative index is legal in Python.",
      },
      {
        id: "counting-cost",
        title: "Counting against sorting",
        statement: "Explain why counting is O(n) and sorting to compare is O(n log n).",
        opening:
          '"Two lists of 50,000 product codes each. To decide whether the first holds every code of the second at least as many times, would you sort both or count? Give both costs."',
        level4:
          '"Counting builds a table in one pass over each list, each update O(1) on average, then checks each distinct code once: O(n + m) time and O(k) extra space. Sorting both costs O(n log n + m log m), and then one walk along both, so it is slower but needs no table if I may sort in place. Removing each code from a list with `list.remove` would be O(n times m). I would count, unless memory is tight or the lists arrive sorted."',
        belowLevel4:
          'The player says "dictionaries are fast" with no count of operations, or thinks the sort is O(n).',
      },
    ],
  },

  drills: [
    {
      id: "pepper",
      type: "trace",
      title: 'letter_counts("pepper")',
      subskills: ["build-counts"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def letter_counts(word):
            counts = {}
            for ch in word:
                counts[ch] = counts.get(ch, 0) + 1
            return counts

        print(letter_counts("pepper"))
      `,
      checkpoints: [
        {
          question: "Give `counts` after each run of line 4.",
          answer:
            "`{'p': 1}`, `{'p': 1, 'e': 1}`, `{'p': 2, 'e': 1}`, `{'p': 3, 'e': 1}`, `{'p': 3, 'e': 2}`, `{'p': 3, 'e': 2, 'r': 1}`.",
          check: {
            kind: "value",
            expr: "dict(counts)",
            expected:
              "[{'p': 1}, {'p': 1, 'e': 1}, {'p': 2, 'e': 1}, {'p': 3, 'e': 1}, {'p': 3, 'e': 2}, {'p': 3, 'e': 2, 'r': 1}]",
            at: { line: 4, moment: "after", hit: "all" },
          },
        },
        {
          question: "On the step for the first `e`, what does `counts.get(ch, 0)` return?",
          answer: "0: `e` is not a key yet.",
          check: {
            kind: "value",
            expr: "counts.get(ch, 0)",
            expected: "0",
            at: { line: 4, when: "ch == 'e'", hit: 1 },
          },
        },
        {
          question: "What is printed?",
          answer: "`{'p': 3, 'e': 2, 'r': 1}`, with keys in the order they first appeared.",
          check: { kind: "stdout", expected: "{'p': 3, 'e': 2, 'r': 1}\n" },
        },
        {
          question: "If line 4 were `counts[ch] += 1`, what would happen on the first letter?",
          answer: "`KeyError`: `+=` reads `counts['p']` before any value has been stored.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "counter-compare",
      type: "predict",
      title: "Comparing Counters and sets",
      subskills: ["compare-counts"],
      prompt: [
        "`from collections import Counter` makes `Counter` available. `Counter(items)` is a count dictionary built in one call, and `dict(...)` turns one into a plain dictionary.",
        "Give the output without running the code.",
      ],
      program: py`
        from collections import Counter

        a = ["tea", "jam", "tea", "bun"]
        b = ["bun", "tea", "jam", "tea"]
        c = ["tea", "jam", "bun", "bun"]
        print(Counter(a) == Counter(b))
        print(Counter(a) == Counter(c))
        print(set(a) == set(c))
        print(dict(Counter("letters") - Counter("settle")))
        print(dict(Counter("settle") - Counter("letters")))
      `,
      expected: { kind: "prints", stdout: "True\nFalse\nTrue\n{'r': 1}\n{}\n" },
      explanation: [
        "`a` and `b` hold the same items the same number of times in a different order, so their tables are equal.",
        "`c` has two buns and one tea, `a` the other way round. The sets are equal because a set forgets how many times each item appeared.",
        '"letters" has one more `r` than "settle" and no fewer of anything else, so only `r` survives the subtraction.',
        'Every count of "settle" is at most the matching count of "letters", so every result is zero or below and is dropped: "settle" can be built from the letters of "letters".',
      ],
    },
    {
      id: "tally-votes",
      type: "implement",
      title: "tally(votes)",
      subskills: ["build-counts"],
      prompt: [
        "Write `tally(votes)`, which returns a dictionary from each name to the number of votes it got. `votes` may be a list or an iterator, which can be read only once, so make a single pass.",
        "Build the dictionary yourself: you may not use `Counter` or `count`.",
      ],
      starter: py`
        def tally(votes):
            pass
      `,
      forbidden: ["Counter", "count"],
      tests: [
        { call: 'tally(["kim", "ola", "kim"])', expected: '{"kim": 2, "ola": 1}' },
        { call: "tally([])", expected: "{}" },
        { call: 'tally(["raj"] * 5)', expected: '{"raj": 5}' },
        { call: "tally([3, 3, 3, 1])", expected: "{3: 3, 1: 1}" },
        {
          setup: 'votes = iter(["x", "y", "x", "x"])',
          call: "tally(votes)",
          expected: '{"x": 3, "y": 1}',
        },
      ],
      reference: py`
        def tally(votes):
            counts = {}
            for v in votes:
                counts[v] = counts.get(v, 0) + 1
            return counts
      `,
      alsoAccepted: [
        py`
          def tally(votes):
              counts = {}
              for v in votes:
                  if v in counts:
                      counts[v] += 1
                  else:
                      counts[v] = 1
              return counts
        `,
      ],
      wrong: [
        {
          why: "Writes `counts[v] += 1` without a starting value, so the first vote raises `KeyError`.",
          code: py`
            def tally(votes):
                counts = {}
                for v in votes:
                    counts[v] += 1
                return counts
          `,
        },
        {
          why: "Sets each count to 1 instead of adding 1, so a repeat vote is lost.",
          code: py`
            def tally(votes):
                counts = {}
                for v in votes:
                    counts[v] = 1
                return counts
          `,
        },
        {
          why: "Makes two passes, one to create the keys and one to count. On an iterator the second pass sees nothing, so every count stays 0.",
          code: py`
            def tally(votes):
                counts = {}
                for v in votes:
                    counts[v] = 0
                for v in votes:
                    counts[v] += 1
                return counts
          `,
        },
      ],
    },
    {
      id: "first-plate",
      type: "trace",
      title: "The first plate seen exactly k times",
      subskills: ["second-pass"],
      prompt: [
        "A car park barrier logs number plates as cars enter. `first_with_count` returns the index of the first entry, in log order, whose plate appears exactly `k` times in the whole log, or -1.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def first_with_count(plates, k):
            counts = {}
            for p in plates:
                counts[p] = counts.get(p, 0) + 1
            for i, p in enumerate(plates):
                if counts[p] == k:
                    return i
            return -1

        log = ["K7", "B2", "K7", "A9", "B2", "K7", "A9"]
        print(first_with_count(log, 2))
        print(first_with_count(log, 3))
        print(first_with_count(log, 1))
      `,
      checkpoints: [
        {
          question: "What is `counts` when the second loop starts?",
          answer: "`{'K7': 3, 'B2': 2, 'A9': 2}`",
          check: {
            kind: "value",
            expr: "counts",
            expected: "{'K7': 3, 'B2': 2, 'A9': 2}",
            at: { line: 5, hit: 1 },
          },
        },
        {
          question: "In the first call, how many times does the test on line 6 run?",
          answer: "2: index 0 holds K7, whose count is 3, and index 1 holds B2, whose count is 2.",
          check: { kind: "runs", line: 6, when: "k == 2", expected: 2 },
        },
        {
          question: "What is printed?",
          answer: "`1`, `0`, `-1`.",
          check: { kind: "stdout", expected: "1\n0\n-1\n" },
        },
        {
          question:
            "K7 is the first plate to be logged twice, at index 2. Why is it not the answer for `k = 2`?",
          answer:
            "It comes back a third time at index 5, so its final count is 3. A count is only final once the whole log has been read, which is why the answer needs a second pass.",
          check: { kind: "judged" },
        },
        {
          question: "What do the two passes cost together, in time?",
          answer: "O(n) each, so O(n) together.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "decide-too-early",
      type: "predict",
      title: "Two shortcuts that skip the second pass",
      subskills: ["second-pass"],
      prompt: [
        "Both functions are meant to return the first item, in list order, that appears exactly twice. Here that is `pear`.",
        "Give the output without running the code.",
      ],
      program: py`
        def one_pass(items):
            counts = {}
            for x in items:
                counts[x] = counts.get(x, 0) + 1
                if counts[x] == 2:
                    return x
            return None

        def by_sorted_keys(items):
            counts = {}
            for x in items:
                counts[x] = counts.get(x, 0) + 1
            for x in sorted(counts):
                if counts[x] == 2:
                    return x
            return None

        items = ["fig", "pear", "fig", "pear", "fig", "apple", "apple"]
        print(one_pass(items))
        print(by_sorted_keys(items))
      `,
      expected: { kind: "prints", stdout: "fig\napple\n" },
      explanation: [
        "`one_pass` returns `fig` at index 2, the moment its count reaches 2. It never learns that `fig` comes back at index 4.",
        "`by_sorted_keys` has the right counts but walks the keys alphabetically, so `apple` comes before `pear`.",
        "The answer needs complete counts and the input's own order, which is a second pass over `items`.",
      ],
      followUps: [
        {
          question: "Change one line of `by_sorted_keys` so that it returns `pear`.",
          line: 13,
          replacement: "for x in items:",
          expected: { kind: "prints", stdout: "fig\npear\n" },
        },
      ],
    },
    {
      id: "letter-slots",
      type: "trace",
      title: "Counting letters in a list of 26",
      subskills: ["letter-array"],
      prompt: [
        "`ord(ch)` gives a character's code number. The codes of a to z are consecutive: `ord('a')` is 97 and `ord('b')` is 98.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def letter_table(word):
            counts = [0] * 26
            for ch in word:
                counts[ord(ch) - ord("a")] += 1
            return counts

        t = letter_table("jazz")
        print(t[9], t[25], t[0], len(t))
      `,
      checkpoints: [
        {
          question: "Which slot does line 4 add to when `ch` is `'j'`?",
          answer: "9: `ord('j')` is 106, and 106 - 97 is 9.",
          check: {
            kind: "value",
            expr: "ord(ch) - ord('a')",
            expected: "9",
            at: { line: 4, when: "ch == 'j'" },
          },
        },
        {
          question: "What is printed?",
          answer: "`1 2 1 26`",
          check: { kind: "stdout", expected: "1 2 1 26\n" },
        },
        {
          question: "How many slots does `letter_table` use for a word 800,000 letters long?",
          answer: "Still 26. The extra space is fixed, O(1), however long the word is.",
          check: { kind: "judged" },
        },
        {
          question: "What does the list gain over a dictionary here, and what does it give up?",
          answer:
            "It needs no hashing and a fixed 26 slots, and two tables compare in 26 steps. It only works for the letters a to z; any other character lands in a wrong slot or raises `IndexError`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "capital-letter",
      type: "predict",
      title: "A capital letter in a 26-slot table",
      subskills: ["letter-array"],
      prompt: [
        "`ord('T')` is 84 and `ord('a')` is 97. A negative index counts from the end of a list, so `counts[-1]` is the last slot.",
        "Give the output without running the code.",
      ],
      program: py`
        counts = [0] * 26
        for ch in "Tab":
            counts[ord(ch) - ord("a")] += 1
        print(counts[0], counts[1], counts[19], counts[13])
      `,
      expected: { kind: "prints", stdout: "1 1 0 1\n" },
      explanation: [
        "`T` gives 84 - 97, which is -13. Slot -13 of a list of 26 is slot 13, the slot for `n`.",
        "So the `T` is counted as an `n`, the slot for `t` stays 0, and nothing raises an error.",
      ],
      followUps: [
        {
          question: "Change line 3 so that the `T` is counted as a `t`.",
          line: 3,
          replacement: 'counts[ord(ch.lower()) - ord("a")] += 1',
          expected: { kind: "prints", stdout: "1 1 1 0\n" },
        },
        {
          question: 'Keep the original line 3 and count `"Ta b"` instead. What happens?',
          line: 2,
          replacement: 'for ch in "Ta b":',
          expected: { kind: "raises", exception: "IndexError", stdout: "" },
        },
      ],
    },
    {
      id: "fill-order",
      type: "trace",
      title: "Can the stock fill the order?",
      subskills: ["counting-cost", "compare-counts"],
      prompt: [
        "A hardware shop checks whether its stock can fill an order: every item ordered must be in stock as many times as it is ordered.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def can_fill(order, stock):
            have = {}
            for item in stock:
                have[item] = have.get(item, 0) + 1
            for item in order:
                if have.get(item, 0) == 0:
                    return False
                have[item] -= 1
            return True

        stock = ["bolt", "nut", "bolt", "washer", "nut", "bolt"]
        print(can_fill(["nut", "bolt", "nut"], stock))
        print(can_fill(["washer", "washer", "bolt"], stock))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`True`, then `False`: there is only one washer.",
          check: { kind: "stdout", expected: "True\nFalse\n" },
        },
        {
          question: "How many times does line 4 run across both calls?",
          answer: "12: six stock items in each call.",
          check: { kind: "runs", line: 4, expected: 12 },
        },
        {
          question: "In the second call, how many times does the test on line 6 run?",
          answer: "2: the first washer is in stock, the second is not, and the function returns.",
          check: { kind: "runs", line: 6, when: "order[0] == 'washer'", expected: 2 },
        },
        {
          question:
            "For s stock items and r ordered items, at most how many turns do the two loops make together, and what is the Big-O time?",
          answer:
            "At most s + r turns, each with a fixed number of O(1) dictionary steps on average, so O(s + r).",
          check: { kind: "judged" },
        },
        {
          question:
            "Another version sorts both lists and then walks them side by side. What does it cost, and what would calling `stock.remove(item)` for each ordered item cost?",
          answer:
            "Sorting is O(s log s + r log r), which dominates the walk. `remove` scans the list each time, so r removals cost O(r times s).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "tiles-to-buy",
      type: "implement",
      title: "tiles_to_buy(word, rack)",
      subskills: ["compare-counts"],
      prompt: [
        "In a word game each tile carries one lowercase letter. Write `tiles_to_buy(word, rack)`, which returns a sorted list of the tiles the player still needs to spell `word` with the tiles in `rack`, one entry per missing tile.",
        "`Counter` is allowed.",
      ],
      starter: py`
        def tiles_to_buy(word, rack):
            pass
      `,
      tests: [
        { call: 'tiles_to_buy("banana", "nab")', expected: "['a', 'a', 'n']" },
        { call: 'tiles_to_buy("kayak", "kkayy")', expected: "['a']" },
        { call: 'tiles_to_buy("", "abc")', expected: "[]" },
        { call: 'tiles_to_buy("moon", "")', expected: "['m', 'n', 'o', 'o']" },
        { call: 'tiles_to_buy("abc", "cba")', expected: "[]" },
        { call: 'tiles_to_buy("noon", "on")', expected: "['n', 'o']" },
      ],
      reference: py`
        def tiles_to_buy(word, rack):
            have = {}
            for ch in rack:
                have[ch] = have.get(ch, 0) + 1
            need = []
            for ch in word:
                if have.get(ch, 0) > 0:
                    have[ch] -= 1
                else:
                    need.append(ch)
            return sorted(need)
      `,
      alsoAccepted: [
        py`
          from collections import Counter

          def tiles_to_buy(word, rack):
              return sorted((Counter(word) - Counter(rack)).elements())
        `,
      ],
      wrong: [
        {
          why: "Compares sets, so a letter the rack holds once counts as enough however many times the word needs it.",
          code: py`
            def tiles_to_buy(word, rack):
                return sorted(set(word) - set(rack))
          `,
        },
        {
          why: "Subtracts the tables the wrong way round, so it returns the spare tiles in the rack.",
          code: py`
            from collections import Counter

            def tiles_to_buy(word, rack):
                return sorted((Counter(rack) - Counter(word)).elements())
          `,
        },
        {
          why: "Lists each short letter once instead of once per missing tile.",
          code: py`
            from collections import Counter

            def tiles_to_buy(word, rack):
                return sorted(Counter(word) - Counter(rack))
          `,
        },
      ],
    },
    {
      id: "most-common",
      type: "predict",
      title: "most_common and a missing key",
      subskills: ["build-counts"],
      prompt: [
        "`c.most_common(1)` returns a list holding the most common item and its count, as a tuple.",
        "Give the output without running the code.",
      ],
      program: py`
        from collections import Counter

        rides = ["oak", "elm", "ash", "elm", "oak", "ivy"]
        c = Counter(rides)
        print(c.most_common(1))
        print(c["pine"])
        print(len(c))
      `,
      expected: { kind: "prints", stdout: "[('oak', 2)]\n0\n4\n" },
      explanation: [
        "`oak` and `elm` both have 2. `most_common` keeps items with equal counts in the order they were first seen, so `oak` wins the tie.",
        "Reading a key a `Counter` does not hold gives 0 instead of raising `KeyError`.",
        "Reading it does not add it, so `c` still has four keys.",
      ],
    },
    {
      id: "counts-or-membership",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["build-counts", "compare-counts"],
      prompt: [
        "Each statement is shown without a label.",
        "Decide whether it needs counts or only membership, then name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A radio station wants to know how many times each song was played this week.",
          answer: "Frequency counting",
          subconcept: "dsa.arrays.frequency-counting",
          why: '"How many times", for each song, is a count dictionary built in one pass.',
        },
        {
          text: "A word game deals six tiles and accepts any guess that is an anagram of all six.",
          answer: "Frequency counting",
          subconcept: "dsa.arrays.frequency-counting",
          why: '"Anagram" means the same letters the same number of times, so compare two count tables.',
        },
        {
          text: "From yesterday's till receipts, a café wants its most common order.",
          answer: "Frequency counting",
          subconcept: "dsa.arrays.frequency-counting",
          why: '"Most common" needs a count per order, then the largest.',
        },
        {
          text: "A child has a box of fridge-magnet letters and asks whether a birthday message can be built from the letters of the box.",
          answer: "Frequency counting",
          subconcept: "dsa.arrays.frequency-counting",
          why: '"Can be built from the letters of" compares counts: each letter of the message at most as often as the box holds it.',
        },
        {
          text: "A sensor resends a reading whenever the network drops it. Report the reading ids that appear exactly once in the log.",
          answer: "Frequency counting",
          subconcept: "dsa.arrays.frequency-counting",
          why: '"Appear exactly once" needs the full count of each id, then a pass to pick the ones with count 1.',
        },
        {
          text: "A sign-up form must check whether a new username is in the list of taken names.",
          answer: "Hash tracking",
          subconcept: "dsa.arrays.hash-tracking",
          why: '"Is in the list" needs yes or no, not a count, so a set is enough, DSA-G2.1.',
        },
        {
          text: "A batch of serial numbers is rejected if it contains a duplicate.",
          answer: "Hash tracking",
          subconcept: "dsa.arrays.hash-tracking",
          why: '"Contains a duplicate" stops at the first repeat and never needs to know how many, DSA-G2.1.',
        },
        {
          text: "A search page shows the 10 most frequent queries of the day.",
          answer: "Heaps and top K",
          accept: ["Frequency counting"],
          subconcept: "dsa.array-patterns.heap-basics",
          why: '"10 most frequent" counts first, then keeps the top k with a heap, DSA-P3.4.',
        },
        {
          text: "Return the indices of two parcels whose weights add up to the van's spare capacity.",
          answer: "Complement and index lookup",
          subconcept: "dsa.arrays.complement-and-index-lookup",
          why: '"Add up to" with "return the indices" maps each value to its index, DSA-G2.3, not to a count.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "word", type: "sequence" },
      { id: "counts", type: "mapping" },
    ],
    programs: [
      {
        id: "first-single",
        code: py`
          def first_single(word):
              counts = {}
              for ch in word:
                  counts[ch] = counts.get(ch, 0) + 1
              for i in range(len(word)):
                  if counts[word[i]] == 1:
                      return word[i]
              return None
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "word",
                pointers: [
                  { name: "count", expr: "loop_index(3)" },
                  { name: "read", expr: "i" },
                ],
              },
            ],
          },
          { type: "mapping", tables: [{ kind: "dict", expr: "counts" }] },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'word = "sassafras"',
        program: "first-single",
        call: 'first_single("sassafras")',
        lines: "selected",
        steps: [
          { line: 2, caption: "Start with an empty table.", views: tally(A, null, null, []) },
          {
            line: 4,
            caption: "First `s`: add it with count 1.",
            views: tally(A, 0, null, [["s", 1]]),
          },
          {
            line: 4,
            caption: "First `a`: count 1.",
            views: tally(A, 1, null, [
              ["s", 1],
              ["a", 1],
            ]),
          },
          {
            line: 4,
            caption: "Second `s`: 1 becomes 2.",
            views: tally(A, 2, null, [
              ["s", 2],
              ["a", 1],
            ]),
          },
          {
            line: 4,
            caption: "Third `s`: 3.",
            views: tally(A, 3, null, [
              ["s", 3],
              ["a", 1],
            ]),
          },
          {
            line: 4,
            caption: "Second `a`: 2.",
            views: tally(A, 4, null, [
              ["s", 3],
              ["a", 2],
            ]),
          },
          {
            line: 4,
            caption: "First `f`: count 1.",
            ask: {
              kind: "value",
              prompt: "What is the count of `f` after this step?",
              answer: "1",
              check: { expr: "counts['f']", expected: "1" },
            },
            views: tally(A, 5, null, [
              ["s", 3],
              ["a", 2],
              ["f", 1],
            ]),
          },
          {
            line: 4,
            caption: "First `r`: count 1.",
            views: tally(A, 6, null, [
              ["s", 3],
              ["a", 2],
              ["f", 1],
              ["r", 1],
            ]),
          },
          {
            line: 4,
            caption: "Third `a`: 3.",
            views: tally(A, 7, null, [
              ["s", 3],
              ["a", 3],
              ["f", 1],
              ["r", 1],
            ]),
          },
          {
            line: 4,
            caption: "Fourth `s`: 4. The table is complete.",
            views: tally(A, 8, null, [
              ["s", 4],
              ["a", 3],
              ["f", 1],
              ["r", 1],
            ]),
          },
          {
            line: 6,
            caption: "Read index 0: `s` has count 4.",
            result: { expr: "counts[word[i]] == 1", value: false },
            views: tally(
              A,
              null,
              0,
              [
                ["s", 4],
                ["a", 3],
                ["f", 1],
                ["r", 1],
              ],
              ["s"],
            ),
          },
          {
            line: 6,
            caption: "Index 1: `a` has 3.",
            result: { expr: "counts[word[i]] == 1", value: false },
            views: tally(
              A,
              null,
              1,
              [
                ["s", 4],
                ["a", 3],
                ["f", 1],
                ["r", 1],
              ],
              ["a"],
            ),
          },
          {
            line: 6,
            caption: "Index 2: `s` again, still 4.",
            result: { expr: "counts[word[i]] == 1", value: false },
            views: tally(
              A,
              null,
              2,
              [
                ["s", 4],
                ["a", 3],
                ["f", 1],
                ["r", 1],
              ],
              ["s"],
            ),
          },
          {
            line: 6,
            caption: "Index 3: `s`, 4.",
            result: { expr: "counts[word[i]] == 1", value: false },
            views: tally(
              A,
              null,
              3,
              [
                ["s", 4],
                ["a", 3],
                ["f", 1],
                ["r", 1],
              ],
              ["s"],
            ),
          },
          {
            line: 6,
            caption: "Index 4: `a`, 3.",
            result: { expr: "counts[word[i]] == 1", value: false },
            views: tally(
              A,
              null,
              4,
              [
                ["s", 4],
                ["a", 3],
                ["f", 1],
                ["r", 1],
              ],
              ["a"],
            ),
          },
          {
            line: 6,
            caption: "Index 5: `f` has count 1.",
            result: { expr: "counts[word[i]] == 1", value: true },
            ask: {
              kind: "choice",
              prompt: "Is the count of `f` exactly 1?",
              options: ["Yes", "No"],
              answer: "Yes",
              check: { expr: "counts[word[i]] == 1", expected: "True" },
            },
            views: tally(
              A,
              null,
              5,
              [
                ["s", 4],
                ["a", 3],
                ["f", 1],
                ["r", 1],
              ],
              ["f"],
            ),
          },
          {
            line: 7,
            caption:
              "Return `f`: the first letter, in word order, that appears once. `r` also appears once, but later.",
            returns: "f",
            views: tally(
              A,
              null,
              5,
              [
                ["s", 4],
                ["a", 3],
                ["f", 1],
                ["r", 1],
              ],
              ["f"],
            ),
          },
        ],
      },
      {
        id: "B",
        label: 'word = "noon"',
        program: "first-single",
        call: 'first_single("noon")',
        lines: "selected",
        steps: [
          { line: 2, caption: "Start with an empty table.", views: tally(B, null, null, []) },
          { line: 4, caption: "First `n`: count 1.", views: tally(B, 0, null, [["n", 1]]) },
          {
            line: 4,
            caption: "First `o`: count 1.",
            views: tally(B, 1, null, [
              ["n", 1],
              ["o", 1],
            ]),
          },
          {
            line: 4,
            caption: "Second `o`: 2.",
            views: tally(B, 2, null, [
              ["n", 1],
              ["o", 2],
            ]),
          },
          {
            line: 4,
            caption: "Second `n`: 2. The table is complete.",
            ask: {
              kind: "value",
              prompt: "How many keys in the table have count 1 now?",
              answer: "0",
              check: { expr: "sum(1 for v in counts.values() if v == 1)", expected: "0" },
            },
            views: tally(B, 3, null, [
              ["n", 2],
              ["o", 2],
            ]),
          },
          {
            line: 6,
            caption: "Read index 0: `n` has count 2.",
            result: { expr: "counts[word[i]] == 1", value: false },
            views: tally(
              B,
              null,
              0,
              [
                ["n", 2],
                ["o", 2],
              ],
              ["n"],
            ),
          },
          {
            line: 6,
            caption: "Index 1: `o` has 2.",
            result: { expr: "counts[word[i]] == 1", value: false },
            views: tally(
              B,
              null,
              1,
              [
                ["n", 2],
                ["o", 2],
              ],
              ["o"],
            ),
          },
          {
            line: 6,
            caption: "Index 2: `o`, 2.",
            result: { expr: "counts[word[i]] == 1", value: false },
            views: tally(
              B,
              null,
              2,
              [
                ["n", 2],
                ["o", 2],
              ],
              ["o"],
            ),
          },
          {
            line: 6,
            caption: "Index 3: `n`, 2.",
            result: { expr: "counts[word[i]] == 1", value: false },
            views: tally(
              B,
              null,
              3,
              [
                ["n", 2],
                ["o", 2],
              ],
              ["n"],
            ),
          },
          {
            line: 8,
            caption: "The second pass found no count of 1, so return `None`.",
            returns: null,
            views: tally(B, null, 3, [
              ["n", 2],
              ["o", 2],
            ]),
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 242,
      title: "Valid Anagram",
      url: "https://leetcode.com/problems/valid-anagram/",
      difficulty: "easy",
      lists: ["NC", "TI"],
      reason: "Two count tables compared.",
    },
    {
      order: 2,
      number: 49,
      title: "Group Anagrams",
      url: "https://leetcode.com/problems/group-anagrams/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A count signature used as a dictionary key, which mixes counting with grouping.",
    },
  ],

  defence: [
    '"Why a count dictionary here and not a set?"',
    '"What is the time and space cost, and what would sorting cost instead?"',
    '"Your input could hold capital letters or digits. What in your solution changes?"',
    '"Give me an input where deciding during the first pass gives the wrong answer."',
  ],
} satisfies SubconceptInput;
