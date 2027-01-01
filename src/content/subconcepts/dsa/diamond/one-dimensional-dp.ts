// DSA-D10.1 One-Dimensional DP: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.dynamic-programming.one-dimensional-dp",
  code: "DSA-D10.1",
  track: "dsa",
  tier: "diamond",
  subtier: 3,
  pattern: "Dynamic Programming",
  name: "One-Dimensional DP",
  summary:
    "Count the ways to do something, or find the cheapest or best way, by defining an answer for each prefix, building it from the last decision, and computing each answer once, top-down with a memo or bottom-up with a table.",
  buildsOn: ["dsa.recursion.recursion-fundamentals", "dsa.efficiency.big-o-from-code-structure"],
  followedBy: [
    "dsa.dynamic-programming.decision-dp-on-a-sequence",
    "dsa.dynamic-programming.grid-dp",
    "dsa.greedy.reach-and-partition-greedy",
  ],

  triggers: [
    "number of ways to reach",
    "minimum cost to reach",
    "cannot take two adjacent",
    "how many ways to decode",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Dynamic programming answers a question about n by reusing the answers for smaller inputs, each computed once. It fits when a question counts the ways to do something, or asks for the cheapest or best way, and each choice leaves a smaller copy of the same question.",
      },
      {
        kind: "text",
        text: 'First say what `dp[i]` means in one sentence, such as "the number of ways to lay 2p and 3p coins in a row that total i pence". Then look at the last decision: the last coin was a 2 or a 3, so `dp[i] = dp[i - 2] + dp[i - 3]`, counting a cell before 0 as 0.',
      },
      {
        kind: "text",
        text: "Base cases are the cells the recurrence cannot build. Here they are `dp[0] = 1` and `dp[1] = 0`, and the table runs 1, 0, 1, 1, 1, 2, 2, 3, 4, 5 up to 9 pence. Fill each cell after the cells it reads.",
      },
      {
        kind: "text",
        text: "Top-down, the recurrence becomes a recursive function with a dictionary of answers already computed, so each i is solved once. Bottom-up, a loop fills a list from the base cases. Both are O(n) here. Without the memo, the recursion solves the same smaller inputs again and again.",
      },
      {
        kind: "text",
        text: "When `dp[i]` reads only the last few cells, keep just those in variables and slide them along each turn.",
      },
    ],
    links: [
      {
        title: "Dynamic Programming Fundamentals",
        url: "https://www.hellointerview.com/learn/code/dynamic-programming/fundamentals",
      },
      {
        title: "Solving a Question with Dynamic Programming",
        url: "https://www.hellointerview.com/learn/code/dynamic-programming/solving-a-question-with-dp",
      },
      {
        title: "Counting Bits",
        url: "https://www.hellointerview.com/learn/code/dynamic-programming/counting-bits",
      },
      {
        title: "Decode Ways",
        url: "https://www.hellointerview.com/learn/code/dynamic-programming/decode-ways",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "define-state",
        title: "Define dp[i]",
        statement: "Define what `dp[i]` means in one sentence.",
        opening:
          '"Lamp posts stand along a street, each with a repair cost, and the council must fix enough of them that no two unfixed posts stand next to each other. Before any recurrence: what is your dp[i], in one sentence, and which entry is the answer?"',
        level4:
          '"dp[i] is the least the council can spend on the first i posts so that no two unfixed posts among them touch. The answer is dp[n], the whole street."',
        belowLevel4:
          'The player says "dp[i] is the answer for i" without saying for which part of the input or under which rule, or cannot say which cell holds the final answer.',
      },
      {
        id: "recurrence",
        title: "Last-decision recurrence",
        statement: "Write the recurrence from the last decision.",
        opening:
          '"A frog crosses 26 lily pads in a row, starting on the first, and may jump 1, 2 or 5 pads forward each time. How many routes end on the last pad? Give me the recurrence and say where it comes from."',
        level4:
          '"ways[i] is the number of routes from the first pad that end on pad i. The last jump into pad i was 1, 2 or 5 long, and those three cases do not overlap, so ways[i] = ways[i - 1] + ways[i - 2] + ways[i - 5], leaving out any term before pad 0. ways[0] = 1, the route that has not jumped yet. I fill i upward, so every cell it reads is ready. It is O(n) time for 26 pads; the table is O(n), or O(1) with the last five values in variables. The same last-decision argument gives a minimum instead of a sum when the question asks for the cheapest route."',
        belowLevel4:
          "The player writes a recurrence from the first decision and loses track of what is left, or adds cases that overlap and counts some routes twice.",
      },
      {
        id: "base-cases",
        title: "Base cases and order",
        statement: "Set the base cases and the order of evaluation.",
        opening:
          '"Your table for counting ways returns 0 for every input. Where do you look first, and how do you decide the order in which the cells are filled?"',
        level4:
          '"At the base case. Every cell of a counting table is a sum of earlier cells, so if the empty prefix is set to 0, everything built from it is 0. It should be 1: there is exactly one way to do nothing. I set as many base cells as the recurrence reaches back, or guard the terms that would fall off the front, because in Python a negative index silently reads from the end of the list. For the order, every cell must be filled after the cells it reads: upward when it reads to the left, downward when it reads to the right. The edge case is an input shorter than the base cases, such as an empty one, which must not index past the end."',
        belowLevel4:
          "The player picks base values by trial until the samples pass, or cannot say why the loop runs one way and not the other.",
      },
      {
        id: "memo-and-table",
        title: "Top-down and bottom-up",
        statement: "Write the solution top-down with memoisation and bottom-up with a table.",
        opening:
          '"Count the routes along a track of 45 squares when each move is 1 or 6 squares. Write it top-down with a memo, then say what changes when you write it bottom-up."',
        level4:
          '"Top-down: ways(i) returns 1 when i is below 6, since only single moves fit, and otherwise checks a dictionary before computing ways(i - 1) + ways(i - 6) and storing it. Bottom-up there is no recursion: a list with the base cells set is filled upward with the same line, so each cell finds the cells it reads already done. Each solves every i once, so both are O(n) time and O(n) space, where the recursion without a memo would be exponential. Top-down only computes the subproblems it reaches, but it recurses n deep, and Python stops at about 1,000 frames by default."',
        belowLevel4:
          "The player can write only one of the two, or adds a memo that is never read before the recursive calls.",
      },
      {
        id: "rolling-variables",
        title: "Rolling variables",
        statement:
          "Reduce the table to a few variables when the recurrence looks back a fixed distance.",
        opening:
          '"A recurrence reads only f(i - 2) and f(i - 5). Reduce its table to variables. How many do you need, and what does the update line look like?"',
        level4:
          '"Five, not two: f(i - 5) must still be held when it is needed, so I keep f(i - 5) to f(i - 1) as a, b, c, d and e. Each turn the new value is d + a, and I shift with one tuple assignment, a, b, c, d, e = b, c, d, e, d + a, so every value on the right is an old one. Assigning one name at a time would overwrite a value before it is read. Space drops from O(n) to O(1) and time stays O(n). What I give up is the table itself, so I can no longer walk back through it to recover which choices made the answer. If the recurrence looked back over every earlier cell, no fixed set of variables would do."',
        belowLevel4:
          "The player keeps two variables whatever the recurrence reads, or updates them one at a time and reads a value already overwritten.",
      },
    ],
  },

  drills: [
    {
      id: "paving-table",
      type: "trace",
      title: "Paving a path of 9 slots",
      subskills: ["define-state", "base-cases"],
      prompt: [
        "A garden path has n slots in a row. It is paved with short slabs that fill one slot and long slabs that fill four. `pavings(n)` returns the whole table.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def pavings(n):
            ways = [0] * (n + 1)
            ways[0] = 1
            for i in range(1, n + 1):
                ways[i] = ways[i - 1]
                if i >= 4:
                    ways[i] += ways[i - 4]
            return ways


        print(pavings(9))
      `,
      checkpoints: [
        {
          question: "What is `ways` just after line 5 runs when `i` is 4?",
          answer:
            "`[1, 1, 1, 1, 1, 0, 0, 0, 0, 0]`. Line 7 then adds `ways[0]`, making `ways[4]` 2.",
          check: {
            kind: "value",
            expr: "ways",
            expected: "[1, 1, 1, 1, 1, 0, 0, 0, 0, 0]",
            at: { line: 5, moment: "after", when: "i == 4" },
          },
        },
        {
          question: "Which two cells does `ways[8]` add up? Give their indices.",
          format: "index, index",
          answer:
            "7 and 4: a path of 8 slots ends in a short slab after 7 slots, or in a long one after 4.",
          check: {
            kind: "value",
            expr: "(i - 1, i - 4)",
            expected: "(7, 4)",
            accept: ["(4, 7)"],
            at: { line: 7, when: "i == 8" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[1, 1, 1, 1, 2, 3, 4, 5, 7, 10]`",
          check: { kind: "stdout", expected: "[1, 1, 1, 1, 2, 3, 4, 5, 7, 10]\n" },
        },
        {
          question: "How many times does line 7 run?",
          answer: "6: once for each i from 4 to 9.",
          check: { kind: "runs", line: 7, expected: 6 },
        },
        {
          question: "In one sentence, what does `ways[i]` mean?",
          answer: "The number of ways to pave the first i slots.",
          check: { kind: "judged" },
        },
        {
          question: "Which paving of a path of exactly 4 slots depends on `ways[0]` being 1?",
          answer:
            "The one that is a single long slab. Nothing is left to pave before it, and there is one way to pave no slots: lay nothing.",
          check: { kind: "judged" },
        },
        {
          question: "Why must the loop run upward from 1?",
          answer:
            "Each cell reads cells to its left, `ways[i - 1]` and `ways[i - 4]`, so they must be filled first.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "wrong-base",
      type: "predict",
      title: "Reading a pager message",
      subskills: ["base-cases"],
      prompt: [
        "A pager shows symbols as codes: 1 to 9 for nine symbols and 10 to 19 for ten more. A message arrives as a string of digits with no gaps. `readings(code)` should count the ways to split it into valid codes.",
        "Give the output without running the code.",
      ],
      program: py`
        def readings(code):
            ways = [0] * (len(code) + 1)
            ways[0] = 0
            for i in range(1, len(code) + 1):
                if code[i - 1] != "0":
                    ways[i] += ways[i - 1]
                if i >= 2 and code[i - 2] == "1":
                    ways[i] += ways[i - 2]
            return ways[-1]


        print(readings("1214"))
        print(readings(""))
      `,
      expected: { kind: "prints", stdout: "0\n0\n" },
      explanation: [
        "Every cell is a sum of earlier cells, and everything starts from `ways[0]`. With `ways[0] = 0` there is nothing to add, so every cell stays 0.",
        "`ways[0]` is the number of ways to read the empty message, and that is 1: read nothing. With it, 1214 has 4 readings: 1-2-1-4, 12-1-4, 1-2-14 and 12-14.",
      ],
      followUps: [
        {
          question: "Change one line so that both answers are right.",
          line: 3,
          replacement: "ways[0] = 1",
          expected: { kind: "prints", stdout: "4\n1\n" },
        },
      ],
    },
    {
      id: "gig-recurrence",
      type: "implement",
      title: "The recurrence line in best_gigs",
      subskills: ["recurrence"],
      prompt: [
        "A musician is offered gigs in date order, as (venue, pay) pairs. After she plays a gig she must turn down the next two offers to rest. `best_gigs(gigs)` returns the most she can earn.",
        "`best[i]` is the most she can earn from the first i offers. Everything is written except the recurrence. Replace `pass` with the line that sets `best[i]` from the last decision: turn down offer i - 1, or play it.",
      ],
      starter: py`
        def best_gigs(gigs):
            best = [0] * (len(gigs) + 1)
            for i in range(1, len(gigs) + 1):
                pay = gigs[i - 1][1]
                pass
            return best[-1]
      `,
      tests: [
        {
          call: 'best_gigs([("mon", 40), ("tue", 10), ("wed", 10), ("thu", 50), ("fri", 20)])',
          expected: "90",
        },
        {
          call: 'best_gigs([("a", 5), ("b", 30), ("c", 5), ("d", 5), ("e", 30)])',
          expected: "60",
        },
        { call: "best_gigs([])", expected: "0" },
        { call: 'best_gigs([("solo", 70)])', expected: "70" },
        { call: 'best_gigs([("a", 20), ("b", 25), ("c", 30)])', expected: "30" },
        {
          call: 'best_gigs([("a", 10), ("b", 60), ("c", 10), ("d", 10), ("e", 15), ("f", 60)])',
          expected: "120",
        },
      ],
      reference: py`
        def best_gigs(gigs):
            best = [0] * (len(gigs) + 1)
            for i in range(1, len(gigs) + 1):
                pay = gigs[i - 1][1]
                best[i] = max(best[i - 1], pay + best[max(i - 3, 0)])
            return best[-1]
      `,
      alsoAccepted: [
        py`
          def best_gigs(gigs):
              best = [0] * (len(gigs) + 1)
              for i in range(1, len(gigs) + 1):
                  pay = gigs[i - 1][1]
                  if i >= 3:
                      best[i] = max(best[i - 1], pay + best[i - 3])
                  else:
                      best[i] = max(best[i - 1], pay)
              return best[-1]
        `,
      ],
      wrong: [
        {
          why: "Rests for one offer instead of two, reading `best[i - 2]`, so it allows gigs two apart.",
          code: py`
            def best_gigs(gigs):
                best = [0] * (len(gigs) + 1)
                for i in range(1, len(gigs) + 1):
                    pay = gigs[i - 1][1]
                    best[i] = max(best[i - 1], pay + best[max(i - 2, 0)])
                return best[-1]
          `,
        },
        {
          why: "Always plays offer i - 1 and forgets the choice to turn it down.",
          code: py`
            def best_gigs(gigs):
                best = [0] * (len(gigs) + 1)
                for i in range(1, len(gigs) + 1):
                    pay = gigs[i - 1][1]
                    best[i] = pay + best[max(i - 3, 0)]
                return best[-1]
          `,
        },
        {
          why: "Compares playing this gig alone with the best so far, so earnings from earlier gigs are never added to it.",
          code: py`
            def best_gigs(gigs):
                best = [0] * (len(gigs) + 1)
                for i in range(1, len(gigs) + 1):
                    pay = gigs[i - 1][1]
                    best[i] = max(best[i - 1], pay)
                return best[-1]
          `,
        },
      ],
    },
    {
      id: "memo-calls",
      type: "trace",
      title: "Calls with and without a memo",
      subskills: ["memo-and-table"],
      prompt: [
        "Both functions count the pavings of a path of i slots, with slabs of length 1 and 4. A path shorter than 4 slots has exactly one paving. The second function keeps a memo, a dictionary of answers it has already computed.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def plain(i):
            if i < 4:
                return 1
            return plain(i - 1) + plain(i - 4)


        def with_memo(i, memo):
            if i < 4:
                return 1
            if i not in memo:
                memo[i] = with_memo(i - 1, memo) + with_memo(i - 4, memo)
            return memo[i]


        print(plain(15), with_memo(15, {}))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`69 69`: the memo changes the work, not the answer.",
          check: { kind: "stdout", expected: "69 69\n" },
        },
        {
          question: "How many calls does `plain(15)` make, counting itself?",
          answer:
            "137. Every call that returns 1 is a leaf, so there are 69 leaves, and each other call makes exactly two calls, so there are 68 of those.",
          check: { kind: "runs", line: 2, expected: 137 },
        },
        {
          question: "How many calls does `with_memo(15, {})` make, counting itself?",
          answer: "25: each i from 4 to 15 is computed once and makes two calls, so 1 + 2 x 12.",
          check: { kind: "runs", line: 8, expected: 25 },
        },
        {
          question: "How many times does line 11 store a value?",
          answer: "12: once for each i from 4 to 15.",
          check: { kind: "runs", line: 11, expected: 12 },
        },
        {
          question:
            "As the path gets longer, how does the number of calls grow in each function? Answer in words or in Big-O.",
          answer:
            "In `plain` the calls grow exponentially: each extra slot multiplies them by about 1.38. In `with_memo` they grow in step with n, O(n), because each length is computed once and makes two calls.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "toll-table",
      type: "implement",
      title: "best_harvest(wheat, maize) bottom-up",
      subskills: ["memo-and-table", "base-cases"],
      prompt: [
        "Each year a field is sown with wheat, sown with maize or left bare. Wheat in year i earns `wheat[i]`. Maize earns `maize[i]`, but it grows only if the field was bare the year before; the field was bare before year 0. A bare year earns nothing. The two lists have the same length, which may be 0, and no earning is negative.",
        "`best_harvest(wheat, maize)` returns the most the field can earn. This recursive version is right, but it is slow and cannot go deep:",
        "```python\ndef best_harvest(wheat, maize):\n    def best(i):\n        if i < 0:\n            return 0\n        return max(best(i - 1) + wheat[i], best(i - 2) + maize[i])\n\n    return best(len(wheat) - 1)\n```",
        "Write `best_harvest` bottom-up: a list filled from year 0 on, with no recursion. One test has 3,000 years.",
      ],
      starter: py`
        def best_harvest(wheat, maize):
            pass
      `,
      tests: [
        { call: "best_harvest([4, 3, 5, 2], [6, 9, 12, 7])", expected: "20" },
        { call: "best_harvest([7], [10])", expected: "10" },
        { call: "best_harvest([], [])", expected: "0" },
        { call: "best_harvest([8, 1], [3, 10])", expected: "10" },
        { call: "best_harvest([5, 5, 5], [6, 6, 6])", expected: "16" },
        { call: "best_harvest([2, 6, 1, 4, 3], [9, 8, 11, 2, 13])", expected: "33" },
        { call: "best_harvest([1] * 3000, [3] * 3000)", expected: "4501" },
      ],
      reference: py`
        def best_harvest(wheat, maize):
            n = len(wheat)
            best = [0] * (n + 1)
            for i in range(1, n + 1):
                before = best[i - 2] if i >= 2 else 0
                best[i] = max(best[i - 1] + wheat[i - 1], before + maize[i - 1])
            return best[n]
      `,
      alsoAccepted: [
        py`
          def best_harvest(wheat, maize):
              best = []
              for i in range(len(wheat)):
                  one_back = best[i - 1] if i >= 1 else 0
                  two_back = best[i - 2] if i >= 2 else 0
                  best.append(max(one_back + wheat[i], two_back + maize[i]))
              return best[-1] if best else 0
        `,
      ],
      wrong: [
        {
          why: "Reads `best[i - 2]` in year 1, which is `best[-1]`, the cell of year 0, so maize follows a crop.",
          code: py`
            def best_harvest(wheat, maize):
                best = []
                for i in range(len(wheat)):
                    if i == 0:
                        best.append(max(wheat[0], maize[0]))
                    else:
                        best.append(max(best[i - 1] + wheat[i], best[i - 2] + maize[i]))
                return best[-1] if best else 0
          `,
        },
        {
          why: "Starts year 0 with wheat only, though the field was bare before it and maize could grow.",
          code: py`
            def best_harvest(wheat, maize):
                n = len(wheat)
                best = [0] * (n + 1)
                for i in range(1, n + 1):
                    if i == 1:
                        best[i] = wheat[0]
                    else:
                        best[i] = max(best[i - 1] + wheat[i - 1], best[i - 2] + maize[i - 1])
                return best[n]
          `,
        },
        {
          why: "Takes the better crop of each year on its own and forgets the bare year before maize.",
          code: py`
            def best_harvest(wheat, maize):
                best = [0]
                for w, m in zip(wheat, maize):
                    best.append(best[-1] + max(w, m))
                return best[-1]
          `,
        },
        {
          why: "Fills the table from the last year back, so each cell reads cells that are still 0.",
          code: py`
            def best_harvest(wheat, maize):
                n = len(wheat)
                best = [0] * (n + 1)
                for i in range(n, 0, -1):
                    before = best[i - 2] if i >= 2 else 0
                    best[i] = max(best[i - 1] + wheat[i - 1], before + maize[i - 1])
                return best[n]
          `,
        },
        {
          why: "Recurses, so the 3,000 years raise `RecursionError`.",
          code: py`
            def best_harvest(wheat, maize):
                memo = {}

                def best(i):
                    if i < 0:
                        return 0
                    if i not in memo:
                        memo[i] = max(best(i - 1) + wheat[i], best(i - 2) + maize[i])
                    return memo[i]

                return best(len(wheat) - 1)
          `,
        },
      ],
    },
    {
      id: "stale-memo",
      type: "predict",
      title: "Posting parcels at two prices",
      subskills: ["memo-and-table"],
      prompt: [
        "Parcels are posted one at a time for `single` each, or in crates of three for `crate` each. `cheapest(i, single, crate)` should return the least it costs to post i parcels.",
        "Give the output without running the code.",
      ],
      program: py`
        memo = {}


        def cheapest(i, single, crate):
            if i < 3:
                return i * single
            if i not in memo:
                one = cheapest(i - 1, single, crate) + single
                three = cheapest(i - 3, single, crate) + crate
                memo[i] = min(one, three)
            return memo[i]


        print(cheapest(6, 4, 9))
        print(cheapest(7, 2, 9))
      `,
      expected: { kind: "prints", stdout: "18\n20\n" },
      explanation: [
        "The first call is right: two crates at 9 each. It leaves the costs of 3 to 6 parcels in `memo`, at the first call's prices.",
        "The second call computes only `memo[7]`. It finds 18 for 6 parcels and 13 for 4, both at the old price of 4 a parcel, and takes the smaller of 18 + 2 and 13 + 9. The right answer is 14, seven parcels at 2 each.",
        "The answer depends on `i`, `single` and `crate`, but the memo is keyed on `i` alone and lives across calls. Make a new memo for each top-level call, or put the prices in the key.",
      ],
      followUps: [
        {
          question: "Change one line so that both answers are right.",
          line: 15,
          replacement: "memo.clear()\nprint(cheapest(7, 2, 9))",
          expected: { kind: "prints", stdout: "18\n14\n" },
        },
      ],
    },
    {
      id: "rolling-tolls",
      type: "trace",
      title: "The cheapest way down a toll road",
      subskills: ["rolling-variables"],
      prompt: [
        "A road has toll stops in a row. You start on stop 0, every move goes forward 1 or 2 stops, and you finish on the last stop. You pay the toll of every stop you stand on, the first and the last included. `cheapest_rolled(tolls)` returns the least you can pay. `tolls[2:]` is every toll from index 2 on.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def cheapest_rolled(tolls):
            two_back = tolls[0]
            one_back = tolls[0] + tolls[1]
            for t in tolls[2:]:
                two_back, one_back = one_back, t + min(one_back, two_back)
            return one_back


        print(cheapest_rolled([5, 1, 6, 2, 8, 3, 4]))
      `,
      checkpoints: [
        {
          question: "List `(two_back, one_back)` after each turn of the loop, one tuple per turn.",
          format: "[(two_back, one_back), ...]",
          answer: "`(6, 11)`, `(11, 8)`, `(8, 16)`, `(16, 11)` and `(11, 15)`.",
          check: {
            kind: "value",
            expr: "(two_back, one_back)",
            expected: "[(6, 11), (11, 8), (8, 16), (16, 11), (11, 15)]",
            at: { line: 4, when: "loop_index(4) >= 1", hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`15`: stops 0, 1, 3, 5 and 6, at 5 + 1 + 2 + 3 + 4.",
          check: { kind: "stdout", expected: "15\n" },
        },
        {
          question: "Why are two variables enough here?",
          answer:
            "Each cost reads only the costs one and two stops back, so older costs are never read again once the loop has moved past them.",
          check: { kind: "judged" },
        },
        {
          question:
            "Suppose a move could also go forward 3 stops. How many variables would the loop need, and what would line 5 become?",
          answer:
            "Three, because each cost would read the three costs before it: `three_back, two_back, one_back = two_back, one_back, t + min(one_back, two_back, three_back)`.",
          check: { kind: "judged" },
        },
        {
          question:
            "Another version keeps a list with the cheapest cost to stand on every stop. What does using two variables gain, and what does it lose?",
          answer:
            "Space drops from O(n) to O(1), and time stays O(n). The table is gone, so you cannot walk back through it to recover which stops the cheapest route used.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "rolling-bug",
      type: "predict",
      title: "Counting two-colour tilings",
      subskills: ["rolling-variables"],
      prompt: [
        "A strip is tiled with grey squares of length 1 and with bars of length 2 that come in red or blue. The number of tilings of length i is the number for i - 1 plus twice the number for i - 2, and lengths 0 and 1 have one tiling each. The program should print the number for length 6.",
        "Give the output without running the code.",
      ],
      program: py`
        prev, cur = 1, 1
        for i in range(2, 7):
            prev = cur
            cur = cur + 2 * prev
        print(cur)
      `,
      expected: { kind: "prints", stdout: "243\n" },
      explanation: [
        "Line 3 overwrites `prev` before line 4 reads it, so line 4 adds twice the current value instead of twice the one before. Each turn triples `cur`: 3, 9, 27, 81 and 243.",
        "With `prev, cur = cur, cur + 2 * prev` in place of lines 3 and 4, the values are 3, 5, 11, 21 and 43, and the program prints 43.",
      ],
    },
    {
      id: "rest-of-road",
      type: "trace",
      title: "A toll table filled from the back",
      subskills: ["define-state", "base-cases"],
      prompt: [
        "A road has toll stops in a row. You start on stop 0, every move goes forward 1 or 2 stops, and you finish on the last stop, paying the toll of every stop you stand on. `cheapest_from(tolls)` returns its whole table, which it fills from the far end.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def cheapest_from(tolls):
            n = len(tolls)
            rest = [0] * n
            rest[n - 1] = tolls[n - 1]
            rest[n - 2] = tolls[n - 2] + tolls[n - 1]
            for i in range(n - 3, -1, -1):
                rest[i] = tolls[i] + min(rest[i + 1], rest[i + 2])
            return rest


        print(cheapest_from([2, 3, 4, 9, 8, 2]))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[16, 14, 14, 11, 10, 2]`",
          check: { kind: "stdout", expected: "[16, 14, 14, 11, 10, 2]\n" },
        },
        {
          question:
            "When `rest[1]` is set, which cell does the `min` on line 7 pick? Give its index.",
          answer:
            "3: `rest[3]` is 11 and `rest[2]` is 14, so from stop 1 it is cheaper to skip stop 2.",
          check: {
            kind: "value",
            expr: "i + 1 if rest[i + 1] < rest[i + 2] else i + 2",
            expected: "3",
            at: { line: 7, when: "i == 1" },
          },
        },
        {
          question: "In one sentence, what does `rest[i]` mean?",
          answer:
            "The least you pay from standing on stop i to finishing on the last stop, the toll of stop i included.",
          check: { kind: "judged" },
        },
        {
          question: "Which cell holds the least you can pay for the whole trip?",
          answer: "`rest[0]`, because the trip starts on stop 0.",
          check: { kind: "judged" },
        },
        {
          question: "Why are the two base cases at the end of the list and not at the front?",
          answer:
            "Each cell reads the two cells after it, and the last two stops are the ones that need no such cells: the last stop alone, and the stop before it, which can only step onto the last.",
          check: { kind: "judged" },
        },
        {
          question:
            "A greedy rule always moves to the cheaper of the next two stops. What does it pay on this road, and why does it lose?",
          answer:
            "19: stops 0, 1, 2, 4 and 5, at 2 + 3 + 4 + 8 + 2. Taking the cheap stop 2 leaves only stops 3 and 4 to choose from, both dear. The table finds 16, through stops 0, 1, 3 and 5 or stops 0, 2, 4 and 5.",
          check: { kind: "judged" },
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "table", type: "grid" },
      { id: "calls", type: "tree" },
    ],
    programs: [
      {
        id: "memo",
        code: py`
          def pavings(n):
              table = [1, 1, 1] + [None] * (n - 2)
              return count(n, table)


          def count(i, table):
              if table[i] is None:
                  table[i] = count(i - 1, table) + count(i - 3, table)
              return table[i]
        `,
        bind: [
          { type: "grid", expr: "[table]", pointers: [{ name: "i", expr: "(0, i)" }] },
          { type: "tree", shape: "calls", function: "count", expr: "i" },
        ],
      },
      {
        id: "plain",
        code: py`
          def pavings_plain(n):
              solved = [0] * (n + 1)
              return count_plain(n, solved)


          def count_plain(i, solved):
              solved[i] += 1
              if i < 3:
                  return 1
              return count_plain(i - 1, solved) + count_plain(i - 3, solved)
        `,
        bind: [
          { type: "grid", expr: "[solved]", pointers: [{ name: "i", expr: "(0, i)" }] },
          { type: "tree", shape: "calls", function: "count_plain", expr: "i" },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "pavings(6), slabs of 1 and 3, with a memo table",
        program: "memo",
        call: "pavings(6)",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Fill the base cases: a path of 0, 1 or 2 slots has one paving.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: null,
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 6,
              },
            ],
            caption: "Ask for count(6).",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 6],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 7,
              },
            ],
            caption: "table[6] is empty, so work it out from smaller paths.",
            result: {
              expr: "table[i] is None",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 6],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 6,
              },
            ],
            caption: "Ask for count(5).",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 5],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 7,
              },
            ],
            caption: "table[5] is empty, so work it out from smaller paths.",
            result: {
              expr: "table[i] is None",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 5],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 6,
              },
            ],
            caption: "Ask for count(4).",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 4],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 7,
              },
            ],
            caption: "table[4] is empty, so work it out from smaller paths.",
            result: {
              expr: "table[i] is None",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 4],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 6,
              },
            ],
            caption: "Ask for count(3).",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 7,
              },
            ],
            caption: "table[3] is empty, so work it out from smaller paths.",
            result: {
              expr: "table[i] is None",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 6,
              },
            ],
            caption: "Ask for count(2).",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 7,
              },
            ],
            caption: "table[2] is already filled, so no calls are needed.",
            result: {
              expr: "table[i] is None",
              value: false,
            },
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 9,
              },
            ],
            caption: "Return the stored 1.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 1,
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 6,
              },
            ],
            caption: "Ask for count(0).",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 0],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 7,
              },
            ],
            caption: "table[0] is already filled, so no calls are needed.",
            result: {
              expr: "table[i] is None",
              value: false,
            },
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 0],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 9,
              },
            ],
            caption: "Return the stored 1.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, null, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 0],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 1,
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
            ],
            caption: "table[3] = table[2] + table[0] = 1 + 1 = 2.",
            ask: {
              kind: "value",
              prompt: "What value goes into `table[3]`?",
              answer: "2",
              check: {
                expr: "table[3]",
                expected: "2",
              },
            },
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 2],
                    mark: "read",
                  },
                  {
                    cell: [0, 0],
                    mark: "read",
                  },
                  {
                    cell: [0, 3],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 9,
              },
            ],
            caption: "Return 2.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 2,
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 6,
              },
            ],
            caption: "Ask for count(1).",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 1],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 7,
              },
            ],
            caption: "table[1] is already filled, so no calls are needed.",
            result: {
              expr: "table[i] is None",
              value: false,
            },
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 1],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 9,
              },
            ],
            caption: "Return the stored 1.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, null, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 1],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 1,
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
            ],
            caption: "table[4] = table[3] + table[1] = 2 + 1 = 3.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 4],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 3],
                    mark: "read",
                  },
                  {
                    cell: [0, 1],
                    mark: "read",
                  },
                  {
                    cell: [0, 4],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 9,
              },
            ],
            caption: "Return 3.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 4],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 3,
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 6,
              },
            ],
            caption: "Ask for count(2) again.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 7,
              },
            ],
            caption: "table[2] is already filled, so no calls are needed.",
            result: {
              expr: "table[i] is None",
              value: false,
            },
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 9,
              },
            ],
            caption: "Return the stored 1.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, null, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 1,
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 8,
              },
            ],
            caption: "table[5] = table[4] + table[2] = 3 + 1 = 4.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, 4, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 5],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 4],
                    mark: "read",
                  },
                  {
                    cell: [0, 2],
                    mark: "read",
                  },
                  {
                    cell: [0, 5],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 9,
              },
            ],
            caption: "Return 4.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, 4, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 5],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 4,
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 6,
              },
            ],
            caption: "Ask for count(3) again.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, 4, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 7,
              },
            ],
            caption: "table[3] is already filled, so no calls are needed.",
            result: {
              expr: "table[i] is None",
              value: false,
            },
            ask: {
              kind: "choice",
              prompt: "count(3) is asked for a second time. Does it make any calls?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "table[i] is None",
                expected: "False",
              },
            },
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, 4, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
              {
                function: "count",
                line: 9,
              },
            ],
            caption: "Return the stored 2, with no new calls.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, 4, null]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: [],
                    note: 2,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 2,
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 8,
              },
            ],
            caption: "table[6] = table[5] + table[3] = 4 + 2 = 6.",
            ask: {
              kind: "value",
              prompt: "What value goes into `table[6]`?",
              answer: "6",
              check: {
                expr: "table[6]",
                expected: "6",
              },
            },
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, 4, 6]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 6],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 5],
                    mark: "read",
                  },
                  {
                    cell: [0, 3],
                    mark: "read",
                  },
                  {
                    cell: [0, 6],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: [],
                    note: 2,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings",
                line: 3,
              },
              {
                function: "count",
                line: 9,
              },
            ],
            caption: "Return 6.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, 4, 6]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 6],
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    note: 6,
                    mark: "done",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: [],
                    note: 2,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 6,
          },
          {
            line: 3,
            caption: "pavings(6) is 6.",
            views: [
              {
                type: "grid",
                name: "[table]",
                rows: [[1, 1, 1, 2, 3, 4, 6]],
                pointers: [
                  {
                    name: "i",
                    cell: null,
                  },
                ],
                rowLabels: ["table"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    note: 6,
                    mark: "found",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "dim",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: [],
                    note: 2,
                    mark: "dim",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 6,
          },
        ],
      },
      {
        id: "B",
        label: "pavings_plain(6), slabs of 1 and 3, without a memo",
        program: "plain",
        call: "pavings_plain(6)",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start a tally of how many times each length is solved.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 0, 0, 0, 0]],
                pointers: [
                  {
                    name: "i",
                    cell: null,
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 6,
              },
            ],
            caption: "Call count_plain(6).",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 0, 0, 0, 0]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 6],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 7,
              },
            ],
            caption: "Length 6 has now been solved once.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 0, 0, 0, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 6],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 6],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 8,
              },
            ],
            caption: "6 is not a base case.",
            result: {
              expr: "i < 3",
              value: false,
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 0, 0, 0, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 6],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 6,
              },
            ],
            caption: "Call count_plain(5).",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 0, 0, 0, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 5],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 7,
              },
            ],
            caption: "Length 5 has now been solved once.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 0, 0, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 5],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 5],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 8,
              },
            ],
            caption: "5 is not a base case.",
            result: {
              expr: "i < 3",
              value: false,
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 0, 0, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 5],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 6,
              },
            ],
            caption: "Call count_plain(4).",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 0, 0, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 4],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 7,
              },
            ],
            caption: "Length 4 has now been solved once.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 0, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 4],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 4],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 8,
              },
            ],
            caption: "4 is not a base case.",
            result: {
              expr: "i < 3",
              value: false,
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 0, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 4],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 6,
              },
            ],
            caption: "Call count_plain(3).",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 0, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 7,
              },
            ],
            caption: "Length 3 has now been solved once.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 3],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 8,
              },
            ],
            caption: "3 is not a base case.",
            result: {
              expr: "i < 3",
              value: false,
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 6,
              },
            ],
            caption: "Call count_plain(2).",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 0, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 7,
              },
            ],
            caption: "Length 2 has now been solved once.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 2],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 8,
              },
            ],
            caption: "2 is below 3, a base case.",
            result: {
              expr: "i < 3",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 9,
              },
            ],
            caption: "Return 1.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 1,
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 6,
              },
            ],
            caption: "Call count_plain(0).",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[0, 0, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 0],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 7,
              },
            ],
            caption: "Length 0 has now been solved once.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 0, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 0],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 8,
              },
            ],
            caption: "0 is below 3, a base case.",
            result: {
              expr: "i < 3",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 0, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 0],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 9,
              },
            ],
            caption: "Return 1.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 0, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 0],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 1,
          },
          {
            line: 10,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
            ],
            caption: "Return count_plain(2) + count_plain(0) = 2.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 0, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 2,
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 6,
              },
            ],
            caption: "Call count_plain(1).",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 0, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 1],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 7,
              },
            ],
            caption: "Length 1 has now been solved once.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 1],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 8,
              },
            ],
            caption: "1 is below 3, a base case.",
            result: {
              expr: "i < 3",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 1],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 9,
              },
            ],
            caption: "Return 1.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 1],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 1,
          },
          {
            line: 10,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
            ],
            caption: "Return count_plain(3) + count_plain(1) = 3.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 4],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 3,
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 6,
              },
            ],
            caption: "Call count_plain(2) again: nothing remembers the last answer.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 1, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 7,
              },
            ],
            caption: "Length 2 has now been solved twice.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 2, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 2],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 8,
              },
            ],
            caption: "2 is below 3, a base case.",
            result: {
              expr: "i < 3",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 2, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 9,
              },
            ],
            caption: "Return 1.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 2, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 1,
          },
          {
            line: 10,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
            ],
            caption: "Return count_plain(4) + count_plain(2) = 4.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 2, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 5],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 4,
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 6,
              },
            ],
            caption: "Call count_plain(3) again: nothing remembers the last answer.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 2, 1, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 7,
              },
            ],
            caption: "Length 3 has now been solved twice.",
            ask: {
              kind: "value",
              prompt: "How many times has length 3 been solved now?",
              answer: "2",
              check: {
                expr: "solved[3]",
                expected: "2",
              },
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 2, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 3],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 8,
              },
            ],
            caption: "3 is not a base case.",
            result: {
              expr: "i < 3",
              value: false,
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 2, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 6,
              },
            ],
            caption: "Call count_plain(2) again: nothing remembers the last answer.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 2, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: ["c10"],
                    mark: "active",
                  },
                  {
                    id: "c10",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 7,
              },
            ],
            caption: "Length 2 has now been solved 3 times.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 3, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 2],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: ["c10"],
                    mark: "active",
                  },
                  {
                    id: "c10",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 8,
              },
            ],
            caption: "2 is below 3, a base case.",
            result: {
              expr: "i < 3",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 3, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: ["c10"],
                    mark: "active",
                  },
                  {
                    id: "c10",
                    value: 2,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 9,
              },
            ],
            caption: "Return 1.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 3, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 2],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: ["c10"],
                    mark: "active",
                  },
                  {
                    id: "c10",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 1,
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 6,
              },
            ],
            caption: "Call count_plain(0) again: nothing remembers the last answer.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[1, 1, 3, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 0],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: ["c10", "c11"],
                    mark: "active",
                  },
                  {
                    id: "c10",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c11",
                    value: 0,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 7,
              },
            ],
            caption: "Length 0 has now been solved twice.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[2, 1, 3, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 0],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "active",
                  },
                ],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: ["c10", "c11"],
                    mark: "active",
                  },
                  {
                    id: "c10",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c11",
                    value: 0,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 8,
              },
            ],
            caption: "0 is below 3, a base case.",
            result: {
              expr: "i < 3",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[2, 1, 3, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 0],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: ["c10", "c11"],
                    mark: "active",
                  },
                  {
                    id: "c10",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c11",
                    value: 0,
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 9,
              },
            ],
            caption: "Return 1.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[2, 1, 3, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 0],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: ["c10", "c11"],
                    mark: "active",
                  },
                  {
                    id: "c10",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c11",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 1,
          },
          {
            line: 10,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
              {
                function: "count_plain",
                line: 10,
              },
            ],
            caption: "Return count_plain(2) + count_plain(0) = 2.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[2, 1, 3, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 3],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: ["c10", "c11"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c10",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c11",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 2,
          },
          {
            line: 10,
            stack: [
              {
                function: "pavings_plain",
                line: 3,
              },
              {
                function: "count_plain",
                line: 10,
              },
            ],
            caption: "Return count_plain(5) + count_plain(3) = 6.",
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[2, 1, 3, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: [0, 6],
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    note: 6,
                    mark: "done",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: ["c10", "c11"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c10",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c11",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 6,
          },
          {
            line: 3,
            caption: "pavings_plain(6) is 6, after 11 calls.",
            ask: {
              kind: "value",
              prompt: "How many calls did the whole run make?",
              answer: "11",
              check: {
                expr: "sum(solved)",
                expected: "11",
              },
            },
            views: [
              {
                type: "grid",
                name: "[solved]",
                rows: [[2, 1, 3, 2, 1, 1, 1]],
                pointers: [
                  {
                    name: "i",
                    cell: null,
                  },
                ],
                rowLabels: ["solved"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: 6,
                    children: ["c2", "c9"],
                    note: 6,
                    mark: "found",
                  },
                  {
                    id: "c2",
                    value: 5,
                    children: ["c3", "c8"],
                    note: 4,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: 4,
                    children: ["c4", "c7"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: 3,
                    children: ["c5", "c6"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: 1,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: 3,
                    children: ["c10", "c11"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c10",
                    value: 2,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c11",
                    value: 0,
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
            ],
            returns: 6,
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 70,
      title: "Climbing Stairs",
      url: "https://leetcode.com/problems/climbing-stairs/",
      difficulty: "easy",
      lists: ["NC", "TI"],
      reason: "A recurrence over the last step.",
    },
    {
      order: 2,
      number: 198,
      title: "House Robber",
      url: "https://leetcode.com/problems/house-robber/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A take-or-skip decision at each position.",
    },
  ],

  defence: [
    '"Say in one sentence what dp[i] means in your solution, and which cell holds the answer."',
    '"Where does your recurrence come from, and why do its cases neither overlap nor miss anything?"',
    '"What are the time and space costs, and how would you get the space down?"',
    '"Write it the other way round: top-down if you wrote a table, or a table if you wrote recursion."',
  ],
} satisfies SubconceptInput;
