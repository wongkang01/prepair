// DSA-S4.1 Big-O from Code Structure: the last Silver subconcept.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.efficiency.big-o-from-code-structure",
  code: "DSA-S4.1",
  track: "dsa",
  tier: "silver",
  subtier: 3,
  pattern: "Efficiency",
  name: "Big-O from Code Structure",
  summary:
    "Read the cost of code from its shape: count how often the busiest line runs, spot loops that halve and single lines that hide a loop, name the input that makes the code work hardest, and give the extra memory as its own figure.",
  buildsOn: [
    "dsa.values-and-control-flow.loops-and-accumulators",
    "dsa.lookup-structures.dictionaries-and-sets",
    "dsa.abstract-data-types.stack-and-queue-adts",
  ],
  followedBy: [
    "dsa.arrays.hash-tracking",
    "dsa.searching-and-sorting.binary-search-basics",
    "dsa.searching-and-sorting.elementary-sorting",
    "dsa.stacks.monotonic-stack",
    "dsa.dynamic-programming.one-dimensional-dp",
    "dsa.binary-search.rotated-and-peaked-arrays",
    "dsa.two-pointers-and-windows.variable-length-sliding-window",
    "dsa.arrays.complement-and-index-lookup",
    "dsa.two-pointers.converging-pointers",
    "dsa.linked-lists.fast-and-slow-pointers",
    "dsa.arrays.frequency-counting",
    "dsa.two-pointers.read-and-write-pointers",
    "dsa.linked-lists.traversal-and-deletion",
    "dsa.binary-trees.dfs-return-values",
    "dsa.array-patterns.fixed-length-sliding-window",
    "dsa.array-patterns.prefix-sums",
    "dsa.recursion.recursion-fundamentals",
    "dsa.array-patterns.single-pass-greedy",
  ],

  triggers: ["how does it scale", "too slow for large input", "n up to 100000", "nested loop"],

  primer: {
    body: [
      {
        kind: "text",
        text: "Big-O says how the work grows with the size of the input, n. Find the line that runs most often, write how many times it runs as a formula in n, then keep only the fastest-growing term and drop its constant factor. Code that does 4n + 9 steps is O(n); code that does 3n² + n steps is O(n²).",
      },
      {
        kind: "text",
        text: "Loops one after another add; a loop inside a loop multiplies. A loop whose counter is halved or doubled on every turn runs about log₂ n times, so it is O(log n). The same loop inside a loop over n items gives O(n log n), which is also the cost of `sorted`.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          size = 1
          while size < n:
              size = size * 2
        `,
      },
      {
        kind: "text",
        text: "Some single lines hide a loop. `x in a_list` compares items one by one: O(n). `x in a_set` is O(1) on average. `append` is O(1), but `insert(0, x)` shifts every item: O(n). A slice copies every item it covers, so `a[i:j]` costs j - i.",
      },
      {
        kind: "text",
        text: "Unless told otherwise, give the worst case: the input of size n that makes the code do the most work. Name that input, not just its size.",
      },
      {
        kind: "text",
        text: "Space complexity is a second answer, not part of the first: the extra memory the code allocates as n grows, not counting the input itself.",
      },
    ],
    links: [],
    references: [
      {
        title: "Python wiki: TimeComplexity",
        url: "https://wiki.python.org/moin/TimeComplexity",
      },
    ],
  },

  rubric: {
    subskills: [
      {
        id: "loop-nest",
        title: "Loop nests",
        statement: "Count the dominant operation of a loop nest and give its order of growth.",
        opening:
          '"A loop over `range(n)` holds a loop over `range(17)`. After it comes a loop over `range(n)` that holds a loop over `range(n)`. How many times does the innermost work run in total, and what is the order of growth?"',
        level4:
          '"The first nest runs its body 17 times per outer turn, so 17n. The second runs n times n, so n squared. In total n squared plus 17n. The n squared term grows fastest, so the code is O(n squared); the 17n part and the constant 17 drop out. Doubling n roughly quadruples the work once n is large. For n of 0 nothing runs. If the second inner loop were `range(i)`, it would run n(n - 1) / 2 times, still O(n squared), because halving is a constant factor."',
        belowLevel4:
          "The player adds the loop sizes instead of multiplying them, or keeps the constants, as in O(n² + 17n).",
        followUps: [
          {
            when: "The player says O(n + 17).",
            ask: '"For n = 4, write out how many times the first inner body runs on each outer turn. What is the total?"',
          },
        ],
      },
      {
        id: "log-n",
        title: "Halving and log n",
        statement:
          "Recognise O(log n) from halving, and O(n log n) from a halving loop inside a linear loop or from sorting.",
        opening:
          '"A loop starts with `k = n` and does `k = k // 3` until `k` is 0. How many turns does it take for n = 240, and what is its order of growth? What if it sits inside `for i in range(n)`?"',
        level4:
          '"240, 80, 26, 8, 2, 0: five turns. Each turn divides by 3, so it takes about log base 3 of n turns, which is O(log n); the base is a constant factor and drops out. Inside a loop over n it runs once per outer turn, so O(n log n), the same order as sorting with `sorted`. The tell is that the counter shrinks by a factor, not by a fixed step: `k = k - 3` would be O(n). For n of 0 the loop never runs."',
        belowLevel4:
          "The player calls any `while` loop O(n), or cannot say why multiplying n by a large factor adds only a few turns.",
        followUps: [
          {
            when: "The player says the loop is O(n).",
            ask: '"How many more turns does it take if n is three times as large?"',
          },
        ],
      },
      {
        id: "op-costs",
        title: "Cost of operations",
        statement:
          "State the cost of common operations: `in` on a list against a set, `append` against `insert(0, x)`, and slicing.",
        opening:
          '"`users` is a list of 50,000 names. What does each of these cost: `name in users`, `users.append(name)`, `users.insert(0, name)`, `users[200:900]`? And `name in user_set`?"',
        level4:
          '"`name in users` compares names one by one, so up to 50,000 comparisons: O(n). `append` writes after the last item: O(1). `insert(0, name)` shifts all 50,000 names one place: O(n). The slice copies the 700 names it covers: O(k) for k items, whatever the list length. `name in user_set` hashes the name and looks in one place: O(1) on average. So one of these inside a loop over n names is the difference between O(n) and O(n squared). Building the set costs O(n) once, so it pays off when I test membership more than a few times."',
        belowLevel4: "The player treats every built-in call as O(1), or thinks a slice is free.",
        followUps: [
          {
            when: "The player says a slice costs O(1).",
            ask: '"After `b = a[1:]`, change `b[0]`. Does `a` change? What does that tell you about the work the slice did?"',
          },
        ],
      },
      {
        id: "worst-case",
        title: "Worst-case input",
        statement: "Give the worst-case input for a piece of code.",
        opening:
          '"`first_gap(days)` loops `i` from 1 and returns `i` as soon as `days[i] - days[i - 1] > 1`, or -1 at the end. For a list of length n, which input makes it work hardest, and which the least?"',
        level4:
          '"The worst case is a list with no gap at all, such as consecutive days, or a gap only between the last two: the loop runs all n - 1 turns, so O(n). The best case is a gap between the first two days: one comparison, then it returns. Big-O for the function is the worst case, O(n), unless I am told to give the average. An empty or one-item list does no comparisons. I name the input, not just the size, because two inputs of the same length can cost 1 step or n - 1."',
        belowLevel4:
          'The player gives a size ("a big list") instead of an arrangement, or gives the best case as the cost.',
      },
      {
        id: "space",
        title: "Space separately",
        statement: "State space complexity separately from time complexity.",
        opening:
          '"One function returns a new list of n temperatures converted from Celsius to Fahrenheit. Another prints each converted temperature as it goes. Give the time and the extra space of each."',
        level4:
          '"Both take O(n) time: one pass with constant work per temperature. The first allocates an output list of n numbers, so O(n) extra space. The second keeps only the value it is printing, so O(1) extra space; printed lines are not memory it holds. I do not count the input, which exists either way. I watch for hidden copies: looping over `temps[1:]` copies the list, which would make the second function O(n) space too. Time and space can move in opposite directions: a set can bring a search down to O(n) time at the price of O(n) space. For an empty list both use no extra space."',
        belowLevel4: "The player gives one Big-O for both, or counts the input as extra space.",
      },
    ],
  },

  drills: [
    {
      id: "count-the-work",
      type: "trace",
      title: "work(4) and work(8)",
      subskills: ["loop-nest"],
      prompt: [
        "`range(0, n, 2)` counts 0, 2, 4 and so on while below `n`.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def work(n):
            ops = 0
            for i in range(n):
                for j in range(0, n, 2):
                    ops += 1
            for k in range(3 * n):
                ops += 1
            return ops


        print(work(4), work(8))
      `,
      checkpoints: [
        {
          question: "How many times does line 5 run in `work(4)`?",
          answer: "8: 4 outer turns, each with 2 inner turns (j is 0 and 2).",
          check: { kind: "runs", line: 5, when: "n == 4", expected: 8 },
        },
        {
          question: "How many times does line 5 run in `work(8)`?",
          answer: "32: 8 outer turns of 4 inner turns.",
          check: { kind: "runs", line: 5, when: "n == 8", expected: 32 },
        },
        {
          question: "How many times does line 7 run in `work(8)`?",
          answer: "24, which is 3 times 8.",
          check: { kind: "runs", line: 7, when: "n == 8", expected: 24 },
        },
        {
          question: "What is printed?",
          answer: "`20 56`",
          check: { kind: "stdout", expected: "20 56\n" },
        },
        {
          question: "Write the total for an even n as a formula, and give its Big-O.",
          answer:
            "n times n / 2 for the nest, plus 3n for the second loop: n² / 2 + 3n. The n² term wins, so O(n²); the half and the 3n drop out.",
          check: { kind: "judged" },
        },
        {
          question:
            "n doubled from 4 to 8. Why did line 5's count go up four times but line 7's only twice?",
          answer:
            "Line 5 sits in two loops that both grow with n, so doubling n doubles each of them. Line 7 sits in one.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "halvings",
      type: "trace",
      title: "Halving, once and n times",
      subskills: ["log-n"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def halvings(n):
            steps = 0
            while n > 1:
                n = n // 2
                steps += 1
            return steps


        def total_halvings(n):
            total = 0
            for i in range(1, n + 1):
                total += halvings(i)
            return total


        print(halvings(100), halvings(1000))
        print(total_halvings(8))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer:
            "`6 9`, then `13`. 100 halves through 50, 25, 12, 6, 3 and 1. Making n ten times larger added only three halvings, because 2 × 2 × 2 is close to 10.",
          check: { kind: "stdout", expected: "6 9\n13\n" },
        },
        {
          question: "What is `total` after each turn of the loop in `total_halvings(8)`?",
          answer: "0, 1, 2, 4, 6, 8, 10 and 13.",
          check: {
            kind: "value",
            expr: "total",
            expected: "[0, 1, 2, 4, 6, 8, 10, 13]",
            at: { line: 11, when: "loop_index(11) >= 1", hit: "all" },
          },
        },
        {
          question: "How many times does line 4 run inside `total_halvings(8)`?",
          answer: "13: 0 + 1 + 1 + 2 + 2 + 2 + 2 + 3 for i from 1 to 8.",
          check: {
            kind: "runs",
            line: 4,
            when: "'total_halvings' in call_stack()",
            expected: 13,
          },
        },
        {
          question: "What is the Big-O of `halvings(n)`, and of `total_halvings(n)`?",
          answer:
            "`halvings` is O(log n): it runs about log₂ n times. `total_halvings` calls it once for each of n values, each at most log₂ n turns, so O(n log n).",
          check: { kind: "judged" },
        },
        {
          question:
            "If line 4 were `n = n - 2`, what would `halvings(1000)` return, and what would its Big-O be?",
          answer: "500, because the loop now takes off a fixed amount each turn. That is O(n).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "five-snippets",
      type: "predict",
      title: "Five functions at n = 8 and n = 16",
      subskills: ["loop-nest", "log-n"],
      prompt: [
        "Each function counts how many times its innermost line runs.",
        "Give the output without running the code.",
      ],
      program: py`
        def s1(n):
            c = 0
            for i in range(n):
                c += 1
            return c


        def s2(n):
            c = 0
            for i in range(n):
                for j in range(n):
                    c += 1
            return c


        def s3(n):
            c = 0
            i = 1
            while i < n:
                i = i * 2
                c += 1
            return c


        def s4(n):
            c = 0
            for i in range(n):
                j = n
                while j > 1:
                    j = j // 2
                    c += 1
            return c


        def s5(n):
            c = 0
            for i in range(5):
                c += 1
            return c


        for n in [8, 16]:
            print(s1(n), s2(n), s3(n), s4(n), s5(n))
      `,
      expected: { kind: "prints", stdout: "8 64 3 24 5\n16 256 4 64 5\n" },
      explanation: [
        "`s1` doubles when n doubles: O(n). `s2` goes up four times: O(n²).",
        "`s3` gains one turn when n doubles: O(log n). `s4` runs that halving loop once per outer turn, so its count is n times log₂ n: O(n log n).",
        "`s5` never looks at n: O(1), whatever the input.",
      ],
    },
    {
      id: "slice-in-a-loop",
      type: "trace",
      title: "Draining a list with slices",
      subskills: ["op-costs"],
      prompt: [
        "`items[1:]` is a new list holding every item but the first.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def drain(items):
            copied = 0
            rounds = 0
            while items:
                items = items[1:]
                copied += len(items)
                rounds += 1
            return rounds, copied


        print(drain([4, 8, 1, 9, 3, 6]))
      `,
      checkpoints: [
        {
          question: "What is `copied` after the second round?",
          answer: "9: the first slice copied 5 items and the second copied 4.",
          check: { kind: "value", expr: "copied", expected: "9", at: { line: 7, hit: 2 } },
        },
        {
          question: "What is printed?",
          answer: "`(6, 15)`",
          check: { kind: "stdout", expected: "(6, 15)\n" },
        },
        {
          question:
            "For a list of n items, how many items are copied in total, and what is the Big-O?",
          answer:
            "(n - 1) + (n - 2) + ... + 0, which is n(n - 1) / 2, so O(n²), though the loop itself runs only n times.",
          check: { kind: "judged" },
        },
        {
          question: "Rewrite the idea so that visiting every item is O(n).",
          answer:
            "Loop with `for x in items` or an index that moves forward, and never build a new list: each step is then O(1).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "insert-at-front",
      type: "trace",
      title: "Which line makes report quadratic",
      subskills: ["op-costs", "worst-case"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def report(visits):
            seen = set()
            order = []
            for v in visits:
                if v not in seen:
                    seen.add(v)
                    order.insert(0, v)
            return order[:3]


        print(report(["ada", "bo", "ada", "cy", "di", "bo"]))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`['di', 'cy', 'bo']`: the newest names are at the front.",
          check: { kind: "stdout", expected: "['di', 'cy', 'bo']\n" },
        },
        {
          question: "How many times does line 7 run?",
          answer: "4, once per distinct name.",
          check: { kind: "runs", line: 7, expected: 4 },
        },
        {
          question: "Give the cost of lines 5, 7 and 8 for n visits.",
          answer:
            "Line 5 is O(1) on average, because `seen` is a set. Line 7 shifts every name already in `order`, so up to O(n). Line 8 copies 3 names, O(1) whatever n is.",
          check: { kind: "judged" },
        },
        {
          question: "Which input of n visits makes `report` slowest, and what is its Big-O then?",
          answer:
            "n different names: line 7 runs every time, shifting 0, 1, 2, ... names, about n² / 2 moves, so O(n²).",
          check: { kind: "judged" },
        },
        {
          question: "How do you keep the same output in O(n)?",
          answer:
            "`append` each new name, which is O(1), and at the end return the last three in reverse: `order[::-1][:3]` or `order[-1:-4:-1]`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "same-length",
      type: "predict",
      title: "Three inputs of the same length",
      subskills: ["worst-case"],
      prompt: [
        "From each position, `rising_steps` walks right while the next level is higher, and counts every step.",
        "Give the output without running the code.",
      ],
      program: py`
        def rising_steps(levels):
            total = 0
            for i in range(len(levels)):
                j = i
                while j + 1 < len(levels) and levels[j + 1] > levels[j]:
                    j += 1
                    total += 1
            return total


        print(rising_steps([1, 2, 3, 4, 5]))
        print(rising_steps([5, 4, 3, 2, 1]))
        print(rising_steps([1, 3, 2, 4, 5]))
      `,
      expected: { kind: "prints", stdout: "10\n0\n4\n" },
      explanation: [
        "Rising levels let every start walk to the end: 4 + 3 + 2 + 1 = 10, which is n(n - 1) / 2. That is the worst case, O(n²).",
        "Falling levels stop every walk at once: 0 steps, the best case, where only the outer loop's n turns remain, O(n).",
        "The mixed list walks 1, 0, 2, 1 and 0 steps. Same length, very different work: the arrangement decides.",
      ],
      followUps: [
        {
          question: "Change line 13 so that it prints the largest possible total for six levels.",
          line: 13,
          replacement: "print(rising_steps([1, 2, 3, 4, 5, 6]))",
          expected: { kind: "prints", stdout: "10\n0\n15\n" },
        },
      ],
    },
    {
      id: "hidden-copy",
      type: "trace",
      title: "Two ways to count new highs",
      subskills: ["space"],
      prompt: [
        "Both functions count how many prices set a new high.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def highs_list(prices):
            highs = []
            top = prices[0]
            for p in prices:
                if p > top:
                    top = p
                    highs.append(p)
            return len(highs)


        def highs_count(prices):
            count = 0
            top = prices[0]
            for p in prices[1:]:
                if p > top:
                    top = p
                    count += 1
            return count


        data = [3, 1, 4, 1, 5, 9, 2, 6]
        print(highs_list(data), highs_count(data))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`3 3`: the new highs are 4, 5 and 9.",
          check: { kind: "stdout", expected: "3 3\n" },
        },
        {
          question: "What is `highs` when `highs_list` returns?",
          answer: "`[4, 5, 9]`",
          check: { kind: "value", expr: "highs", expected: "[4, 5, 9]", at: { line: 8 } },
        },
        {
          question: "What is the time complexity of each function?",
          answer:
            "O(n) for both: one pass with O(1) work per price, plus a slice of n - 1 items in `highs_count`.",
          check: { kind: "judged" },
        },
        {
          question: "What is the worst-case extra space of `highs_list`, and for which input?",
          answer: "O(n): prices that rise all the way make `highs` hold n - 1 numbers.",
          check: { kind: "judged" },
        },
        {
          question: "`highs_count` keeps only two numbers. Is its extra space O(1)? Why?",
          answer:
            "No. `prices[1:]` builds a copy of n - 1 prices before the loop starts, so it is O(n). Looping over `range(1, len(prices))` and reading `prices[i]` makes it O(1).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "blocked-orders",
      type: "implement",
      title: "flagged(orders, blocked) in linear time",
      subskills: ["op-costs"],
      prompt: [
        "A shop holds `orders` as `(order_id, customer)` pairs and a list `blocked` of customers it will not serve. The function below returns the ids of orders from blocked customers, in order. It gives the right answer for a list, and is too slow when both lists hold hundreds of thousands of entries.",
        "Rewrite `flagged` so it runs in O(n + m) time for n orders and m blocked customers, and returns the same list.",
        "Read `blocked` only once. Some tests pass it as an iterator, which hands out its items a single time and is then empty, so code that searches `blocked` again for each order misses names.",
      ],
      starter: py`
        def flagged(orders, blocked):
            out = []
            for order_id, customer in orders:
                if customer in blocked:
                    out.append(order_id)
            return out
      `,
      tests: [
        {
          call: 'flagged([(1, "kim"), (2, "lee"), (3, "kim")], ["kim"])',
          expected: "[1, 3]",
        },
        { call: 'flagged([(5, "ann")], [])', expected: "[]" },
        { call: 'flagged([], ["ann"])', expected: "[]" },
        {
          call: 'flagged([(1, "kim"), (2, "lee"), (3, "kim"), (4, "ann")], iter(["ann", "kim"]))',
          expected: "[1, 3, 4]",
        },
        {
          call: 'flagged([(9, "zed"), (4, "amy"), (7, "zed")], ["zed", "amy", "zed"])',
          expected: "[9, 4, 7]",
        },
        {
          setup: "blocked = list(range(0, 400000, 2))\norders = [(i, i) for i in range(200000)]",
          call: "len(flagged(orders, blocked))",
          expected: "100000",
        },
      ],
      reference: py`
        def flagged(orders, blocked):
            banned = set(blocked)
            out = []
            for order_id, customer in orders:
                if customer in banned:
                    out.append(order_id)
            return out
      `,
      alsoAccepted: [
        py`
          def flagged(orders, blocked):
              banned = set(blocked)
              return [order_id for order_id, customer in orders if customer in banned]
        `,
      ],
      wrong: [
        {
          why: "Builds the set inside the loop, so every order pays O(m) to rebuild it: still O(n × m). It also reads `blocked` once per order, so with an iterator only the first order sees any blocked names.",
          code: py`
            def flagged(orders, blocked):
                out = []
                for order_id, customer in orders:
                    if customer in set(blocked):
                        out.append(order_id)
                return out
          `,
        },
        {
          why: "Collects the ids in a set, which loses their order and is not a list.",
          code: py`
            def flagged(orders, blocked):
                banned = set(blocked)
                out = set()
                for order_id, customer in orders:
                    if customer in banned:
                        out.add(order_id)
                return out
          `,
        },
        {
          why: "Turns `blocked` into a set but then tests membership in `blocked` again, so nothing got faster, and once the set has read an iterator, every later test finds nothing.",
          code: py`
            def flagged(orders, blocked):
                banned = set(blocked)
                out = []
                for order_id, customer in orders:
                    if customer in blocked:
                        out.append(order_id)
                return out
          `,
        },
      ],
    },
    {
      id: "knockout-rounds",
      type: "implement",
      title: "rounds(players)",
      subskills: ["log-n"],
      prompt: [
        "In a knockout tournament each round pairs the players still in, and each pair sends one winner on. With an odd number, one player sits out and goes on too, so 5 players leave 3.",
        "Write `rounds(players)`, which returns how many rounds it takes to get down to one winner. Do it with a loop, without `import`, `math`, `log2` or `bit_length`.",
      ],
      starter: py`
        def rounds(players):
            pass
      `,
      forbidden: ["math", "log2", "bit_length", "import"],
      tests: [
        { call: "rounds(8)", expected: "3" },
        { call: "rounds(5)", expected: "3" },
        { call: "rounds(1)", expected: "0" },
        { call: "rounds(2)", expected: "1" },
        { call: "rounds(1000000)", expected: "20" },
        { call: "rounds(10 ** 18)", expected: "60" },
      ],
      reference: py`
        def rounds(players):
            count = 0
            while players > 1:
                players = (players + 1) // 2
                count += 1
            return count
      `,
      alsoAccepted: [
        py`
          def rounds(players):
              count = 0
              while players > 1:
                  players = players // 2 + players % 2
                  count += 1
              return count
        `,
      ],
      wrong: [
        {
          why: "Drops the player who sits out, so 5 players become 2 instead of 3 and one round goes missing.",
          code: py`
            def rounds(players):
                count = 0
                while players > 1:
                    players = players // 2
                    count += 1
                return count
          `,
        },
        {
          why: "Loops while `players > 0`, so it keeps halving after one winner is left and counts a round too many.",
          code: py`
            def rounds(players):
                count = 0
                while players > 0:
                    players = players // 2
                    count += 1
                return count
          `,
        },
        {
          why: "Removes one player per step, which counts matches, not rounds, and is O(n): it gives 7 for 8 players and runs out of time on large n.",
          code: py`
            def rounds(players):
                count = 0
                while players > 1:
                    players = players - 1
                    count += 1
                return count
          `,
        },
      ],
    },
    {
      id: "name-the-cost",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["loop-nest", "op-costs"],
      prompt: [
        "Each statement is shown without a label.",
        "Say whether it is a cost question, and if so give the Big-O and the line or loop responsible. Otherwise say what it needs instead.",
      ],
      statements: [
        {
          text: "A clean-up job keeps each new email address with `if addr not in kept: kept.append(addr)`, where `kept` starts as an empty list. It takes a moment for 500 addresses and is too slow for large input of 500,000.",
          answer: "Big-O: `addr not in kept` scans a list, so the job is O(n²)",
          subconcept: "dsa.efficiency.big-o-from-code-structure",
          why: '"Too slow for large input" points at cost. The membership test on a list is O(n) inside a loop over n, so making `kept` a set brings it to O(n).',
        },
        {
          text: "The task says n up to 100000, and the first idea compares every item with every other item. Will it finish in a few seconds?",
          answer: "Big-O: about 5,000,000,000 comparisons, too many; aim for O(n log n) or O(n)",
          subconcept: "dsa.efficiency.big-o-from-code-structure",
          why: '"N up to 100000" sets a budget. Every pair is n(n - 1) / 2, about 5 × 10⁹, far more than Python can run in a few seconds.',
        },
        {
          text: "An interviewer points at a nested loop that runs over the same list of n orders in both loops, and asks what happens to the running time when the list doubles.",
          answer: "Big-O: O(n²), so double n and the work goes up about four times",
          subconcept: "dsa.efficiency.big-o-from-code-structure",
          why: '"Nested loop" over the same input multiplies n by n.',
        },
        {
          text: "A diary app stores entries newest first with `entries.insert(0, e)` for each of n entries, and the team asks how does it scale as the diary grows.",
          answer: "Big-O: the `insert(0, e)` makes it O(n²)",
          subconcept: "dsa.efficiency.big-o-from-code-structure",
          why: '"How does it scale" asks for a growth rate. Each insert at the front shifts every entry, so n inserts cost about n² / 2 moves; appending and reading backwards is O(n).',
        },
        {
          text: "A game hides a number between 1 and a million; after each try the player is told to guess higher or lower.",
          answer: "Not this: needs binary search (DSA-G1.2)",
          subconcept: "dsa.searching-and-sorting.binary-search-basics",
          why: '"Guess higher or lower" is binary search, DSA-G1.2. Halving the range on every guess takes about 20 guesses.',
        },
        {
          text: "A gate scanner must say whether any ticket code scanned today was seen before.",
          answer: "Not this: needs hash tracking (DSA-G2.1)",
          subconcept: "dsa.arrays.hash-tracking",
          why: '"Seen before" is a seen set, DSA-G2.1.',
        },
        {
          text: "Arrange the finishing times in order before printing the podium.",
          answer: "Not this: needs sorting (DSA-G1.3)",
          subconcept: "dsa.searching-and-sorting.elementary-sorting",
          why: '"Arrange the finishing times in order" asks for a sort, DSA-G1.3, which costs O(n log n) with `sorted`.',
        },
        {
          text: "An order form must reject invalid input, such as a negative quantity, with a clear message.",
          answer: "Not a cost question: raise an exception (DSA-S3.2)",
          subconcept: "dsa.abstract-data-types.exceptions",
          why: '"Invalid input" is about what to do with a bad value, DSA-S3.2, not about how the work grows.',
        },
        {
          text: "Print jobs must come out in arrival order.",
          answer: "Not a cost question: a queue (DSA-S3.1)",
          subconcept: "dsa.abstract-data-types.stack-and-queue-adts",
          why: '"In arrival order" is a queue, DSA-S3.1. Cost enters only when choosing a `deque` over a list.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "items", type: "sequence" },
      { id: "frame", type: "frames" },
    ],
    programs: [
      {
        id: "all-pairs",
        code: py`
          def pairs(items):
              n = len(items)
              ops = 0
              for i in range(n):
                  for j in range(i + 1, n):
                      ops += 1
              return ops
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "items",
                pointers: [
                  { name: "i", expr: "i" },
                  { name: "j", expr: "j" },
                ],
              },
            ],
          },
          { type: "frames", names: ["n", "ops"] },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'items = ["p", "q", "r", "s"]',
        program: "all-pairs",
        call: 'pairs(["p", "q", "r", "s"])',
        lines: "selected",
        steps: [
          {
            line: 3,
            caption: "4 items, so `n` is 4. Start the operation count at 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                      {
                        name: "j",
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
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 4,
                      },
                      {
                        name: "ops",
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
            line: 6,
            caption: "`i` moves to `p`. Pair it with `q`: `ops` is 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "j",
                        index: 1,
                      },
                    ],
                    highlight: [0, 1],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 4,
                      },
                      {
                        name: "ops",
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
            line: 6,
            caption: "Pair `p` with `r`: `ops` is 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "j",
                        index: 2,
                      },
                    ],
                    highlight: [0, 2],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 4,
                      },
                      {
                        name: "ops",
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
            line: 6,
            caption: "Pair `p` with `s`: `ops` is 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "j",
                        index: 3,
                      },
                    ],
                    highlight: [0, 3],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 4,
                      },
                      {
                        name: "ops",
                        value: 3,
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
            caption: "`i` moves to `q`. Pair it with `r`: `ops` is 4.",
            ask: {
              kind: "value",
              prompt: "With `i` at `q`, how many pairs will the inner loop count?",
              answer: "2",
              check: {
                expr: "n - 1 - i",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "j",
                        index: 2,
                      },
                    ],
                    highlight: [1, 2],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 4,
                      },
                      {
                        name: "ops",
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
            line: 6,
            caption: "Pair `q` with `s`: `ops` is 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "j",
                        index: 3,
                      },
                    ],
                    highlight: [1, 3],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 4,
                      },
                      {
                        name: "ops",
                        value: 5,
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
            caption: "`i` moves to `r`. Pair it with `s`: `ops` is 6.",
            ask: {
              kind: "value",
              prompt: "With `i` at `r`, how many pairs will the inner loop count?",
              answer: "1",
              check: {
                expr: "n - 1 - i",
                expected: "1",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                      {
                        name: "j",
                        index: 3,
                      },
                    ],
                    highlight: [2, 3],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 4,
                      },
                      {
                        name: "ops",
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
            line: 7,
            caption: "Return 6: 4 \u00d7 3 / 2 pairs, one count each.",
            ask: {
              kind: "value",
              prompt: "How many times did the inner body run for 4 items?",
              answer: "6",
              check: {
                expr: "ops",
                expected: "6",
              },
            },
            returns: 6,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                      {
                        name: "j",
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
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 4,
                      },
                      {
                        name: "ops",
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
      {
        id: "B",
        label: 'items = ["p", "q", "r", "s", "t", "u"]',
        program: "all-pairs",
        call: 'pairs(["p", "q", "r", "s", "t", "u"])',
        lines: "selected",
        steps: [
          {
            line: 3,
            caption: "6 items, so `n` is 6. Start the operation count at 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                      {
                        name: "j",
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
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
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
            line: 6,
            caption: "`i` moves to `p`. Pair it with `q`: `ops` is 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "j",
                        index: 1,
                      },
                    ],
                    highlight: [0, 1],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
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
            line: 6,
            caption: "Pair `p` with `r`: `ops` is 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "j",
                        index: 2,
                      },
                    ],
                    highlight: [0, 2],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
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
            line: 6,
            caption: "Pair `p` with `s`: `ops` is 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "j",
                        index: 3,
                      },
                    ],
                    highlight: [0, 3],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
                        value: 3,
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
            caption: "Pair `p` with `t`: `ops` is 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "j",
                        index: 4,
                      },
                    ],
                    highlight: [0, 4],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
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
            line: 6,
            caption: "Pair `p` with `u`: `ops` is 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "j",
                        index: 5,
                      },
                    ],
                    highlight: [0, 5],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
                        value: 5,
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
            caption: "`i` moves to `q`. Pair it with `r`: `ops` is 6.",
            ask: {
              kind: "value",
              prompt: "With `i` at `q`, how many pairs will the inner loop count?",
              answer: "4",
              check: {
                expr: "n - 1 - i",
                expected: "4",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "j",
                        index: 2,
                      },
                    ],
                    highlight: [1, 2],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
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
            caption: "Pair `q` with `s`: `ops` is 7.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "j",
                        index: 3,
                      },
                    ],
                    highlight: [1, 3],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
                        value: 7,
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
            caption: "Pair `q` with `t`: `ops` is 8.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "j",
                        index: 4,
                      },
                    ],
                    highlight: [1, 4],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
                        value: 8,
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
            caption: "Pair `q` with `u`: `ops` is 9.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "j",
                        index: 5,
                      },
                    ],
                    highlight: [1, 5],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
                        value: 9,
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
            caption: "`i` moves to `r`. Pair it with `s`: `ops` is 10.",
            ask: {
              kind: "value",
              prompt: "With `i` at `r`, how many pairs will the inner loop count?",
              answer: "3",
              check: {
                expr: "n - 1 - i",
                expected: "3",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                      {
                        name: "j",
                        index: 3,
                      },
                    ],
                    highlight: [2, 3],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
                        value: 10,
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
            caption: "Pair `r` with `t`: `ops` is 11.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                      {
                        name: "j",
                        index: 4,
                      },
                    ],
                    highlight: [2, 4],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
                        value: 11,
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
            caption: "Pair `r` with `u`: `ops` is 12.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                      {
                        name: "j",
                        index: 5,
                      },
                    ],
                    highlight: [2, 5],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
                        value: 12,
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
            caption: "`i` moves to `s`. Pair it with `t`: `ops` is 13.",
            ask: {
              kind: "value",
              prompt: "With `i` at `s`, how many pairs will the inner loop count?",
              answer: "2",
              check: {
                expr: "n - 1 - i",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                      {
                        name: "j",
                        index: 4,
                      },
                    ],
                    highlight: [3, 4],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
                        value: 13,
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
            caption: "Pair `s` with `u`: `ops` is 14.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                      {
                        name: "j",
                        index: 5,
                      },
                    ],
                    highlight: [3, 5],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
                        value: 14,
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
            caption: "`i` moves to `t`. Pair it with `u`: `ops` is 15.",
            ask: {
              kind: "value",
              prompt: "With `i` at `t`, how many pairs will the inner loop count?",
              answer: "1",
              check: {
                expr: "n - 1 - i",
                expected: "1",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                      {
                        name: "j",
                        index: 5,
                      },
                    ],
                    highlight: [4, 5],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
                        value: 15,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 7,
            caption:
              "Return 15: 6 \u00d7 5 / 2 pairs. Four items gave 6, so 1.5 times the items gave 2.5 times the work.",
            ask: {
              kind: "value",
              prompt: "How many times did the inner body run for 6 items?",
              answer: "15",
              check: {
                expr: "ops",
                expected: "15",
              },
            },
            returns: 15,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["p", "q", "r", "s", "t", "u"],
                    pointers: [
                      {
                        name: "i",
                        index: 5,
                      },
                      {
                        name: "j",
                        index: 5,
                      },
                    ],
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "pairs",
                    vars: [
                      {
                        name: "n",
                        value: 6,
                      },
                      {
                        name: "ops",
                        value: 15,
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
      id: "ten-functions",
      kind: "written",
      title: "The Big-O of ten functions",
      subskills: ["loop-nest", "log-n", "op-costs"],
      statement: [
        "Give the time complexity of each piece of code in Big-O, for a list `nums` of length n, and justify each in one sentence.",
        "1. A loop over `nums` whose body is `total += x`.",
        "2. A loop over `nums` whose body is `if x in nums: count += 1`.",
        "3. `seen = set(nums)`, then a loop over `nums` whose body is `if x in seen: count += 1`.",
        "4. `nums.sort()`, then `return nums[0]`.",
        "5. `i = n`, then `while i > 0: i = i // 2`.",
        "6. A loop over `range(n)` whose body sets `j = 1` and then runs `while j < n: j = j * 2`.",
        "7. A loop over `nums` whose body is `out.insert(0, x)`, with `out` starting empty.",
        "8. `return nums[len(nums) // 2]`.",
        "9. A loop over `range(n)` holding a loop over `range(10)` whose body is `count += 1`.",
        "10. A loop over `range(n)` whose body is `rest = nums[i:]`.",
      ],
      judgeLooksFor: [
        "1 is O(n): one pass with constant work per item.",
        "2 is O(n²): `in` on a list is O(n), and it runs once per item.",
        "3 is O(n): building the set is O(n), and each set lookup is O(1) on average.",
        "4 is O(n log n): the sort dominates, and reading one item is O(1).",
        "5 is O(log n): `i` is halved each turn.",
        "6 is O(n log n): a doubling loop of about log₂ n turns inside a loop of n turns.",
        "7 is O(n²): each insert at the front shifts every item already in `out`.",
        "8 is O(1): indexing a list does not depend on its length.",
        "9 is O(n): the inner loop is a fixed 10 turns, a constant factor.",
        "10 is O(n²): slice `i` copies n - i items, which sums to about n² / 2.",
        "Each justification names the line or loop that dominates, not just the answer.",
      ],
    },
    {
      id: "linear-repeats",
      kind: "code",
      title: "repeated(ids) in linear time",
      subskills: ["op-costs", "loop-nest"],
      statement: [
        "A warehouse checks a day's scanned parcel ids for parcels that were scanned more than once. The function below gives the right answer for a list, and is quadratic.",
        "Rewrite `repeated(ids)` so that it runs in O(n) time apart from the final sort. It returns a sorted list of the ids that appear more than once, each id once.",
        "Read `ids` only once: the scans arrive one at a time, and some tests pass them as an iterator, which hands out its items a single time and has no length or index.",
      ],
      starter: py`
        def repeated(ids):
            out = []
            for i in range(len(ids)):
                for j in range(i + 1, len(ids)):
                    if ids[i] == ids[j] and ids[i] not in out:
                        out.append(ids[i])
            return sorted(out)
      `,
      tests: [
        { call: "repeated([4, 2, 4, 9, 2, 4])", expected: "[2, 4]" },
        { call: "repeated([])", expected: "[]" },
        { call: "repeated([1, 2, 3])", expected: "[]" },
        { call: "repeated([9, 9, 3, 3])", expected: "[3, 9]" },
        { call: "repeated(iter([6, 1, 6, 8, 1, 6]))", expected: "[1, 6]" },
        {
          setup: "ids = list(range(100000)) + [5, 7]",
          call: "repeated(ids)",
          expected: "[5, 7]",
        },
      ],
      reference: py`
        def repeated(ids):
            seen = set()
            twice = set()
            for x in ids:
                if x in seen:
                    twice.add(x)
                seen.add(x)
            return sorted(twice)
      `,
      alsoAccepted: [
        py`
          def repeated(ids):
              counts = {}
              for x in ids:
                  counts[x] = counts.get(x, 0) + 1
              return sorted(x for x in counts if counts[x] > 1)
        `,
      ],
      wrong: [
        {
          why: "Calls `ids.count(x)` for every id, and each count scans the whole list: still O(n²). An iterator has no `count`, so it also fails as soon as the scans arrive one at a time.",
          code: py`
            def repeated(ids):
                out = set()
                for x in ids:
                    if ids.count(x) > 1:
                        out.add(x)
                return sorted(out)
          `,
        },
        {
          why: "Keeps the repeats in a list, so an id seen three times is reported twice.",
          code: py`
            def repeated(ids):
                seen = set()
                twice = []
                for x in ids:
                    if x in seen:
                        twice.append(x)
                    seen.add(x)
                return sorted(twice)
          `,
        },
        {
          why: "Leaves out the sort, so the ids come back in the order their repeats were found.",
          code: py`
            def repeated(ids):
                seen = set()
                twice = []
                for x in ids:
                    if x in seen and x not in twice:
                        twice.append(x)
                    seen.add(x)
                return twice
          `,
        },
      ],
    },
    {
      id: "slowest-input",
      kind: "code",
      title: "worst_prices(n, budget)",
      subskills: ["worst-case"],
      statement: [
        "`first_pair_over(prices, budget)` is given. It checks pairs of prices in order and stops at the first pair whose total is over the budget, returning how many checks it made.",
        "Write `worst_prices(n, budget)`, which returns a list of n positive whole-number prices that makes `first_pair_over` do as many checks as it possibly can. `budget` is at least 2.",
      ],
      starter: py`
        def first_pair_over(prices, budget):
            checks = 0
            for i in range(len(prices)):
                for j in range(i + 1, len(prices)):
                    checks += 1
                    if prices[i] + prices[j] > budget:
                        return checks
            return checks


        def worst_prices(n, budget):
            pass
      `,
      tests: [
        { call: "first_pair_over(worst_prices(5, 10), 10)", expected: "10" },
        { call: "first_pair_over(worst_prices(8, 2), 2)", expected: "28" },
        { call: "first_pair_over(worst_prices(1, 3), 3)", expected: "0" },
        { call: "len(worst_prices(7, 50))", expected: "7" },
        {
          call: "all(type(p) is int and p > 0 for p in worst_prices(6, 9))",
          expected: "True",
        },
      ],
      reference: py`
        def first_pair_over(prices, budget):
            checks = 0
            for i in range(len(prices)):
                for j in range(i + 1, len(prices)):
                    checks += 1
                    if prices[i] + prices[j] > budget:
                        return checks
            return checks


        def worst_prices(n, budget):
            return [1] * n
      `,
      alsoAccepted: [
        py`
          def first_pair_over(prices, budget):
              checks = 0
              for i in range(len(prices)):
                  for j in range(i + 1, len(prices)):
                      checks += 1
                      if prices[i] + prices[j] > budget:
                          return checks
              return checks


          def worst_prices(n, budget):
              return [budget // 2] * n
        `,
      ],
      wrong: [
        {
          why: "Uses prices of 1 to n, so with a small budget the very first pair is already over it and the loop stops after one check.",
          code: py`
            def first_pair_over(prices, budget):
                checks = 0
                for i in range(len(prices)):
                    for j in range(i + 1, len(prices)):
                        checks += 1
                        if prices[i] + prices[j] > budget:
                            return checks
                return checks


            def worst_prices(n, budget):
                return list(range(1, n + 1))
          `,
        },
        {
          why: "Fills the list with the budget itself, so the first pair is over budget: this is the best case, not the worst.",
          code: py`
            def first_pair_over(prices, budget):
                checks = 0
                for i in range(len(prices)):
                    for j in range(i + 1, len(prices)):
                        checks += 1
                        if prices[i] + prices[j] > budget:
                            return checks
                return checks


            def worst_prices(n, budget):
                return [budget] * n
          `,
        },
        {
          why: "Uses zeros, which do avoid the early exit but are not positive prices.",
          code: py`
            def first_pair_over(prices, budget):
                checks = 0
                for i in range(len(prices)):
                    for j in range(i + 1, len(prices)):
                        checks += 1
                        if prices[i] + prices[j] > budget:
                            return checks
                return checks


            def worst_prices(n, budget):
                return [0] * n
          `,
        },
      ],
    },
  ],

  defence: [
    '"Which line runs most often, and how many times does it run as a formula in n?"',
    '"What input makes your code do the most work, and what does it cost then?"',
    '"Which single line in your code hides a loop, and what does it cost?"',
    '"What extra memory does your code use, apart from the input?"',
  ],
} satisfies SubconceptInput;
