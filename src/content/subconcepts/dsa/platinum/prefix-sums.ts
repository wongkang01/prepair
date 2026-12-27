// DSA-P3.1 Prefix Sums: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.array-patterns.prefix-sums",
  code: "DSA-P3.1",
  track: "dsa",
  tier: "platinum",
  subtier: 3,
  pattern: "Array Patterns",
  name: "Prefix Sums",
  summary:
    "Build an array of running totals once, in O(n), so that the sum of any stretch of the input is one subtraction instead of a loop.",
  buildsOn: [
    "dsa.values-and-control-flow.loops-and-accumulators",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: [
    "dsa.prefix-sums.prefix-sum-with-a-hash-map",
    "dsa.array-patterns.fixed-length-sliding-window",
  ],

  triggers: [
    "sum of the elements between i and j",
    "many range queries",
    "left sum equals right sum",
    "running total",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A prefix array holds running totals. Cell `j` is the sum of the first `j` values, so cell 0 is 0, the sum of no values, and the array is one cell longer than the input. For `[2, 9, 4]` it is `[0, 2, 11, 15]`. One pass builds it: each new cell is the cell before it plus the next value.",
      },
      {
        kind: "text",
        text: "To sum a stretch of the input, take the prefix cell just past the stretch's last value and subtract the cell at its first value. Everything before the stretch cancels out. Write the indices out on a three-value example before you trust them in code, because each end is a different kind of off-by-one.",
      },
      {
        kind: "text",
        text: "Building costs O(n) time and O(n) extra space, and every range sum after that costs O(1). Whether that is worth it depends on how many sums are asked for, and on whether the values ever change.",
      },
      {
        kind: "text",
        text: "Sums to the right need no second array. The total is known, so the part after a position is the total minus the part up to and including it.",
      },
      {
        kind: "text",
        text: "The same idea counts things: add 1 for each value that passes a test and 0 for the rest. The prefix array then answers how many hours between two times had a power cut, with one subtraction.",
      },
    ],
    links: [
      {
        title: "Prefix Sum Overview",
        url: "https://www.hellointerview.com/learn/code/prefix-sum/overview",
      },
      {
        title: "Count Vowels in Substrings",
        url: "https://www.hellointerview.com/learn/code/prefix-sum/count-vowels",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "build-prefix",
        title: "Build the prefix array",
        statement: "Build a prefix array with a leading zero in one pass.",
        opening:
          '"Build the prefix array for `[14, -6, 33]` out loud. How long is it, what is its first cell, and why is that cell there?"',
        level4:
          '"I start with `[0]` and append the last cell plus the next value: 0, 14, 8, 41. It has four cells, one more than the input, because cell j is the sum of the first j values and cell 0 is the sum of none. That leading zero means a range starting at index 0 needs no special case. It is one pass, O(n) time and O(n) extra space, and it works on an iterator because I never index the input. An empty input gives `[0]`. Without the zero I would need an `if` for ranges that start at the front."',
        belowLevel4:
          "The player builds the array without the leading zero, or recomputes each cell with `sum` of a slice.",
        followUps: [
          {
            when: "The player leaves out the leading zero.",
            ask: '"With your array, write the sum of the first two values as a subtraction."',
          },
        ],
      },
      {
        id: "range-query",
        title: "Range sum by subtraction",
        statement:
          "Answer a range sum as the difference of two prefix values and get the indices right.",
        opening:
          '"A list has 80 numbers and you have its prefix array. Give the expression for the sum from index 29 to index 43, both included, and for the sum of the first 29 values."',
        level4:
          '"Cell j holds the first j values, so everything up to index 43 is `prefix[44]`, and everything before index 29 is `prefix[29]`. The range is `prefix[44] - prefix[29]`, fifteen values. The first 29 values are just `prefix[29]`, which is `prefix[29] - prefix[0]`. I check a one-value range: index 29 alone is `prefix[30] - prefix[29]`, which is `nums[29]`. Each query is O(1), against O(length of the range) for a loop. If the question numbered from 1, I would shift both ends down by one first."',
        belowLevel4:
          "The player writes `prefix[j] - prefix[i]` for an inclusive range, or cannot check the indices on a one-value range.",
        followUps: [
          {
            when: "The player gives `prefix[43] - prefix[29]`.",
            ask: '"Use your expression for the range from index 29 to index 29. What does it give?"',
          },
        ],
      },
      {
        id: "trade-off",
        title: "Build once, query cheaply",
        statement: "Explain the trade: O(n) once, then O(1) per query, for O(n) extra space.",
        opening:
          '"A list of 200,000 prices gets 90,000 questions, each asking for the total between two positions. Compare summing each range with a loop against a prefix array."',
        level4:
          '"A loop costs the length of each range, so up to 200,000 additions per question and up to 18 billion in all: O(n times q). The prefix array costs 200,000 additions once and one subtraction per question, so O(n + q), and it holds 200,001 extra numbers, O(n) space. With a single question the loop is as good and needs no memory. The trade breaks if prices change between questions, because one change shifts every later cell and the rebuild is O(n) again."',
        belowLevel4:
          "The player says prefix sums are faster without saying when, or leaves out the extra space and the cost of an update.",
      },
      {
        id: "right-sum",
        title: "Sum to the right",
        statement: "Derive the sum to the right of an index from the total and the prefix.",
        opening:
          '"You have the total and the prefix array of a list. What is the sum of everything to the right of index 61, not counting index 61 itself?"',
        level4:
          '"Everything up to and including index 61 is `prefix[62]`, so the right part is `total - prefix[62]`. If I want it including index 61, it is `total - prefix[61]`. The total is `prefix[-1]`, so I need no second array and no second pass: O(n) to build, O(1) per index. For a balance point I compare the left part, `prefix[i]`, with `total - prefix[i + 1]`, so the value at i is in neither side. At the last index the right part is 0."',
        belowLevel4:
          "The player builds a separate suffix array without seeing that the total gives it, or counts the value at the index on both sides.",
      },
    ],
  },

  drills: [
    {
      id: "build-the-array",
      type: "trace",
      title: "build_prefix on [7, -2, 0, 5, 3]",
      subskills: ["build-prefix"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def build_prefix(nums):
            prefix = [0]
            for x in nums:
                prefix.append(prefix[-1] + x)
            return prefix

        p = build_prefix([7, -2, 0, 5, 3])
        print(p)
        print(len(p), p[3])
      `,
      checkpoints: [
        {
          question: "What is `prefix` after each turn of the loop?",
          answer:
            "`[0, 7]`, `[0, 7, 5]`, `[0, 7, 5, 5]`, `[0, 7, 5, 5, 10]`, then `[0, 7, 5, 5, 10, 13]`.",
          check: {
            kind: "value",
            expr: "prefix[:]",
            expected: "[[0, 7], [0, 7, 5], [0, 7, 5, 5], [0, 7, 5, 5, 10], [0, 7, 5, 5, 10, 13]]",
            at: { line: 3, when: "loop_index(3) >= 1", hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[0, 7, 5, 5, 10, 13]`, then `6 5`.",
          check: { kind: "stdout", expected: "[0, 7, 5, 5, 10, 13]\n6 5\n" },
        },
        {
          question: "Which values of the input does `p[3]` add up?",
          answer: "The first three: 7, -2 and 0. Cell j is the sum of the first j values.",
          check: { kind: "judged" },
        },
        {
          question: "`p[2]` and `p[3]` are equal. What is the input value between them?",
          answer: "The value between them is 0: `p[3] - p[2]` is `nums[2]`, which is 0.",
          check: { kind: "value", expr: "p[3] - p[2]", expected: "0" },
        },
        {
          question: "How many times does line 4 run?",
          answer: "5 times, once per value, so the build is O(n) time and O(n) extra space.",
          check: { kind: "runs", line: 4, expected: 5 },
        },
        {
          question:
            "A sixth value, -13, is added to the end of the input. What is the new last cell, and what does it tell you?",
          answer:
            "0, which is 13 + -13. The last cell is the sum of the whole input, so this list adds up to 0.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "off-by-one-query",
      type: "predict",
      title: "A range query that ends one cell short",
      subskills: ["range-query"],
      prompt: [
        "`between(prefix, i, j)` is meant to return the sum of `nums[i]` to `nums[j]`, both included.",
        "Give the output without running the code.",
      ],
      program: py`
        def build(nums):
            prefix = [0]
            for x in nums:
                prefix.append(prefix[-1] + x)
            return prefix

        def between(prefix, i, j):
            # meant: nums[i] + ... + nums[j]
            return prefix[j] - prefix[i]

        prefix = build([6, 2, 9, 4, 1])
        print(between(prefix, 1, 3))
        print(between(prefix, 0, 4))
        print(between(prefix, 2, 2))
      `,
      expected: { kind: "prints", stdout: "11\n21\n0\n" },
      explanation: [
        "The prefix array is `[0, 6, 8, 17, 21, 22]`. `prefix[j]` holds the first j values, which stops just before `nums[j]`, so every answer leaves out its last value.",
        "`between(prefix, 1, 3)` gives 17 - 6 = 11 instead of 2 + 9 + 4 = 15, and a one-value range always gives 0.",
      ],
      followUps: [
        {
          question: "Change line 9 so that all three answers are right.",
          line: 9,
          replacement: "return prefix[j + 1] - prefix[i]",
          expected: { kind: "prints", stdout: "15\n22\n9\n" },
        },
      ],
    },
    {
      id: "rain-between",
      type: "implement",
      title: "rain_between(prefix, first_day, last_day)",
      subskills: ["range-query"],
      prompt: [
        "A weather station logs the rainfall of each day in millimetres, with days numbered from 1. `prefix` is the prefix array of the readings with a leading zero, so `prefix[d]` is the total rain of days 1 to d.",
        "Write `rain_between(prefix, first_day, last_day)`, which returns the total rain from `first_day` to `last_day`, both included, in O(1) time. Do not use a loop or `sum`.",
      ],
      starter: py`
        def rain_between(prefix, first_day, last_day):
            pass
      `,
      forbidden: ["for", "while", "sum"],
      tests: [
        {
          setup: "P = [0, 4, 4, 11, 13, 18]",
          call: "rain_between(P, 2, 4)",
          expected: "9",
        },
        { setup: "P = [0, 4, 4, 11, 13, 18]", call: "rain_between(P, 3, 3)", expected: "7" },
        { setup: "P = [0, 4, 4, 11, 13, 18]", call: "rain_between(P, 1, 5)", expected: "18" },
        { setup: "P = [0, 4, 4, 11, 13, 18]", call: "rain_between(P, 1, 1)", expected: "4" },
        { setup: "P = [0, 6]", call: "rain_between(P, 1, 1)", expected: "6" },
      ],
      reference: py`
        def rain_between(prefix, first_day, last_day):
            return prefix[last_day] - prefix[first_day - 1]
      `,
      wrong: [
        {
          why: "Subtracts the cell for `first_day` itself, so the first day's rain is left out: a one-day range gives 0.",
          code: py`
            def rain_between(prefix, first_day, last_day):
                return prefix[last_day] - prefix[first_day]
          `,
        },
        {
          why: "Uses the 0-based formula on 1-based days, so the range is shifted one day later and the last day reads past the end.",
          code: py`
            def rain_between(prefix, first_day, last_day):
                return prefix[last_day + 1] - prefix[first_day]
          `,
        },
        {
          why: "Adds the days up with a loop, which is O(length of the range) and breaks the rule against loops.",
          code: py`
            def rain_between(prefix, first_day, last_day):
                total = 0
                for d in range(first_day, last_day + 1):
                    total += prefix[d] - prefix[d - 1]
                return total
          `,
        },
      ],
    },
    {
      id: "late-prefix",
      type: "implement",
      title: "late_prefix(delays, limit)",
      subskills: ["build-prefix"],
      prompt: [
        "A station records how many minutes late each train was, in arrival order.",
        "Write `late_prefix(delays, limit)`, which returns a prefix array of counts with a leading zero: cell j is how many of the first j trains were more than `limit` minutes late.",
        "`delays` may be an iterator, so read it once, from front to back, and do not index it or take its length.",
      ],
      starter: py`
        def late_prefix(delays, limit):
            pass
      `,
      tests: [
        { call: "late_prefix(iter([0, 7, 2, 12]), 5)", expected: "[0, 0, 1, 1, 2]" },
        { call: "late_prefix(iter([]), 3)", expected: "[0]" },
        { call: "late_prefix([5, 6], 5)", expected: "[0, 0, 1]" },
        { call: "late_prefix(iter([9, 9, 9]), 0)", expected: "[0, 1, 2, 3]" },
      ],
      reference: py`
        def late_prefix(delays, limit):
            prefix = [0]
            for d in delays:
                if d > limit:
                    prefix.append(prefix[-1] + 1)
                else:
                    prefix.append(prefix[-1])
            return prefix
      `,
      alsoAccepted: [
        py`
          def late_prefix(delays, limit):
              count = 0
              prefix = [0]
              for d in delays:
                  if d > limit:
                      count += 1
                  prefix.append(count)
              return prefix
        `,
      ],
      wrong: [
        {
          why: "Leaves out the leading zero, so cell j counts the first j + 1 trains.",
          code: py`
            def late_prefix(delays, limit):
                prefix = []
                count = 0
                for d in delays:
                    if d > limit:
                        count += 1
                    prefix.append(count)
                return prefix
          `,
        },
        {
          why: "Counts a train that is exactly `limit` minutes late, with `>=` where the task says more than.",
          code: py`
            def late_prefix(delays, limit):
                prefix = [0]
                for d in delays:
                    if d >= limit:
                        prefix.append(prefix[-1] + 1)
                    else:
                        prefix.append(prefix[-1])
                return prefix
          `,
        },
        {
          why: "Adds a cell only for late trains, so the array no longer has one cell per train and the indices drift.",
          code: py`
            def late_prefix(delays, limit):
                prefix = [0]
                for d in delays:
                    if d > limit:
                        prefix.append(prefix[-1] + 1)
                return prefix
          `,
        },
        {
          why: "Indexes the input and takes its length, which an iterator does not allow, so it raises `TypeError`.",
          code: py`
            def late_prefix(delays, limit):
                prefix = [0]
                for i in range(len(delays)):
                    prefix.append(prefix[i] + (delays[i] > limit))
                return prefix
          `,
        },
      ],
    },
    {
      id: "count-the-additions",
      type: "trace",
      title: "Four questions, two ways",
      subskills: ["trade-off"],
      prompt: [
        "Both functions answer the same range questions. Each question is a pair `(lo, hi)`, both ends included.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def slow_answers(nums, queries):
            out = []
            for lo, hi in queries:
                total = 0
                for k in range(lo, hi + 1):
                    total += nums[k]
                out.append(total)
            return out

        def fast_answers(nums, queries):
            prefix = [0]
            for x in nums:
                prefix.append(prefix[-1] + x)
            return [prefix[hi + 1] - prefix[lo] for lo, hi in queries]

        nums = [2, 7, 1, 8, 2, 8, 1, 8]
        queries = [(0, 7), (2, 5), (1, 6), (0, 7)]
        fast = fast_answers(nums, queries)
        print(fast)
        print(slow_answers(nums, queries) == fast)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[37, 19, 27, 37]`, then `True`.",
          check: { kind: "stdout", expected: "[37, 19, 27, 37]\nTrue\n" },
        },
        {
          question: "How many times does line 6 run in `slow_answers`?",
          answer: "26: 8 + 4 + 6 + 8, the length of each range.",
          check: { kind: "runs", line: 6, expected: 26 },
        },
        {
          question: "How many times does line 13 run in `fast_answers`?",
          answer: "8, once per value, however many questions there are.",
          check: { kind: "runs", line: 13, expected: 8 },
        },
        {
          question:
            "For n values and q questions that each cover most of the list, give the time of each function in Big-O.",
          answer:
            "`slow_answers` is O(n times q), because each question walks its range. `fast_answers` is O(n + q): one pass to build, then one subtraction per question.",
          check: { kind: "judged" },
        },
        {
          question: "What does `fast_answers` pay for its speed, and when is it not worth it?",
          answer:
            "O(n) extra space for the prefix array. With one question, the loop costs no more and needs no extra memory.",
          check: { kind: "judged" },
        },
        {
          question:
            "Between two questions, `nums[0]` changes. What does `fast_answers`'s prefix array need, and what does that cost?",
          answer:
            "Every cell from `prefix[1]` on includes `nums[0]`, so all of them change: an O(n) rebuild per update, which loses the advantage if updates are frequent.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "balance-point",
      type: "predict",
      title: "A balance point that counts the middle twice",
      subskills: ["right-sum"],
      prompt: [
        "`balance_point(weights)` is meant to return the first index where the weights to its left add up to the same as the weights to its right, with the weight at the index in neither side, or -1 if there is none.",
        "Give the output without running the code.",
      ],
      program: py`
        def balance_point(weights):
            total = sum(weights)
            left = 0
            for i, w in enumerate(weights):
                right = total - left
                if left == right:
                    return i
                left += w
            return -1

        print(balance_point([3, 1, 5, 2, 2]))
        print(balance_point([1, 2, 3]))
      `,
      expected: { kind: "prints", stdout: "-1\n2\n" },
      explanation: [
        "`right` is `total - left`, which still includes `w`, the weight at the index itself.",
        "For `[3, 1, 5, 2, 2]` the true balance point is index 2, with 4 on each side, but the buggy `right` there is 9. For `[1, 2, 3]` it reports index 2, where the left side is 3 and the buggy right side is the 3 at the index itself.",
      ],
      followUps: [
        {
          question: "Change line 5 so that the function does what it is meant to.",
          line: 5,
          replacement: "right = total - left - w",
          expected: { kind: "prints", stdout: "2\n-1\n" },
        },
      ],
    },
    {
      id: "remaining-after",
      type: "trace",
      title: "Distance left after each leg",
      subskills: ["right-sum", "build-prefix"],
      prompt: [
        "A relay has legs of given lengths. `remaining_after(legs)` returns, for each leg, the distance still to run once that leg is finished.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def remaining_after(legs):
            total = sum(legs)
            prefix = [0]
            for x in legs:
                prefix.append(prefix[-1] + x)
            out = []
            for i in range(len(legs)):
                out.append(total - prefix[i + 1])
            return out

        print(remaining_after([5, 12, 8, 3]))
      `,
      checkpoints: [
        {
          question: "What are `total` and `prefix` when line 6 is reached?",
          answer: "`total` is 28 and `prefix` is `[0, 5, 17, 25, 28]`.",
          check: {
            kind: "value",
            expr: "(total, prefix)",
            expected: "(28, [0, 5, 17, 25, 28])",
            at: { line: 6 },
          },
        },
        {
          question: "What is appended when `i` is 1?",
          answer: "11: 28 minus `prefix[2]`, which is 17, the first two legs.",
          check: {
            kind: "value",
            expr: "out[-1]",
            expected: "11",
            at: { line: 8, when: "i == 1", moment: "after" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[23, 11, 3, 0]`",
          check: { kind: "stdout", expected: "[23, 11, 3, 0]\n" },
        },
        {
          question: "Why is the last value always 0?",
          answer:
            "`prefix[n]` is the total, so `total - prefix[n]` is 0: nothing is left after the last leg.",
          check: { kind: "judged" },
        },
        {
          question:
            "Line 8 is changed to use `prefix[i]`. What does the function return now, and what does it measure?",
          answer:
            "`[28, 23, 11, 3]`: the distance left before each leg starts, which includes the leg itself.",
          check: { kind: "judged" },
        },
        {
          question: "At which index of `prefix` is the value of `total` also stored?",
          answer: "Index 4, the last one, so `sum(legs)` is not needed once the array is built.",
          check: {
            kind: "value",
            expr: "prefix.index(total)",
            expected: "4",
            accept: [
              "-1",
              "'last'",
              "'last one'",
              "'last cell'",
              "'prefix[-1]'",
              "'prefix[4]'",
              "'prefix[n]'",
            ],
            at: { line: 9 },
          },
        },
      ],
    },
    {
      id: "late-trains",
      type: "predict",
      title: "Counting marks between two positions",
      subskills: ["range-query", "build-prefix"],
      prompt: [
        'Each character of `flags` is one train: `#` was late and `.` was on time. `ch == "#"` is `True` or `False`, and adding `True` to a number adds 1.',
        "Give the output without running the code.",
      ],
      program: py`
        flags = "..##.#...#"
        prefix = [0]
        for ch in flags:
            prefix.append(prefix[-1] + (ch == "#"))
        print(prefix[-1])
        print(prefix[6] - prefix[2])
        print(prefix[10] - prefix[9])
      `,
      expected: { kind: "prints", stdout: "4\n3\n1\n" },
      explanation: [
        "`prefix` is `[0, 0, 0, 1, 2, 2, 3, 3, 3, 3, 4]`, and the last cell counts every late train.",
        "`prefix[6] - prefix[2]` counts the trains at indices 2 to 5, `##.#`, which is 3. `prefix[10] - prefix[9]` is the train at index 9 alone.",
      ],
      followUps: [
        {
          question: "Change line 7 so that it prints how many of the first five trains were late.",
          line: 7,
          replacement: "print(prefix[5])",
          expected: { kind: "prints", stdout: "4\n3\n2\n" },
        },
      ],
    },
    {
      id: "spot-range-sums",
      type: "trigger",
      title: "Eight unlabelled statements",
      subskills: ["range-query", "trade-off"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A step counter keeps one total per day for a year. The app must show the sum of the elements between day i and day j for whichever two days the user taps.",
          answer: "Prefix sums",
          subconcept: "dsa.array-patterns.prefix-sums",
          why: '"Sum of the elements between day i and day j", asked again and again on data that does not change: build once, then subtract.',
        },
        {
          text: "Managers send many range queries against a month of hourly takings that never changes: the total from one hour to another.",
          answer: "Prefix sums",
          subconcept: "dsa.array-patterns.prefix-sums",
          why: '"Many range queries" on fixed data is the build-once, O(1)-per-query trade.',
        },
        {
          text: "A beam carries weights at evenly spaced points. Find a point where the left sum equals the right sum, so the beam can rest on it.",
          answer: "Prefix sums",
          subconcept: "dsa.array-patterns.prefix-sums",
          why: '"Left sum equals the right sum": the left part is a prefix value and the right part is the total minus a prefix value.',
        },
        {
          text: "A bank statement must show the running total after every transaction.",
          answer: "Prefix sums",
          subconcept: "dsa.array-patterns.prefix-sums",
          why: '"Running total" after every item is the prefix array itself.',
        },
        {
          text: "A river gauge logs how far the water rose or fell each hour, so some entries are negative. Report the number of subarrays that sum to k.",
          answer: "Prefix sum with a hash map",
          subconcept: "dsa.prefix-sums.prefix-sum-with-a-hash-map",
          why: '"Number of subarrays that sum to k" counts pairs of prefix values that differ by k, which needs a dictionary of earlier prefixes, DSA-D9.1.',
        },
        {
          text: "Say whether every k consecutive songs in a playlist are by different artists.",
          answer: "Fixed-length sliding window",
          subconcept: "dsa.array-patterns.fixed-length-sliding-window",
          why: '"Every k consecutive" with a set of artists as the state is a window that slides, DSA-P3.2. A prefix array holds sums, not sets.',
        },
        {
          text: "A runner's log marks each day as a run or a rest. Find the longest stretch of days with at most k rest days.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"At most k" rest days, with no length given: the window grows, and shrinks from the left when one rest day too many enters, DSA-D1.2.',
        },
        {
          text: "After each reading, a thermometer app shows the highest temperature so far.",
          answer: "Single-pass greedy",
          subconcept: "dsa.array-patterns.single-pass-greedy",
          why: '"So far" asks for a running best, kept with one comparison per reading, DSA-P3.3. No range is ever summed.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "arrays", type: "sequence" }],
    programs: [
      {
        id: "range-sums",
        code: py`
          def range_sums(nums, queries):
              prefix = [0]
              for x in nums:
                  prefix.append(prefix[-1] + x)
              out = []
              for lo, hi in queries:
                  out.append(prefix[hi + 1] - prefix[lo])
              return out
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "nums",
                pointers: [{ name: "x", expr: "loop_index(3)" }],
                range: { from: "lo", to: "hi" },
              },
              {
                expr: "prefix",
                pointers: [
                  { name: "lo", expr: "lo" },
                  { name: "hi + 1", expr: "hi + 1" },
                ],
              },
            ],
            vars: [{ name: "out", expr: "out" }],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "nums = [4, 1, 3, 5, 2], two queries",
        program: "range-sums",
        call: "range_sums([4, 1, 3, 5, 2], [(1, 3), (0, 2)])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start `prefix` with 0, the sum of no values.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take `x` = 4, the first value.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Append 0 + 4 = 4: cell 1 holds the first value.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                    highlight: [0],
                  },
                  {
                    name: "prefix",
                    cells: [0, 4],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                    highlight: [1],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take `x` = 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0, 4],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Append 4 + 1 = 5.",
            ask: {
              kind: "value",
              prompt: "What goes in the new cell?",
              answer: "5",
              check: {
                expr: "prefix[-1]",
                expected: "5",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                    highlight: [1],
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                    highlight: [2],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take `x` = 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Append 5 + 3 = 8.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                    highlight: [2],
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                    highlight: [3],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take `x` = 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Append 8 + 5 = 13.",
            ask: {
              kind: "value",
              prompt: "What goes in the new cell?",
              answer: "13",
              check: {
                expr: "prefix[-1]",
                expected: "13",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                    highlight: [3],
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8, 13],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                    highlight: [4],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take `x` = 2, the last value.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8, 13],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Append 13 + 2 = 15, the total of the whole list.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 4,
                      },
                    ],
                    highlight: [4],
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8, 13, 15],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                    highlight: [5],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "The input is used up: six cells for five values.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8, 13, 15],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Start the list of answers.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8, 13, 15],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption:
              "Query (1, 3) covers `nums[1]` to `nums[3]`, so it reads `prefix[4]` and `prefix[1]`.",
            ask: {
              kind: "choice",
              prompt: "Which two prefix cells does this query subtract?",
              options: ["prefix[3] - prefix[1]", "prefix[4] - prefix[1]", "prefix[4] - prefix[2]"],
              answer: "prefix[4] - prefix[1]",
              check: {
                expr: "(lo, hi + 1)",
                expected: "(1, 4)",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 3,
                    },
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8, 13, 15],
                    pointers: [
                      {
                        name: "lo",
                        index: 1,
                      },
                      {
                        name: "hi + 1",
                        index: 4,
                      },
                    ],
                    highlight: [1, 4],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Append 13 - 4 = 9, which is 1 + 3 + 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 3,
                    },
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8, 13, 15],
                    pointers: [
                      {
                        name: "lo",
                        index: 1,
                      },
                      {
                        name: "hi + 1",
                        index: 4,
                      },
                    ],
                    highlight: [1, 4],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [9],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Query (0, 2) starts at the front, so it reads `prefix[3]` and the leading 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 2,
                    },
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8, 13, 15],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "hi + 1",
                        index: 3,
                      },
                    ],
                    highlight: [0, 3],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [9],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Append 8 - 0 = 8.",
            ask: {
              kind: "value",
              prompt: "What is appended?",
              answer: "8",
              check: {
                expr: "out[-1]",
                expected: "8",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 2,
                    },
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8, 13, 15],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "hi + 1",
                        index: 3,
                      },
                    ],
                    highlight: [0, 3],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [9, 8],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "No queries are left.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 2,
                    },
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8, 13, 15],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "hi + 1",
                        index: 3,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [9, 8],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Return `[9, 8]`.",
            returns: [9, 8],
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 1, 3, 5, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 2,
                    },
                  },
                  {
                    name: "prefix",
                    cells: [0, 4, 5, 8, 13, 15],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "hi + 1",
                        index: 3,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [9, 8],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "nums = [-3, 8, -1, 6], two queries",
        program: "range-sums",
        call: "range_sums([-3, 8, -1, 6], [(2, 3), (0, 3)])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start `prefix` with 0, the sum of no values.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take `x` = -3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Append 0 + -3 = -3. With negative values, a prefix array can go down.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                    highlight: [0],
                  },
                  {
                    name: "prefix",
                    cells: [0, -3],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                    highlight: [1],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take `x` = 8.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0, -3],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Append -3 + 8 = 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                    highlight: [1],
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                    highlight: [2],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take `x` = -1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Append 5 + -1 = 4.",
            ask: {
              kind: "value",
              prompt: "What goes in the new cell?",
              answer: "4",
              check: {
                expr: "prefix[-1]",
                expected: "4",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                    highlight: [2],
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5, 4],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                    highlight: [3],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take `x` = 6, the last value.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5, 4],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Append 4 + 6 = 10, the total.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                    highlight: [3],
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5, 4, 10],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                    highlight: [4],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "The input is used up: five cells for four values.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5, 4, 10],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Start the list of answers.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5, 4, 10],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "hi + 1",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Query (2, 3) reads `prefix[4]` and `prefix[2]`.",
            ask: {
              kind: "choice",
              prompt: "Which two prefix cells does this query subtract?",
              options: ["prefix[4] - prefix[2]", "prefix[3] - prefix[2]", "prefix[4] - prefix[3]"],
              answer: "prefix[4] - prefix[2]",
              check: {
                expr: "(lo, hi + 1)",
                expected: "(2, 4)",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 3,
                    },
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5, 4, 10],
                    pointers: [
                      {
                        name: "lo",
                        index: 2,
                      },
                      {
                        name: "hi + 1",
                        index: 4,
                      },
                    ],
                    highlight: [2, 4],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Append 10 - 5 = 5, which is -1 + 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 3,
                    },
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5, 4, 10],
                    pointers: [
                      {
                        name: "lo",
                        index: 2,
                      },
                      {
                        name: "hi + 1",
                        index: 4,
                      },
                    ],
                    highlight: [2, 4],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [5],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Query (0, 3) is the whole list: `prefix[4]` and the leading 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 3,
                    },
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5, 4, 10],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "hi + 1",
                        index: 4,
                      },
                    ],
                    highlight: [0, 4],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [5],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Append 10 - 0 = 10.",
            ask: {
              kind: "value",
              prompt: "What is appended?",
              answer: "10",
              check: {
                expr: "out[-1]",
                expected: "10",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 3,
                    },
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5, 4, 10],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "hi + 1",
                        index: 4,
                      },
                    ],
                    highlight: [0, 4],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [5, 10],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "No queries are left.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 3,
                    },
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5, 4, 10],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "hi + 1",
                        index: 4,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [5, 10],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Return `[5, 10]`.",
            returns: [5, 10],
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [-3, 8, -1, 6],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 3,
                    },
                  },
                  {
                    name: "prefix",
                    cells: [0, -3, 5, 4, 10],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "hi + 1",
                        index: 4,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "out",
                    value: [5, 10],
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
      number: 303,
      title: "Range Sum Query - Immutable",
      url: "https://leetcode.com/problems/range-sum-query-immutable/",
      difficulty: "easy",
      lists: [],
      reason: "Build once, then answer each range by subtraction.",
    },
    {
      order: 2,
      number: 238,
      title: "Product of Array Except Self",
      url: "https://leetcode.com/problems/product-of-array-except-self/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A prefix pass and a suffix pass combined.",
    },
  ],

  defence: [
    '"Why does your prefix array have one more cell than the input?"',
    '"What is the time and space cost of the build, and of each query?"',
    '"Give me a query whose answer uses the first cell of the prefix array, and one that uses the last."',
    '"The values can now change between queries. What breaks, and what would you do?"',
  ],
} satisfies SubconceptInput;
