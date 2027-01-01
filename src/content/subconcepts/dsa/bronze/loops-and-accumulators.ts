// DSA-B1.3 Loops and Accumulators: the second Bronze subconcept.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.values-and-control-flow.loops-and-accumulators",
  code: "DSA-B1.3",
  track: "dsa",
  tier: "bronze",
  subtier: 1,
  pattern: "Values and Control Flow",
  name: "Loops and Accumulators",
  summary:
    "Repeat work with `for` and `while`, carry a running result in an accumulator, and say exactly how many times a loop body runs and where `break` and `continue` leave it.",
  buildsOn: ["dsa.values-and-control-flow.values-types-and-operators"],
  followedBy: [
    "dsa.python-in-depth.comprehensions-and-iteration-tools",
    "dsa.efficiency.big-o-from-code-structure",
    "dsa.functions.functions-and-scope",
    "dsa.sequences.lists-and-tuples",
    "dsa.functions.reading-errors",
    "dsa.searching-and-sorting.binary-search-basics",
    "dsa.array-patterns.prefix-sums",
    "dsa.array-patterns.single-pass-greedy",
  ],

  triggers: ["for each", "total", "count how many", "until", "every pair"],

  primer: {
    body: [
      {
        kind: "text",
        text: "A `for` loop runs its body once for each item of a sequence, in order, and binds the loop variable to that item each time. Use it when the number of turns is known before the loop starts.",
      },
      {
        kind: "text",
        text: "`range(a, b, step)` starts at `a` and moves by `step` while it has not reached `b`, so `b` itself is never produced: `range(1, 9, 3)` is 1, 4 and 7. `range(n)` is 0 to n - 1. A negative step counts down. When the start is already past the stop, the range is empty.",
      },
      {
        kind: "text",
        text: "A `while` loop tests its condition before every turn and stops as soon as it is false. Use it when the number of turns depends on something that changes inside the loop. The body must change something the condition reads.",
      },
      {
        kind: "text",
        text: "Most loops carry an accumulator: a name set before the loop, updated inside it and used after it. Its start value is the answer for an empty input.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          weight = 0
          for w in [2, 9, 6]:
              weight += w
          print(weight)
        `,
      },
      {
        kind: "text",
        text: "`break` leaves the innermost loop at once. `continue` skips the rest of the current turn and moves on to the next item. A loop inside a loop runs in full on every turn of the outer loop.",
      },
    ],
    links: [
      {
        title: "Python tutorial: More Control Flow Tools",
        url: "https://docs.python.org/3/tutorial/controlflow.html",
        note: "the sections on `for`, `range()`, and `break` and `continue`",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "for-or-while",
        title: "for or while",
        statement: "Choose `for` over `while` when the number of iterations is known, and say why.",
        opening:
          '"You must print a reminder for each of the 12 months, and in another program keep rolling a die until it shows a six. Which loop do you write for each, and why?"',
        level4:
          '"A `for` loop for the months, because the number of turns is fixed before the loop starts: twelve. `for` hands me each month in order and stops by itself, so there is no counter to update and no way to loop forever. A `while` loop for the die, because I only learn inside the loop when to stop: the number of rolls is not known in advance, and it could be one or twenty. Its body must roll again each turn, or the condition never changes and the loop never ends. The `for` loop runs exactly 12 times; the `while` loop runs once per roll, at least once."',
        belowLevel4:
          "The player walks a list with `while` and a hand-made index, or cannot say what makes a `while` loop stop.",
        followUps: [
          {
            when: "The player writes `while i < len(prices)` with an index.",
            ask: '"What happens if you forget to move `i` on? What does a `for` loop do for you instead?"',
          },
        ],
      },
      {
        id: "range-values",
        title: "range values",
        statement: "List the exact values `range(a, b, step)` produces, including the empty case.",
        opening: '"Which values does `range(3, 20, 4)` produce?"',
        level4:
          '"It starts at 3 and adds 4 while it stays below 20, so 3, 7, 11, 15 and 19. The stop is never produced: `range(3, 19, 4)` would end at 15. `range(n)` has exactly n values, 0 to n - 1, so a loop over `range(0)` runs no times. `range(10, 2)` is empty too, because the step is 1 and 10 is already past 2; to count down I need a negative step, and `range(10, 2, -3)` gives 10, 7 and 4."',
        belowLevel4:
          "The player gives a value of 20 or more, starts at 0, or reads 4 as the number of values.",
        followUps: [
          {
            when: "The player includes the stop value.",
            ask: '"How many values does `range(1, 4)` give? List them."',
          },
        ],
      },
      {
        id: "accumulator",
        title: "Accumulator pattern",
        statement:
          "Write the accumulator pattern: initialise, update inside the loop, use after the loop.",
        opening:
          '"A list holds runners\' finishing times in minutes. Count how many beat 30 minutes. Say the three parts of the loop out loud."',
        level4:
          '"Before the loop I set `count = 0`, because with no runners the answer is 0. Inside the loop, for each time, if it is below 30 I add one. After the loop I return `count`. The start value is the answer for an empty input: 0 for a count or a sum, 1 for a product, an empty list for a list. A fastest time has no safe start, so I would start from the first time, not from 0, which no runner beats. If I set `count = 0` inside the loop it is reset every turn, and if I return inside the loop I stop after the first runner. It is one pass, so n turns for n runners."',
        belowLevel4:
          "The player initialises inside the loop, returns from inside the loop, or starts a largest value at 0.",
        followUps: [
          {
            when: "The player sets the accumulator inside the loop.",
            ask: '"Trace your loop on `[25, 28]`. What is the count after the first turn, and after the second?"',
          },
        ],
      },
      {
        id: "nested-loops",
        title: "Nested loops",
        statement: "Trace nested loops and count how many times the inner body runs.",
        opening:
          '"An outer loop runs over `range(7)`, with `i` as its variable. Inside it, an inner loop runs over `range(i)`. How many times does the inner body run in total?"',
        level4:
          '"On each outer turn the inner loop starts again and runs i times: 0, 1, 2, 3, 4, 5 and 6, so 21 in total. On the first turn `range(0)` is empty, so the body does not run at all. If the inner loop were `range(7)` too, it would run in full every time, 7 times 7, which is 49. Either way, when both loops depend on n, doubling n makes the body run about four times as often."',
        belowLevel4:
          "The player adds the two sizes, multiplies 7 by 7, or counts one run on the first outer turn.",
        followUps: [
          {
            when: "The player adds the counts.",
            ask: '"Write out the `(i, j)` pairs for `range(2)` and `range(3)`. How many are there?"',
          },
        ],
      },
      {
        id: "break-and-continue",
        title: "break and continue",
        statement:
          "Predict the effect of `break` and `continue` on the loop variable and the accumulator.",
        opening:
          '"A loop adds up `[6, 2, -3, 8, 1]`. What is the total if a negative number triggers `continue`, and what if it triggers `break`?"',
        level4:
          '"`continue` skips the rest of this turn only, so -3 is not added and 8 and 1 still are: the total is 17. `break` leaves the loop at once, so the total stays 8 and the rest is never read. After a `break` the loop variable keeps its value, here -3, which tells me where the loop stopped. If the loop never breaks, the loop variable ends on the last item. In nested loops `break` leaves only the innermost one. And the order inside the body matters: if the add comes before the `continue` test, the skipped value is still counted."',
        belowLevel4:
          "The player swaps the meanings of `break` and `continue`, or cannot say what the loop variable holds after a `break`.",
        followUps: [
          {
            when: "The player says `break` skips only the current item.",
            ask: '"After the `break` on -3, is the 1 at the end of the list ever read? How do you know?"',
          },
        ],
      },
    ],
  },

  drills: [
    {
      id: "running-total",
      type: "trace",
      title: "A running total with a branch",
      subskills: ["accumulator"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        prices = [4, 10, 3, 8]
        total = 0
        for p in prices:
            if p > 5:
                total = total + p * 2
            else:
                total = total + p
        print(total)
      `,
      checkpoints: [
        {
          question: "What is `total` after each turn of the loop?",
          answer: "4, 24, 27 and 43.",
          check: {
            kind: "value",
            expr: "total",
            expected: "[4, 24, 27, 43]",
            at: { line: 3, when: "loop_index(3) >= 1", hit: "all" },
          },
        },
        {
          question:
            "For the price 3, does the `if` or the `else` run, and what is `total` after it?",
          answer: "The `else`: 3 is not above 5, so it adds 3, taking `total` from 24 to 27.",
          format: "branch, total",
          check: {
            kind: "value",
            expr: '("if" if p > 5 else "else", total)',
            expected: "('else', 27)",
            at: { line: 7, when: "p == 3", moment: "after" },
          },
        },
        {
          question: "What is `p` after the loop?",
          answer: "`8`. The loop variable keeps the last item.",
          check: { kind: "value", expr: "p", expected: "8" },
        },
        {
          question: "What is printed?",
          answer: "`43`",
          check: { kind: "stdout", expected: "43\n" },
        },
        {
          question:
            "If `total = 0` were moved inside the loop, just above the `if`, what would be printed?",
          answer:
            "`16`. The total is reset on every turn, so only the last price counts: 8 doubled.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "halve-or-subtract",
      type: "trace",
      title: "A while loop that halves",
      subskills: ["for-or-while"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        n = 37
        steps = 0
        while n > 1:
            if n % 2 == 0:
                n = n // 2
            else:
                n = n - 1
            steps += 1
        print(n, steps)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`1 7`",
          check: { kind: "stdout", expected: "1 7\n" },
        },
        {
          question: "What is `n` each time the condition on line 3 is tested?",
          answer: "37, 36, 18, 9, 8, 4, 2 and 1: eight tests, and the last one is False.",
          check: {
            kind: "value",
            expr: "n",
            expected: "[37, 36, 18, 9, 8, 4, 2, 1]",
            at: { line: 3, hit: "all" },
          },
        },
        {
          question: "Why is this a `while` loop and not a `for` loop?",
          answer:
            "The number of turns depends on how `n` changes inside the loop, so it is not known when the loop starts.",
          check: { kind: "judged" },
        },
        {
          question:
            "If line 7 were `n = n` instead, would the program ever reach the `print` on line 9? Why?",
          answer:
            "No. 37 is odd, so `n` would never change, the condition would stay True, and the loop would never end.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "first-pair",
      type: "trace",
      title: "Pairs that add up to 9",
      subskills: ["nested-loops", "break-and-continue"],
      prompt: [
        "`nums[i]` is the item of `nums` at position `i`, counting from 0, and `len(nums)` is how many items it holds.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        nums = [2, 7, 4, 5]
        found = None
        checks = 0
        for i in range(len(nums)):
            for j in range(i + 1, len(nums)):
                checks += 1
                if nums[i] + nums[j] == 9:
                    found = (i, j)
                    break
        print(found, checks)
      `,
      checkpoints: [
        {
          question: "Which pairs `(i, j)` are checked, in order?",
          answer: "`(0, 1)`, `(1, 2)`, `(1, 3)` and `(2, 3)`.",
          check: {
            kind: "value",
            expr: "(i, j)",
            expected: "[(0, 1), (1, 2), (1, 3), (2, 3)]",
            at: { line: 6, hit: "all" },
          },
        },
        {
          question: "What is `found` when the first `break` runs?",
          answer: "`(0, 1)`: 2 + 7 is 9.",
          check: { kind: "value", expr: "found", expected: "(0, 1)", at: { line: 9, hit: 1 } },
        },
        {
          question: "Does the first `break` end the search? Why?",
          answer:
            "No. It leaves only the inner loop, so the outer loop goes on with `i = 1`, and a later pair replaces `found`.",
          check: { kind: "judged" },
        },
        {
          question: "What is printed?",
          answer: "`(2, 3) 4`",
          check: { kind: "stdout", expected: "(2, 3) 4\n" },
        },
        {
          question: "Without the `break`, how many checks would be made?",
          answer: "6: 3 + 2 + 1 + 0, one for every pair.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "count-the-runs",
      type: "predict",
      title: "How many times does it run?",
      subskills: ["nested-loops", "range-values"],
      prompt: ["Give the output without running the code."],
      program: py`
        runs = 0
        for i in range(3):
            for j in range(5):
                runs += 1
        print(runs)
        pairs = 0
        for i in range(4):
            for j in range(i + 1, 4):
                pairs += 1
        print(pairs, i, j)
      `,
      expected: { kind: "prints", stdout: "15\n6 3 3\n" },
      explanation: [
        "The first inner loop runs in full on each of 3 outer turns: 3 times 5 is 15.",
        "The second inner loop runs 3, 2, 1 and 0 times, which is 6.",
        "On the last outer turn `i` is 3 and `range(4, 4)` is empty, so `j` is never rebound and keeps 3 from the turn before.",
      ],
    },
    {
      id: "range-values",
      type: "predict",
      title: "What range produces",
      subskills: ["range-values"],
      prompt: [
        "Give the output without running the code.",
        "`list(range(...))` prints the values of a range in square brackets, separated by commas, and `len(range(...))` is how many values it has.",
      ],
      program: py`
        print(list(range(5)))
        print(list(range(2, 11, 3)))
        print(list(range(5, 1)))
        print(list(range(5, 1, -2)))
        print(len(range(0, 100, 10)))
      `,
      expected: { kind: "prints", stdout: "[0, 1, 2, 3, 4]\n[2, 5, 8]\n[]\n[5, 3]\n10\n" },
      explanation: [
        "The stop is never produced, so `range(5)` ends at 4 and `range(2, 11, 3)` ends at 8.",
        "`range(5, 1)` counts up from 5, which is already past 1, so it is empty.",
        "With a step of -2, `range(5, 1, -2)` gives 5 and 3, and stops before reaching 1.",
      ],
      followUps: [
        {
          question: "Change line 3 so that it prints `[6, 5, 4, 3]`, still using `range`.",
          line: 3,
          replacement: "print(list(range(6, 2, -1)))",
          expected: {
            kind: "prints",
            stdout: "[0, 1, 2, 3, 4]\n[2, 5, 8]\n[6, 5, 4, 3]\n[5, 3]\n10\n",
          },
        },
      ],
    },
    {
      id: "skip-or-stop",
      type: "predict",
      title: "continue and break in one loop",
      subskills: ["break-and-continue"],
      prompt: ["Give the output without running the code."],
      program: py`
        total = 0
        for x in [3, -1, 4, 0, 5]:
            if x < 0:
                continue
            if x == 0:
                break
            total += x
        print(total, x)
      `,
      expected: { kind: "prints", stdout: "7 0\n" },
      explanation: [
        "`continue` skips -1 without adding it, and the loop goes on to 4.",
        "`break` at 0 ends the loop, so 5 is never read, and `x` keeps the value 0.",
      ],
      followUps: [
        {
          question: "Line 4 becomes `break`. What is printed now?",
          line: 4,
          replacement: "break",
          expected: { kind: "prints", stdout: "3 -1\n" },
        },
      ],
    },
    {
      id: "count-between",
      type: "implement",
      title: "The body of longest_dry",
      subskills: ["accumulator"],
      prompt: [
        "`rain` is a list with the millimetres of rain that fell on each day, in order. A dry day has 0.",
        "`longest_dry(rain)` returns the length of the longest run of dry days in a row, or 0 when no day was dry. The accumulators are set up and the answer is returned already. Write the body of the loop.",
      ],
      starter: py`
        def longest_dry(rain):
            run = 0
            best = 0
            for mm in rain:
                pass
            return best
      `,
      tests: [
        { call: "longest_dry([0, 0, 5, 0, 0, 0, 2])", expected: "3" },
        { call: "longest_dry([])", expected: "0" },
        { call: "longest_dry([4, 1, 6])", expected: "0" },
        { call: "longest_dry([0, 0, 0, 0])", expected: "4" },
        { call: "longest_dry([0, 0, 3, 0])", expected: "2" },
        { call: "longest_dry([9, 0, 1, 0, 0])", expected: "2" },
      ],
      reference: py`
        def longest_dry(rain):
            run = 0
            best = 0
            for mm in rain:
                if mm == 0:
                    run += 1
                else:
                    run = 0
                if run > best:
                    best = run
            return best
      `,
      alsoAccepted: [
        py`
          def longest_dry(rain):
              run = 0
              best = 0
              for mm in rain:
                  if mm > 0:
                      run = 0
                      continue
                  run = run + 1
                  best = max(best, run)
              return best
        `,
      ],
      wrong: [
        {
          why: "Never sets `run` back to 0, so it counts every dry day, not the longest run.",
          code: py`
            def longest_dry(rain):
                run = 0
                best = 0
                for mm in rain:
                    if mm == 0:
                        run += 1
                    if run > best:
                        best = run
                return best
          `,
        },
        {
          why: "Compares `run` with `best` only on a wet day, so a run that reaches the last day is missed.",
          code: py`
            def longest_dry(rain):
                run = 0
                best = 0
                for mm in rain:
                    if mm == 0:
                        run += 1
                    else:
                        if run > best:
                            best = run
                        run = 0
                return best
          `,
        },
        {
          why: "Copies `run` into `best` on every dry day without comparing, so a later, shorter run replaces a longer one.",
          code: py`
            def longest_dry(rain):
                run = 0
                best = 0
                for mm in rain:
                    if mm == 0:
                        run += 1
                        best = run
                    else:
                        run = 0
                return best
          `,
        },
      ],
    },
    {
      id: "largest",
      type: "implement",
      title: "largest(nums) without max",
      subskills: ["accumulator"],
      prompt: [
        "Write the body of `largest(nums)`, which returns the largest number in a list that has at least one number. Do not use `max`.",
        "`nums[0]` is the first item of the list.",
      ],
      starter: py`
        def largest(nums):
            pass
      `,
      forbidden: ["max"],
      tests: [
        { call: "largest([3, 9, 2])", expected: "9" },
        { call: "largest([-5, -2, -9])", expected: "-2" },
        { call: "largest([7])", expected: "7" },
        { call: "largest([5, 1])", expected: "5" },
        { call: "largest([1, 2, 3])", expected: "3" },
        { call: "largest([2, 8, 5])", expected: "8" },
      ],
      reference: py`
        def largest(nums):
            best = nums[0]
            for x in nums:
                if x > best:
                    best = x
            return best
      `,
      alsoAccepted: [
        py`
          def largest(nums):
              best = nums[0]
              for x in nums[1:]:
                  if x > best:
                      best = x
              return best
        `,
      ],
      wrong: [
        {
          why: "Starts the accumulator at 0, so a list of negative numbers gives 0.",
          code: py`
            def largest(nums):
                best = 0
                for x in nums:
                    if x > best:
                        best = x
                return best
          `,
        },
        {
          why: "Replaces `best` on every turn without comparing, so it returns the last number.",
          code: py`
            def largest(nums):
                best = nums[0]
                for x in nums:
                    best = x
                return best
          `,
        },
        {
          why: "Calls `max`, which the task rules out: the point is to write the accumulator yourself.",
          code: py`
            def largest(nums):
                return max(nums)
          `,
        },
      ],
    },
    {
      id: "pond-weed",
      type: "scenario",
      title: "Weed on a pond",
      subskills: ["for-or-while"],
      prompt: [
        "Weed on a pond doubles the area it covers every day. It covers `weed` square metres now, and the whole pond is `pond` square metres. Both are whole numbers of at least 1.",
        "Finish `days_to_cover(weed, pond)`, which returns the number of whole days until the weed's area is at least the pond's. If it already is, the answer is 0. The starter sets up `days` and returns it.",
      ],
      starter: py`
        def days_to_cover(weed, pond):
            days = 0

            return days
      `,
      tests: [
        { call: "days_to_cover(1, 8)", expected: "3" },
        { call: "days_to_cover(3, 20)", expected: "3" },
        { call: "days_to_cover(5, 5)", expected: "0" },
        { call: "days_to_cover(9, 4)", expected: "0" },
        { call: "days_to_cover(10, 11)", expected: "1" },
        { call: "days_to_cover(1, 1000000)", expected: "20" },
      ],
      reference: py`
        def days_to_cover(weed, pond):
            days = 0
            while weed < pond:
                weed = weed * 2
                days += 1
            return days
      `,
      alsoAccepted: [
        py`
          def days_to_cover(weed, pond):
              days = 0
              while True:
                  if weed >= pond:
                      break
                  weed += weed
                  days = days + 1
              return days
        `,
        py`
          def days_to_cover(weed, pond):
              for days in range(pond + 1):
                  if weed * 2 ** days >= pond:
                      return days
        `,
      ],
      wrong: [
        {
          why: "Fixes the number of turns before the loop starts, as if the weed grew by the same amount each day: 1 to 8 gives 7 days, not 3.",
          code: py`
            def days_to_cover(weed, pond):
                days = 0
                for _ in range(weed, pond, weed):
                    days += 1
                return days
          `,
        },
        {
          why: "Tests `weed <= pond`, so it goes on for one more day when the weed exactly fills the pond.",
          code: py`
            def days_to_cover(weed, pond):
                days = 0
                while weed <= pond:
                    weed = weed * 2
                    days += 1
                return days
          `,
        },
        {
          why: "Tests the area once with `if`, so it never counts past day 1.",
          code: py`
            def days_to_cover(weed, pond):
                days = 0
                if weed < pond:
                    weed = weed * 2
                    days += 1
                return days
          `,
        },
      ],
    },
    {
      id: "outfit-budget",
      type: "scenario",
      title: "Outfits within a budget",
      subskills: ["nested-loops"],
      prompt: [
        "An outfit is one shirt and one skirt, and any shirt goes with any skirt. `shirts` and `skirts` are lists of prices in whole pounds, and one list may be longer than the other.",
        "Finish `outfits(shirts, skirts, budget)`, which returns how many different outfits cost `budget` or less in total. Two shirts at the same price are still two different shirts, and so are two skirts. If either list is empty, the answer is 0. The starter sets up `count` and returns it.",
      ],
      starter: py`
        def outfits(shirts, skirts, budget):
            count = 0

            return count
      `,
      tests: [
        { call: "outfits([10, 20], [15, 30], 40)", expected: "3" },
        { call: "outfits([10, 20, 30], [5], 25)", expected: "2" },
        { call: "outfits([8, 8], [7, 7], 15)", expected: "4" },
        { call: "outfits([50], [60, 40, 45], 100)", expected: "2" },
        { call: "outfits([], [5, 6], 100)", expected: "0" },
        { call: "outfits([5, 6], [], 100)", expected: "0" },
      ],
      reference: py`
        def outfits(shirts, skirts, budget):
            count = 0
            for shirt in shirts:
                for skirt in skirts:
                    if shirt + skirt <= budget:
                        count += 1
            return count
      `,
      alsoAccepted: [
        py`
          def outfits(shirts, skirts, budget):
              count = 0
              for i in range(len(shirts)):
                  for j in range(len(skirts)):
                      if shirts[i] + skirts[j] > budget:
                          continue
                      count = count + 1
              return count
        `,
        py`
          def outfits(shirts, skirts, budget):
              totals = []
              for skirt in skirts:
                  for shirt in shirts:
                      totals.append(shirt + skirt)
              count = 0
              for total in totals:
                  if total <= budget:
                      count += 1
              return count
        `,
      ],
      wrong: [
        {
          why: "Walks both lists together with one loop, so the first shirt is only ever tried with the first skirt.",
          code: py`
            def outfits(shirts, skirts, budget):
                count = 0
                for i in range(min(len(shirts), len(skirts))):
                    if shirts[i] + skirts[i] <= budget:
                        count += 1
                return count
          `,
        },
        {
          why: "Puts the two loops one after the other, so it counts single items and never adds a shirt to a skirt.",
          code: py`
            def outfits(shirts, skirts, budget):
                count = 0
                for shirt in shirts:
                    if shirt <= budget:
                        count += 1
                for skirt in skirts:
                    if skirt <= budget:
                        count += 1
                return count
          `,
        },
        {
          why: "Leaves the inner loop with `break` after the first skirt that fits, so each shirt counts at most once.",
          code: py`
            def outfits(shirts, skirts, budget):
                count = 0
                for shirt in shirts:
                    for skirt in skirts:
                        if shirt + skirt <= budget:
                            count += 1
                            break
                return count
          `,
        },
        {
          why: "Writes `<`, so an outfit that costs exactly the budget is left out.",
          code: py`
            def outfits(shirts, skirts, budget):
                count = 0
                for shirt in shirts:
                    for skirt in skirts:
                        if shirt + skirt < budget:
                            count += 1
                return count
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "input", type: "sequence" },
      { id: "frame", type: "frames" },
    ],
    programs: [
      {
        id: "count-passes",
        code: py`
          count = 0
          for s in scores:
              if s >= mark:
                  count += 1
          print(count)
        `,
        bind: [
          {
            type: "sequence",
            arrays: [{ expr: "scores", pointers: [{ name: "s", expr: "loop_index(2)" }] }],
          },
          { type: "frames", names: ["mark", "s", "count"] },
        ],
      },
      {
        id: "total-until-negative",
        code: py`
          total = 0
          i = 0
          while i < len(nums) and nums[i] >= 0:
              total += nums[i]
              i += 1
          print(total)
        `,
        bind: [
          { type: "sequence", arrays: [{ expr: "nums", pointers: [{ name: "i", expr: "i" }] }] },
          { type: "frames", names: ["i", "total"] },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "scores = [72, 45, 50, 38], mark = 50",
        program: "count-passes",
        setup: "scores = [72, 45, 50, 38]\nmark = 50",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "Start the count at 0, the answer when no score passes.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 2,
            caption: "Take 72.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "s",
                        value: 72,
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            caption: "72 is at least 50.",
            result: {
              expr: "s >= mark",
              value: true,
            },
            ask: {
              kind: "choice",
              prompt: "Is `s >= mark` True or False?",
              options: ["True", "False"],
              answer: "True",
              check: {
                expr: "s >= mark",
                expected: "True",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "s",
                        value: 72,
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 4,
            caption: "Add one: `count` is 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "s",
                        value: 72,
                      },
                      {
                        name: "count",
                        value: 1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 2,
            caption: "Take 45.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "s",
                        value: 45,
                      },
                      {
                        name: "count",
                        value: 1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            caption: "45 is below 50, so skip the add.",
            result: {
              expr: "s >= mark",
              value: false,
            },
            ask: {
              kind: "choice",
              prompt: "Which line runs next?",
              options: ["2", "4"],
              answer: "2",
              check: {
                expr: "next_line",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "s",
                        value: 45,
                      },
                      {
                        name: "count",
                        value: 1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 2,
            caption: "Take 50.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "s",
                        value: 50,
                      },
                      {
                        name: "count",
                        value: 1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            caption: "50 is at least 50: `>=` includes the mark itself.",
            result: {
              expr: "s >= mark",
              value: true,
            },
            ask: {
              kind: "choice",
              prompt: "Is `s >= mark` True or False?",
              options: ["True", "False"],
              answer: "True",
              check: {
                expr: "s >= mark",
                expected: "True",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "s",
                        value: 50,
                      },
                      {
                        name: "count",
                        value: 1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 4,
            caption: "Add one: `count` is 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "s",
                        value: 50,
                      },
                      {
                        name: "count",
                        value: 2,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 2,
            caption: "Take 38.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: 3,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "s",
                        value: 38,
                      },
                      {
                        name: "count",
                        value: 2,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            caption: "38 is below 50, so skip the add.",
            result: {
              expr: "s >= mark",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: 3,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "s",
                        value: 38,
                      },
                      {
                        name: "count",
                        value: 2,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 2,
            caption: "No scores are left, so the loop ends. `s` keeps its last value.",
            ask: {
              kind: "value",
              prompt: "What is `s` now?",
              answer: "38",
              check: {
                expr: "s",
                expected: "38",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "s",
                        value: 38,
                      },
                      {
                        name: "count",
                        value: 2,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 5,
            caption: "Use the accumulator after the loop: print 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [72, 45, 50, 38],
                    pointers: [
                      {
                        name: "s",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "s",
                        value: 38,
                      },
                      {
                        name: "count",
                        value: 2,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "scores = [], mark = 50",
        program: "count-passes",
        setup: "scores = []\nmark = 50",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "Start the count at 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [],
                    pointers: [
                      {
                        name: "s",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 2,
            caption: "The list is empty, so the loop body never runs.",
            ask: {
              kind: "choice",
              prompt: "Which line runs next?",
              options: ["3", "5"],
              answer: "5",
              check: {
                expr: "next_line",
                expected: "5",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [],
                    pointers: [
                      {
                        name: "s",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 5,
            caption: "Print 0: the start value is the answer for an empty input.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "scores",
                    cells: [],
                    pointers: [
                      {
                        name: "s",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "mark",
                        value: 50,
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "nums = [4, 2, -1, 5]",
        program: "total-until-negative",
        setup: "nums = [4, 2, -1, 5]",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "Start the total at 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 2, -1, 5],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "total",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 2,
            caption:
              "Start the index at 0. `nums[i]` is the item at position `i`, counting from 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 2, -1, 5],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "i",
                        value: 0,
                      },
                      {
                        name: "total",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            caption: "`nums[0]` is 4, not negative, so enter the loop.",
            result: {
              expr: "i < len(nums) and nums[i] >= 0",
              value: true,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 2, -1, 5],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "i",
                        value: 0,
                      },
                      {
                        name: "total",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 4,
            caption: "Add 4: `total` is 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 2, -1, 5],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "i",
                        value: 0,
                      },
                      {
                        name: "total",
                        value: 4,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 5,
            caption: "Move the index on to 1. Without this line the loop would never end.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 2, -1, 5],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "i",
                        value: 1,
                      },
                      {
                        name: "total",
                        value: 4,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            caption: "`nums[1]` is 2, so go round again.",
            result: {
              expr: "i < len(nums) and nums[i] >= 0",
              value: true,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 2, -1, 5],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "i",
                        value: 1,
                      },
                      {
                        name: "total",
                        value: 4,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 4,
            caption: "Add 2: `total` is 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 2, -1, 5],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "i",
                        value: 1,
                      },
                      {
                        name: "total",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 5,
            caption: "Move the index on to 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 2, -1, 5],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "i",
                        value: 2,
                      },
                      {
                        name: "total",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            caption:
              "`nums[2]` is -1, so the condition is False and the loop stops. The 5 is never read.",
            result: {
              expr: "i < len(nums) and nums[i] >= 0",
              value: false,
            },
            ask: {
              kind: "choice",
              prompt: "Does the loop run again?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "nums[i] >= 0",
                expected: "False",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 2, -1, 5],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "i",
                        value: 2,
                      },
                      {
                        name: "total",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 6,
            caption: "Print the total of the readings before the first negative, 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [4, 2, -1, 5],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "i",
                        value: 2,
                      },
                      {
                        name: "total",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [],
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
      id: "count-evens",
      kind: "code",
      title: "count_evens(nums)",
      subskills: ["accumulator"],
      statement: [
        "A raffle gives a prize to every even ticket number drawn.",
        "Write the body of `count_evens(nums)`, which returns how many numbers in `nums` are even. Write the counting yourself: do not use `len` or `sum`.",
      ],
      starter: py`
        def count_evens(nums):
            pass
      `,
      forbidden: ["len", "sum"],
      tests: [
        { call: "count_evens([1, 2, 3, 4, 6])", expected: "3" },
        { call: "count_evens([])", expected: "0" },
        { call: "count_evens([1, 3, 5])", expected: "0" },
        { call: "count_evens([-2, 0, 7])", expected: "2" },
        { call: "count_evens([2, 4, 5])", expected: "2" },
      ],
      reference: py`
        def count_evens(nums):
            count = 0
            for x in nums:
                if x % 2 == 0:
                    count += 1
            return count
      `,
      alsoAccepted: [
        py`
          def count_evens(nums):
              count = 0
              for x in nums:
                  if x % 2 == 1:
                      continue
                  count = count + 1
              return count
        `,
      ],
      wrong: [
        {
          why: "Uses `//` where it needs `%`, so it tests whether half the number is 0 instead of whether the remainder is 0.",
          code: py`
            def count_evens(nums):
                count = 0
                for x in nums:
                    if x // 2 == 0:
                        count += 1
                return count
          `,
        },
        {
          why: "Sets the count back to 0 inside the loop, so the answer is at most 1.",
          code: py`
            def count_evens(nums):
                for x in nums:
                    count = 0
                    if x % 2 == 0:
                        count += 1
                return count
          `,
        },
        {
          why: "Uses `len`, which the task rules out: the point is to write the counter yourself.",
          code: py`
            def count_evens(nums):
                return len([x for x in nums if x % 2 == 0])
          `,
        },
      ],
    },
    {
      id: "first-negative",
      kind: "code",
      title: "first_negative(nums)",
      subskills: ["break-and-continue", "for-or-while"],
      statement: [
        'A freezer logs its temperature as a list of readings. The first reading below 0 is the one that matters. After it, the sensor sometimes writes the text `"ERR"` instead of a number.',
        "Write the body of `first_negative(nums)`, which returns the first negative reading, or `None` when there is none. Stop reading as soon as you find it: the readings after it may not be numbers. A `return` inside the loop ends the function at once.",
      ],
      starter: py`
        def first_negative(nums):
            pass
      `,
      tests: [
        { call: "first_negative([4, 2, -3, 5, -8])", expected: "-3" },
        { call: "first_negative([1, 2])", expected: "None" },
        { call: "first_negative([])", expected: "None" },
        { call: "first_negative([-1])", expected: "-1" },
        { call: "first_negative([0, 3])", expected: "None" },
        { call: 'first_negative([5, 0, -2, "ERR"])', expected: "-2" },
      ],
      reference: py`
        def first_negative(nums):
            for x in nums:
                if x < 0:
                    return x
            return None
      `,
      alsoAccepted: [
        py`
          def first_negative(nums):
              found = None
              for x in nums:
                  if x < 0:
                      found = x
                      break
              return found
        `,
        py`
          def first_negative(nums):
              i = 0
              while i < len(nums) and nums[i] >= 0:
                  i += 1
              if i < len(nums):
                  return nums[i]
              return None
        `,
      ],
      wrong: [
        {
          why: "Keeps going after a match, so a later negative overwrites the first, and the loop reaches the text that follows.",
          code: py`
            def first_negative(nums):
                found = None
                for x in nums:
                    if x < 0:
                        found = x
                return found
          `,
        },
        {
          why: "Writes `x <= 0`, so a reading of exactly 0 counts as negative.",
          code: py`
            def first_negative(nums):
                for x in nums:
                    if x <= 0:
                        return x
                return None
          `,
        },
        {
          why: "Returns `None` from an `else` inside the loop, so only the first reading is ever checked.",
          code: py`
            def first_negative(nums):
                for x in nums:
                    if x < 0:
                        return x
                    else:
                        return None
          `,
        },
      ],
    },
    {
      id: "multiplication-table",
      kind: "code",
      title: "multiplication_table(n)",
      subskills: ["nested-loops", "range-values"],
      statement: [
        "A times-table poster has one row for each number from 1 to n, and each row holds that number times 1, 2 and so on up to n.",
        "Write the body of `multiplication_table(n)` with two nested loops. It returns a list of rows, each row a list of ints. For `n = 0` it returns an empty list.",
        "Start a list as `[]` and add a value to its end with `row.append(value)`; the table is a list that you append each finished row to.",
      ],
      starter: py`
        def multiplication_table(n):
            pass
      `,
      tests: [
        { call: "multiplication_table(3)", expected: "[[1, 2, 3], [2, 4, 6], [3, 6, 9]]" },
        { call: "multiplication_table(1)", expected: "[[1]]" },
        { call: "multiplication_table(0)", expected: "[]" },
        { call: "multiplication_table(5)[4]", expected: "[5, 10, 15, 20, 25]" },
      ],
      reference: py`
        def multiplication_table(n):
            table = []
            for i in range(1, n + 1):
                row = []
                for j in range(1, n + 1):
                    row.append(i * j)
                table.append(row)
            return table
      `,
      wrong: [
        {
          why: "Uses `range(n)`, so the table starts at 0 and stops one row and one column short of n.",
          code: py`
            def multiplication_table(n):
                table = []
                for i in range(n):
                    row = []
                    for j in range(n):
                        row.append(i * j)
                    table.append(row)
                return table
          `,
        },
        {
          why: "Creates `row` once, before the outer loop, so every row of the table is the same list, which keeps growing.",
          code: py`
            def multiplication_table(n):
                table = []
                row = []
                for i in range(1, n + 1):
                    for j in range(1, n + 1):
                        row.append(i * j)
                    table.append(row)
                return table
          `,
        },
        {
          why: "Appends the row inside the inner loop, so each row is added n times.",
          code: py`
            def multiplication_table(n):
                table = []
                for i in range(1, n + 1):
                    row = []
                    for j in range(1, n + 1):
                        row.append(i * j)
                        table.append(row)
                return table
          `,
        },
      ],
    },
  ],

  defence: [
    '"Why a `for` loop here and not a `while` loop?"',
    '"What does your function return for an empty list, and which line decides that?"',
    '"How many times does the loop body run for a list of n items, and can it stop sooner?"',
    '"Where would a `break` change your answer, and where would a `continue`?"',
  ],
} satisfies SubconceptInput;
