// DSA-M3.4 Knapsack DP: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.dynamic-programming.knapsack-dp",
  code: "DSA-M3.4",
  track: "dsa",
  tier: "master",
  subtier: 2,
  pattern: "Dynamic Programming",
  name: "Knapsack DP",
  summary:
    "Decide for each item whether to take it or skip it under a numeric limit, with a table over items and capacity: best values, yes-or-no sums and counts of ways, with the loop direction set by whether items repeat and the loop order set by whether order counts.",
  buildsOn: [
    "dsa.dynamic-programming.decision-dp-on-a-sequence",
    "dsa.dynamic-programming.grid-dp",
  ],
  followedBy: [],

  triggers: [
    "subset that sums to",
    "split into two equal halves",
    "number of ways to make the amount",
    "limited capacity",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Knapsack DP decides, item by item, whether to take or skip, under a limit such as a weight or a total. The state is two numbers: how many items have been considered, and how much capacity is in use. `best[i][c]` is the best answer from the first i items within capacity c.",
      },
      {
        kind: "text",
        text: "Skipping item i leaves `best[i - 1][c]`. Taking it, if it fits, gives its value plus `best[i - 1][c - w]`. Keep the better of the two; for a count of ways, add them; for a yes-or-no, join them with `or`.",
      },
      {
        kind: "text",
        text: "Each row reads only the row above, so one row is enough. When each item may be used once, run the capacity loop downward, so that `best[c - w]` still holds the previous row. When items may repeat, run it upward. With a single item of weight 6 and capacity 19, the upward loop takes it three times.",
      },
      {
        kind: "text",
        text: "When counting, the order of the two loops decides what is counted. Items outside and totals inside counts each collection once; totals outside and items inside counts every ordering separately.",
      },
      {
        kind: "text",
        text: "The table has one column per unit of capacity, so the work grows with the capacity's value, not with the number of digits it is written in.",
      },
    ],
    links: [
      {
        title: "CP-Algorithms: Knapsack Problem",
        url: "https://cp-algorithms.com/dynamic_programming/knapsack.html",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "state",
        title: "Items and capacity",
        statement: "Define the state as items considered and capacity used.",
        opening:
          '"A van holds 11 cubic metres, and you have 6 parcels, each with a size and a delivery fee. What does one entry of your table mean, and how many entries does it have?"',
        level4:
          '"`best[i][c]` is the largest total fee from the first i parcels, each taken or not, using at most c cubic metres. i runs from 0 to 6 and c from 0 to 11, so the table has 7 times 12 entries, 84, and the answer is `best[6][11]`. Row 0 is all 0: no parcels, no fee. One number is not enough as the state, because whether parcel i fits depends on how much space the earlier parcels used. Filling it is O(n times C) time, and with one row of 12 entries the space is O(C)."',
        belowLevel4:
          "The player defines the state by the parcels alone, or cannot say what the capacity index means.",
      },
      {
        id: "take-or-skip",
        title: "Take or skip",
        statement: "Write the take-or-skip recurrence.",
        opening:
          '"Item 4 weighs 3 and is worth 8. Write the line that fills `best[4][c]` from row 3, and say what happens when c is 2."',
        level4:
          '"`best[4][c] = max(best[3][c], best[3][c - 3] + 8)` when c is at least 3. The first term skips item 4, the second takes it and gives the remaining capacity to the first three items. When c is 2 the item does not fit, so `best[4][2]` is just `best[3][2]`. Both terms read row 3, so item 4 is used at most once. For a count I would add the two terms, and for a yes-or-no I would use `or`. A greedy rule by value per weight is no substitute: it can take one item that blocks two better ones."',
        belowLevel4:
          "The player writes only the take term, or reads the take term from the current row in a 0/1 problem.",
      },
      {
        id: "zero-one-or-unbounded",
        title: "Loop direction",
        statement:
          "Tell 0/1 knapsack, where each item is used once, from unbounded knapsack, and set the loop direction to match.",
        opening:
          '"A hardware store sells washers by weight, as many of each kind as you like; a museum shop has one of each piece. With a bag that holds 13 and a washer of weight 4 worth 1, what does an upward capacity loop give, and is that right for each shop?"',
        level4:
          '"Upward, `best[4]` becomes 1, then `best[8]` reads the new `best[4]` and becomes 2, then `best[12]` and `best[13]` become 3: three washers. That is right for the hardware store, where items repeat, and wrong for the museum shop, where the piece exists once and the answer is 1. In one row, `best[c - w]` is either still the previous row or already the current one, depending on the direction. For one of each I loop capacity downward, so every read sees the row before this item. Both are O(n times C)."',
        belowLevel4:
          "The player picks a direction by habit and cannot say which one lets an item be reused.",
        followUps: [
          {
            when: "The player says the direction does not matter.",
            ask: '"Run the upward loop by hand for that one washer and a bag of 13. How many washers did you take?"',
          },
        ],
      },
      {
        id: "loop-order",
        title: "Combinations or sequences",
        statement:
          "Tell counting combinations from counting ordered sequences by the order of the two loops.",
        opening:
          '"Plays score 1 or 4 points. How many ordered score sheets reach 6, how many unordered tallies, and which loop goes outside for each?"',
        level4:
          '"Tallies: six 1s, or one 4 and two 1s, so 2. Sheets: all 1s, plus the 4 in any of three places among two 1s, so 4. For tallies the plays go outside and the totals inside: once the 4 has been offered, every total built after it uses the 4 after the 1s, so each collection is counted in one order. For sheets the totals go outside and the plays inside, so at each total any play may come last and each order counts. Both loops run upward, because a play can repeat. Both are O(plays times total)."',
        belowLevel4:
          "The player gets one count and cannot say which loop order produces it, or believes the order of loops never matters.",
      },
      {
        id: "numeric-capacity",
        title: "Why capacity costs",
        statement: "Explain why the running time depends on the numeric capacity.",
        opening:
          '"Twenty items and a capacity of 2 billion. How long does your table take, and what would you do instead?"',
        level4:
          '"The table has one column for every unit of capacity, so it is 20 times 2 billion cells, 40 billion: far too slow and far too big. The running time is O(n times C), which grows with the value of C, and C is written in only 10 digits, so it is exponential in the size of the input. With 20 items I would try all 2 to the 20, about a million, subsets instead, or split them into two halves of 10 and match the sums. If every weight shared a factor, such as 1,000, I would divide everything by it first."',
        belowLevel4:
          "The player calls O(n times C) polynomial without noticing that C is a value, or has no alternative for a huge capacity.",
      },
    ],
  },

  drills: [
    {
      id: "hiking-pack",
      type: "trace",
      title: "One row after each item",
      subskills: ["state", "take-or-skip"],
      prompt: [
        "A hiker packs items given as `(weight, value)`, each at most once, into a bag that holds `cap` kilos. `best[c]` is the largest value that fits in `c` kilos using the items seen so far.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def best_load(items, cap):
            best = [0] * (cap + 1)
            for weight, value in items:
                for c in range(cap, weight - 1, -1):
                    best[c] = max(best[c], best[c - weight] + value)
            return best


        print(best_load([(2, 3), (3, 4), (4, 6)], 6))
      `,
      checkpoints: [
        {
          question: "What is `best` once each item has been processed?",
          answer:
            "`[0, 0, 3, 3, 3, 3, 3]`, then `[0, 0, 3, 4, 4, 7, 7]`, then `[0, 0, 3, 4, 6, 7, 9]`.",
          check: {
            kind: "value",
            expr: "best[:]",
            expected: "[[0, 0, 3, 3, 3, 3, 3], [0, 0, 3, 4, 4, 7, 7], [0, 0, 3, 4, 6, 7, 9]]",
            at: { line: 5, moment: "after", when: "c == weight", hit: "all" },
          },
        },
        {
          question:
            "For the item (3, 4) at c = 5, what are `best[c]` and `best[c - weight]` just before line 5 runs?",
          answer:
            "3 and 3. Skipping keeps 3, from the first item alone; taking adds 4 to `best[2]`, which still holds 3 from the first item, so 7 wins.",
          check: {
            kind: "value",
            expr: "(best[c], best[c - weight])",
            expected: "(3, 3)",
            at: { line: 5, when: "weight == 3 and c == 5" },
          },
        },
        {
          question: "After the second item, say in one sentence what `best[c]` means.",
          answer:
            "The largest value that fits in `c` kilos using only the first two items, each at most once.",
          check: { kind: "judged" },
        },
        {
          question: "How many times does line 5 run?",
          answer: "12: 5 capacities for the weight-2 item, 4 for weight 3 and 3 for weight 4.",
          check: { kind: "runs", line: 5, expected: 12 },
        },
        {
          question: "What is printed?",
          answer:
            "`[0, 0, 3, 4, 6, 7, 9]`. The 9 is the first and third items, 2 + 4 kilos, 3 + 6.",
          check: { kind: "stdout", expected: "[0, 0, 3, 4, 6, 7, 9]\n" },
        },
      ],
    },
    {
      id: "gift-cards",
      type: "trace",
      title: "A table of ways, one row per card",
      subskills: ["state", "take-or-skip"],
      prompt: [
        "A shopper holds gift cards with the given values, and two cards of the same value are still different cards. `ways[i][c]` counts the sets of cards, from the first `i`, whose values add up to exactly `c`.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def count_ways(prices, budget):
            n = len(prices)
            ways = [[0] * (budget + 1) for _ in range(n + 1)]
            ways[0][0] = 1
            for i in range(1, n + 1):
                p = prices[i - 1]
                for c in range(budget + 1):
                    ways[i][c] = ways[i - 1][c]
                    if c >= p:
                        ways[i][c] += ways[i - 1][c - p]
            return ways


        ways = count_ways([2, 3, 5, 2], 7)
        print(ways[-1])
        print(ways[2])
      `,
      checkpoints: [
        {
          question: "Why is `ways[0][0]` 1 and the rest of row 0 zero?",
          answer:
            "With no cards, the empty set makes a total of 0 in exactly one way, and no other total can be made.",
          check: { kind: "judged" },
        },
        {
          question: "What is `ways[3][7]`?",
          answer: "1: from the cards 2, 3 and 5, only 2 + 5 makes 7.",
          check: { kind: "value", expr: "ways[3][7]", expected: "1" },
        },
        {
          question:
            "When `i` is 4 and `c` is 7, what are `ways[i - 1][c]` and `ways[i - 1][c - p]` just before line 10 runs?",
          answer:
            "`ways[3][7]`, 1, for skipping the second 2, and `ways[3][5]`, 2, for taking it: 3 in all.",
          check: {
            kind: "value",
            expr: "(ways[i - 1][c], ways[i - 1][c - p])",
            expected: "(1, 2)",
            at: { line: 10, when: "i == 4 and c == 7" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[1, 0, 2, 1, 1, 3, 0, 3]`, then `[1, 0, 1, 1, 0, 1, 0, 0]`.",
          check: {
            kind: "stdout",
            expected: "[1, 0, 2, 1, 1, 3, 0, 3]\n[1, 0, 1, 1, 0, 1, 0, 0]\n",
          },
        },
        {
          question: "How many times does line 10 run?",
          answer: "20: 6 totals fit the first 2, 5 fit the 3, 3 fit the 5 and 6 fit the second 2.",
          check: { kind: "runs", line: 10, expected: 20 },
        },
        {
          question: "Why does the take case read row `i - 1` and not row `i`?",
          answer:
            "Row `i - 1` has not used card `i` yet, so each card is counted at most once. Reading row `i` would let the same card be added again.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "upward-in-one-row",
      type: "predict",
      title: "The capacity loop runs upward",
      subskills: ["zero-one-or-unbounded"],
      prompt: [
        "Each item should be packed at most once. This `best_load` keeps one row and runs the capacity loop upward.",
        "Give the output without running the code.",
      ],
      program: py`
        def best_load(items, cap):
            best = [0] * (cap + 1)
            for weight, value in items:
                for c in range(weight, cap + 1):
                    best[c] = max(best[c], best[c - weight] + value)
            return best[cap]


        print(best_load([(3, 5)], 9))
        print(best_load([(2, 3), (5, 9)], 7))
      `,
      expected: { kind: "prints", stdout: "15\n12\n" },
      explanation: [
        "Upward, `best[6]` reads `best[3]` after it already holds the item, and `best[9]` reads `best[6]`: the one item is packed three times, 15.",
        "The second line is right by luck: 2 + 5 fills 7 for 12, and no repeated item beats it.",
        "Downward, every read sees the row from before the current item, so the first line gives 5.",
      ],
      followUps: [
        {
          question:
            "Look at the changed program, where line 4 ensures each item is used at most once. What is printed now?",
          line: 4,
          replacement: "for c in range(cap, weight - 1, -1):",
          expected: { kind: "prints", stdout: "5\n12\n" },
        },
      ],
    },
    {
      id: "count-selections",
      type: "implement",
      title: "The inner loop of count_selections",
      subskills: ["take-or-skip", "zero-one-or-unbounded"],
      prompt: [
        "`count_selections(prices, budget)` counts the sets of items, each used at most once, whose prices add up to exactly `budget`. Two items with the same price are different items.",
        "`ways[c]` is the number of sets from the items seen so far that add up to `c`. Replace `pass` with the loop over capacities for one item.",
      ],
      starter: py`
        def count_selections(prices, budget):
            ways = [1] + [0] * budget
            for p in prices:
                pass
            return ways[budget]
      `,
      tests: [
        { call: "count_selections([4, 1, 3, 5, 2], 6)", expected: "3" },
        { call: "count_selections([2, 2, 2], 4)", expected: "3" },
        { call: "count_selections([3], 3)", expected: "1" },
        { call: "count_selections([5, 6], 4)", expected: "0" },
        { call: "count_selections([], 0)", expected: "1" },
        { call: "count_selections([1, 1, 1, 1], 2)", expected: "6" },
      ],
      reference: py`
        def count_selections(prices, budget):
            ways = [1] + [0] * budget
            for p in prices:
                for c in range(budget, p - 1, -1):
                    ways[c] += ways[c - p]
            return ways[budget]
      `,
      wrong: [
        {
          why: "Runs the capacity loop upward, so an item already counted at a smaller total is added again.",
          code: py`
            def count_selections(prices, budget):
                ways = [1] + [0] * budget
                for p in prices:
                    for c in range(p, budget + 1):
                        ways[c] += ways[c - p]
                return ways[budget]
          `,
        },
        {
          why: "Overwrites the count with the take case, so the sets that skip the item are lost.",
          code: py`
            def count_selections(prices, budget):
                ways = [1] + [0] * budget
                for p in prices:
                    for c in range(budget, p - 1, -1):
                        ways[c] = ways[c - p]
                return ways[budget]
          `,
        },
        {
          why: "Stops one capacity too early, so the item never forms a set on its own at `c == p`.",
          code: py`
            def count_selections(prices, budget):
                ways = [1] + [0] * budget
                for p in prices:
                    for c in range(budget, p, -1):
                        ways[c] += ways[c - p]
                return ways[budget]
          `,
        },
      ],
    },
    {
      id: "plank-cuts",
      type: "implement",
      title: "best_cuts with pieces that repeat",
      subskills: ["zero-one-or-unbounded"],
      prompt: [
        "A carpenter cuts a plank of length `length` into pieces whose lengths appear in `prices`, a dict from piece length to sale price. Any piece may be cut any number of times, and wood left over is thrown away.",
        "Write `best_cuts(prices, length)`, which returns the most money the plank can make, using one list indexed by length.",
      ],
      starter: py`
        def best_cuts(prices, length):
            pass
      `,
      tests: [
        { call: "best_cuts({2: 5, 3: 7}, 7)", expected: "17" },
        { call: "best_cuts({3: 8}, 10)", expected: "24" },
        { call: "best_cuts({4: 9}, 3)", expected: "0" },
        { call: "best_cuts({1: 1, 5: 6}, 0)", expected: "0" },
        { call: "best_cuts({2: 3, 5: 9, 6: 10}, 12)", expected: "21" },
      ],
      reference: py`
        def best_cuts(prices, length):
            best = [0] * (length + 1)
            for piece, price in prices.items():
                for c in range(piece, length + 1):
                    best[c] = max(best[c], best[c - piece] + price)
            return best[length]
      `,
      alsoAccepted: [
        py`
          def best_cuts(prices, length):
              best = [0] * (length + 1)
              for c in range(1, length + 1):
                  for piece, price in prices.items():
                      if piece <= c:
                          best[c] = max(best[c], best[c - piece] + price)
              return best[length]
        `,
      ],
      wrong: [
        {
          why: "Runs the loop downward, as for items used once, so each piece length is cut at most once.",
          code: py`
            def best_cuts(prices, length):
                best = [0] * (length + 1)
                for piece, price in prices.items():
                    for c in range(length, piece - 1, -1):
                        best[c] = max(best[c], best[c - piece] + price)
                return best[length]
          `,
        },
        {
          why: "Overwrites each entry with the take case, so a better plan found with an earlier piece is lost.",
          code: py`
            def best_cuts(prices, length):
                best = [0] * (length + 1)
                for piece, price in prices.items():
                    for c in range(piece, length + 1):
                        best[c] = best[c - piece] + price
                return best[length]
          `,
        },
      ],
    },
    {
      id: "score-sheets",
      type: "trace",
      title: "Score sheets with totals outside",
      subskills: ["loop-order"],
      prompt: [
        "In a ball game, scoring plays are worth the points in `plays`. A score sheet lists the plays in the order they happened, so 2 then 3 and 3 then 2 are different sheets. `ways[t]` counts the sheets that reach exactly `t` points.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def score_sheets(plays, total):
            ways = [1] + [0] * total
            for t in range(1, total + 1):
                for p in plays:
                    if p <= t:
                        ways[t] += ways[t - p]
            return ways


        print(score_sheets([2, 3], 9))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[1, 0, 1, 1, 1, 2, 2, 3, 4, 5]`",
          check: { kind: "stdout", expected: "[1, 0, 1, 1, 1, 2, 2, 3, 4, 5]\n" },
        },
        {
          question: "When `t` is 8, what does line 6 add for each play, in order?",
          answer: "`ways[6]`, 2, for a last play of 2, then `ways[5]`, 2, for a last play of 3.",
          check: {
            kind: "value",
            expr: "ways[t - p]",
            expected: "[2, 2]",
            at: { line: 6, when: "t == 8", hit: "all" },
          },
        },
        {
          question: "List the sheets that reach 7.",
          answer: "2, 2, 3 and 2, 3, 2 and 3, 2, 2: three sheets, the same plays in three orders.",
          check: { kind: "judged" },
        },
        {
          question: "How many times does line 6 run?",
          answer: "15: no play fits 1, only the 2 fits 2, and both fit every total from 3 to 9.",
          check: { kind: "runs", line: 6, expected: 15 },
        },
        {
          question: "Which loop is outside, and why does that count orders separately?",
          answer:
            "The totals. At each total every play is tried as the last one, so a sheet ending in 2 and a sheet ending in 3 are both counted, whatever came before.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "sheets-or-tallies",
      type: "predict",
      title: "Swapping the two loops",
      subskills: ["loop-order"],
      prompt: [
        "A rugby-style game scores a penalty for 3, a try for 5 and a converted try for 7. `sheets` counts score sheets, where order matters; `tallies` counts how many of each play, where it does not. Only the order of the loops differs.",
        "Give the output without running the code.",
      ],
      program: py`
        def sheets(scoring, score):
            ways = [1] + [0] * score
            for s in range(1, score + 1):
                for points in scoring.values():
                    if points <= s:
                        ways[s] += ways[s - points]
            return ways[score]


        def tallies(scoring, score):
            ways = [1] + [0] * score
            for points in scoring.values():
                for s in range(points, score + 1):
                    ways[s] += ways[s - points]
            return ways[score]


        scoring = {"penalty": 3, "try": 5, "converted try": 7}
        print(sheets(scoring, 15), tallies(scoring, 15))
        print(sheets(scoring, 10), tallies(scoring, 10))
      `,
      expected: { kind: "prints", stdout: "8 3\n3 2\n" },
      explanation: [
        "15 points can be five penalties, three tries, or one of each play. That is 3 tallies. As sheets, the first two have one order each and the last has 6, so 8.",
        "10 points can be two tries, or a penalty and a converted try. That is 2 tallies, and 3 sheets because the second one has two orders.",
        "With the plays outside, every total is built with the plays in the order they were offered, so each tally is counted once.",
      ],
    },
    {
      id: "capacity-scaled",
      type: "trace",
      title: "The same crates in smaller units",
      subskills: ["numeric-capacity"],
      prompt: [
        "The same three crates are weighed twice: once in units of 100 kilos, and once in kilos, so in the second call every weight and the capacity are 100 times larger.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def best_load(items, cap):
            best = [0] * (cap + 1)
            for weight, value in items:
                for c in range(cap, weight - 1, -1):
                    best[c] = max(best[c], best[c - weight] + value)
            return best[cap]


        crates = [(3, 5), (4, 6), (5, 8)]
        print(best_load(crates, 9))
        print(best_load([(w * 100, v) for w, v in crates], 900))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`14` twice: the second and third crates, in either unit.",
          check: { kind: "stdout", expected: "14\n14\n" },
        },
        {
          question: "How many times does line 5 run in the first call?",
          answer: "18: 7 + 6 + 5, one for each capacity from 9 down to the crate's weight.",
          check: { kind: "runs", line: 5, when: "cap == 9", expected: 18 },
        },
        {
          question: "How many times does line 5 run in the second call?",
          answer: "1503: 601 + 501 + 401.",
          check: { kind: "runs", line: 5, when: "cap == 900", expected: 1503 },
        },
        {
          question:
            "Give the running time in terms of n items and capacity C, and say why it is not polynomial in the size of the input.",
          answer:
            "O(n times C). The input states C in about log C digits, so a capacity one digit longer makes the work about 10 times bigger: exponential in the number of digits, which is called pseudo-polynomial.",
          check: { kind: "judged" },
        },
        {
          question: "How could the second call be made as cheap as the first?",
          answer:
            "Divide every weight and the capacity by their common factor, 100, before filling the table. With very few items and a huge capacity, trying all 2 to the n subsets can also beat the table.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "best-ratio-first",
      type: "predict",
      title: "Best value per kilo first",
      subskills: ["take-or-skip"],
      prompt: [
        "Items are `(weight, value)` and each may be packed once. `by_ratio` walks the list, which is given best value per kilo first, and packs every item that still fits. `best_load` is the one-row table.",
        "Give the output without running the code.",
      ],
      program: py`
        def by_ratio(items, cap):
            total = 0
            for weight, value in items:
                if weight <= cap:
                    cap -= weight
                    total += value
            return total


        def best_load(items, cap):
            best = [0] * (cap + 1)
            for weight, value in items:
                for c in range(cap, weight - 1, -1):
                    best[c] = max(best[c], best[c - weight] + value)
            return best[cap]


        items = [(5, 10), (4, 7), (4, 7)]
        print(by_ratio(items, 8), best_load(items, 8))
        print(by_ratio(items, 9), best_load(items, 9))
      `,
      expected: { kind: "prints", stdout: "10 14\n17 17\n" },
      explanation: [
        "With 8 kilos the greedy rule packs the 5-kilo item for 10 and then nothing else fits. Skipping it leaves room for both 4-kilo items, 14.",
        "With 9 kilos the 5 and one 4 fit together, so the greedy rule happens to be right.",
        "Take-or-skip compares both choices for every item at every capacity, so it finds that skipping the best-ratio item is better.",
      ],
    },
    {
      id: "name-the-trigger",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["state", "take-or-skip"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A teacher has a list of past exam scores and wants to know whether some subset that sums to exactly 100 exists, to build a mock paper.",
          answer: "Knapsack DP",
          subconcept: "dsa.dynamic-programming.knapsack-dp",
          why: '"Subset that sums to" a target, each score used once: a yes-or-no row over totals 0 to 100, filled downward.',
        },
        {
          text: "Two bakers must share the day's cake orders, each order going whole to one baker. Split them into two equal halves of baking time, or as close to equal as the orders allow.",
          answer: "Knapsack DP",
          subconcept: "dsa.dynamic-programming.knapsack-dp",
          why: '"Split them into two equal halves": find which totals up to half the sum one baker can reach; the closest to half wins. Target: the total time divided by 2, rounded down.',
        },
        {
          text: "Put a plus or a minus in front of every number in a list so that the signed total is exactly the target. Count the ways to assign signs.",
          answer: "Knapsack DP",
          subconcept: "dsa.dynamic-programming.knapsack-dp",
          why: "The numbers with a plus form a subset P, and P minus the rest equals the target, so P sums to (total + target) / 2. Count the subsets with that sum; if it is not a whole number, there are none.",
        },
        {
          text: "A parking meter takes coins of 20, 50 and 100 pence one at a time. Give the number of ways to make the amount of a 2.40 fee, where dropping 20 then 50 differs from 50 then 20.",
          answer: "Knapsack DP",
          subconcept: "dsa.dynamic-programming.knapsack-dp",
          why: '"Number of ways to make the amount", and the order of coins matters: totals in the outer loop, coins inside, each loop upward.',
        },
        {
          text: "A drone has limited capacity, 5 kilos. Choose parcels, each with a weight and a delivery fee, to earn the most on one flight.",
          answer: "Knapsack DP",
          subconcept: "dsa.dynamic-programming.knapsack-dp",
          why: '"Limited capacity" and one of each parcel: 0/1 knapsack on the fee, capacity loop downward.',
        },
        {
          text: "A fairground booth pays out prizes in coins worth 1, 9 and 13 tokens. Pay out a prize of 18 tokens in the fewest coins.",
          answer: "Decision DP on a sequence",
          accept: ["Knapsack DP"],
          subconcept: "dsa.dynamic-programming.decision-dp-on-a-sequence",
          why: '"Fewest coins" asks for a minimum over the last coin, DSA-M3.1, not a count of ways. Greedy fails here: 13 and five 1s is six coins, where 9 and 9 is two.',
        },
        {
          text: "A florist ties seven bunches, each with a set number of stems. Print a card for all subsets of the bunches that fit a vase of 12 stems.",
          answer: "Backtracking",
          subconcept: "dsa.backtracking.subsets-and-combinations",
          why: '"All subsets" must be listed one by one, DSA-M2.1. A table only counts them or finds the best.',
        },
        {
          text: "A van can carry 500 kilos. Load as many parcels as possible from a pile of different weights; their value does not matter.",
          answer: "Single-pass greedy",
          subconcept: "dsa.array-patterns.single-pass-greedy",
          why: '"As many parcels as possible" with no values: take the lightest first, DSA-P3.3. Swapping any heavier parcel for a lighter one never loses a place.',
        },
        {
          text: "Cut a string of letters into as many parts as possible so that each letter appears in only one part.",
          answer: "Reach and partition greedy",
          subconcept: "dsa.greedy.reach-and-partition-greedy",
          why: '"As many parts as possible" is a partition by last positions, DSA-M4.1, not a subset sum: the parts are contiguous and nothing is weighed.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "table", type: "grid" }],
    programs: [
      {
        id: "zero-one",
        code: py`
          def best_load(items, cap):
              best = [[0] * (cap + 1) for _ in range(len(items) + 1)]
              for i in range(1, len(items) + 1):
                  weight, value = items[i - 1]
                  for c in range(cap + 1):
                      if weight > c:
                          best[i][c] = best[i - 1][c]
                      else:
                          best[i][c] = max(best[i - 1][c], best[i - 1][c - weight] + value)
              return best[-1][-1]
        `,
        bind: [
          {
            type: "grid",
            expr: "best",
            marks:
              '{(i - 1, c): "read", **({(i - 1, c - weight): "read"} if weight <= c else {}), (i, c): "active"}',
          },
        ],
      },
      {
        id: "unbounded",
        code: py`
          def best_load(items, cap):
              best = [[0] * (cap + 1) for _ in range(len(items) + 1)]
              for i in range(1, len(items) + 1):
                  weight, value = items[i - 1]
                  for c in range(cap + 1):
                      if weight > c:
                          best[i][c] = best[i - 1][c]
                      else:
                          best[i][c] = max(best[i - 1][c], best[i][c - weight] + value)
              return best[-1][-1]
        `,
        bind: [
          {
            type: "grid",
            expr: "best",
            marks:
              '{(i - 1, c): "read", **({(i, c - weight): "read"} if weight <= c else {}), (i, c): "active"}',
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "Once each: (1, 2), (3, 5), (2, 3), capacity 4",
        program: "zero-one",
        call: "best_load([(1, 2), (3, 5), (2, 3)], 4)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption:
              "One row per item plus a row for no items, one column per capacity; everything starts at 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 7,
            caption: "Item (1, 2), capacity 0: it does not fit, so copy the cell above, 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [1, 0], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 9,
            caption:
              "Capacity 1: skip gives 0, take gives 2 plus the cell above-left at capacity 0. Take: 2.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [0, 1], mark: "read" },
                  { cell: [1, 1], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 2: skip gives 0, take gives 2 plus row 0 at capacity 1, 0. Take: 2.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 0, 0],
                  [0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [0, 2], mark: "read" },
                  { cell: [1, 2], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 3: take wins again, 2.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 0],
                  [0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 2], mark: "read" },
                  { cell: [0, 3], mark: "read" },
                  { cell: [1, 3], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 4: 2. With one item, the best is that item whenever it fits.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 2],
                  [0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 3], mark: "read" },
                  { cell: [0, 4], mark: "read" },
                  { cell: [1, 4], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 7,
            caption: "Item (3, 5), capacity 0: too heavy, copy 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 2],
                  [0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [2, 0], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 7,
            caption: "Capacity 1: too heavy, copy 2 from above.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 2],
                  [0, 2, 0, 0, 0],
                  [0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 1], mark: "read" },
                  { cell: [2, 1], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 7,
            caption: "Capacity 2: too heavy, copy 2.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 2],
                  [0, 2, 2, 0, 0],
                  [0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 2], mark: "read" },
                  { cell: [2, 2], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 3: skip gives 2, take gives 5 plus row 1 at capacity 0. Take: 5.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 2],
                  [0, 2, 2, 5, 0],
                  [0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [1, 3], mark: "read" },
                  { cell: [2, 3], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 9,
            caption:
              "Capacity 4: skip gives 2, take gives 5 plus row 1 at capacity 1, which is 2. Take: 7.",
            ask: {
              kind: "value",
              prompt: "Item (3, 5) at capacity 4: skip or take, and what goes in the cell?",
              answer: "Take: 5 plus the 2 above-left, 7.",
              check: { expr: "best[2][4]", expected: "7" },
            },
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 2],
                  [0, 2, 2, 5, 7],
                  [0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 1], mark: "read" },
                  { cell: [1, 4], mark: "read" },
                  { cell: [2, 4], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 7,
            caption: "Item (2, 3), capacity 0: too heavy, copy 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 2],
                  [0, 2, 2, 5, 7],
                  [0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [2, 0], mark: "read" },
                  { cell: [3, 0], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 7,
            caption: "Capacity 1: too heavy, copy 2.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 2],
                  [0, 2, 2, 5, 7],
                  [0, 2, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [2, 1], mark: "read" },
                  { cell: [3, 1], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 2: skip gives 2, take gives 3 plus row 2 at capacity 0. Take: 3.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 2],
                  [0, 2, 2, 5, 7],
                  [0, 2, 3, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [2, 0], mark: "read" },
                  { cell: [2, 2], mark: "read" },
                  { cell: [3, 2], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 9,
            caption:
              "Capacity 3: skip gives 5, take gives 3 plus row 2 at capacity 1, also 5. Either way, 5.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 2],
                  [0, 2, 2, 5, 7],
                  [0, 2, 3, 5, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [2, 1], mark: "read" },
                  { cell: [2, 3], mark: "read" },
                  { cell: [3, 3], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 4: skip gives 7, take gives 3 plus row 2 at capacity 2, 5. Skip: 7.",
            ask: {
              kind: "choice",
              prompt: "Item (2, 3) at capacity 4: which wins?",
              options: ["Skip", "Take"],
              answer: "Skip",
              check: { expr: "best[3][4] == best[2][4]", expected: "True" },
            },
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 2],
                  [0, 2, 2, 5, 7],
                  [0, 2, 3, 5, 7],
                ],
                pointers: [],
                marks: [
                  { cell: [2, 2], mark: "read" },
                  { cell: [2, 4], mark: "read" },
                  { cell: [3, 4], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
          },
          {
            line: 10,
            caption: "Return the bottom-right cell, 7: the first two items, 1 + 3 kilos.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0],
                  [0, 2, 2, 2, 2],
                  [0, 2, 2, 5, 7],
                  [0, 2, 3, 5, 7],
                ],
                pointers: [],
                marks: [
                  { cell: [2, 2], mark: "read" },
                  { cell: [2, 4], mark: "read" },
                  { cell: [3, 4], mark: "active" },
                ],
                rowLabels: ["no items", "(1, 2)", "(3, 5)", "(2, 3)"],
                colLabels: ["0", "1", "2", "3", "4"],
              },
            ],
            returns: 7,
          },
        ],
      },
      {
        id: "B",
        label: "Repeats allowed: (2, 3), (3, 5), capacity 6",
        program: "unbounded",
        call: "best_load([(2, 3), (3, 5)], 6)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption:
              "Items may repeat. One row per item plus a row for no items; everything starts at 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 7,
            caption: "Item (2, 3), capacity 0: too heavy, copy 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [1, 0], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 7,
            caption: "Capacity 1: too heavy, copy 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [1, 1], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 2: take reads this row at capacity 0: 0 + 3 = 3.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 2], mark: "read" },
                  { cell: [1, 0], mark: "read" },
                  { cell: [1, 2], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 3: take reads this row at capacity 1: 3.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 3], mark: "read" },
                  { cell: [1, 1], mark: "read" },
                  { cell: [1, 3], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption:
              "Capacity 4: take reads this row at capacity 2, which already holds one copy: 3 + 3 = 6.",
            ask: {
              kind: "choice",
              prompt: "Capacity 4 for item (2, 3). Which cell does the take case read?",
              options: ["Row 0, capacity 2", "Row 1, capacity 2"],
              answer: "Row 1, capacity 2",
              check: { expr: "best[1][4] == best[1][2] + 3", expected: "True" },
            },
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 6, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 4], mark: "read" },
                  { cell: [1, 2], mark: "read" },
                  { cell: [1, 4], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 5: take reads this row at capacity 3: 6.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 6, 6, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 5], mark: "read" },
                  { cell: [1, 3], mark: "read" },
                  { cell: [1, 5], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 6: take reads this row at capacity 4: three copies, 9.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 6, 6, 9],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 6], mark: "read" },
                  { cell: [1, 4], mark: "read" },
                  { cell: [1, 6], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 7,
            caption: "Item (3, 5), capacity 0: too heavy, copy 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 6, 6, 9],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [2, 0], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 7,
            caption: "Capacity 1: too heavy, copy 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 6, 6, 9],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 1], mark: "read" },
                  { cell: [2, 1], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 7,
            caption: "Capacity 2: too heavy, copy 3.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 6, 6, 9],
                  [0, 0, 3, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 2], mark: "read" },
                  { cell: [2, 2], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 3: skip gives 3, take gives 5 plus this row at capacity 0. Take: 5.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 6, 6, 9],
                  [0, 0, 3, 5, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 3], mark: "read" },
                  { cell: [2, 0], mark: "read" },
                  { cell: [2, 3], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption:
              "Capacity 4: skip gives 6, take gives 5 plus this row at capacity 1, 0. Skip: 6.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 6, 6, 9],
                  [0, 0, 3, 5, 6, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 4], mark: "read" },
                  { cell: [2, 1], mark: "read" },
                  { cell: [2, 4], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption:
              "Capacity 5: skip gives 6, take gives 5 plus this row at capacity 2, 3. Take: 8.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 6, 6, 9],
                  [0, 0, 3, 5, 6, 8, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 5], mark: "read" },
                  { cell: [2, 2], mark: "read" },
                  { cell: [2, 5], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption:
              "Capacity 6: skip gives 9, take gives 5 plus this row at capacity 3, 5. Take: 10, two copies of (3, 5).",
            ask: {
              kind: "value",
              prompt: "What goes in the last cell?",
              answer: "10",
              check: { expr: "best[2][6]", expected: "10" },
            },
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 6, 6, 9],
                  [0, 0, 3, 5, 6, 8, 10],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 6], mark: "read" },
                  { cell: [2, 3], mark: "read" },
                  { cell: [2, 6], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 10,
            caption: "Return 10.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 6, 6, 9],
                  [0, 0, 3, 5, 6, 8, 10],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 6], mark: "read" },
                  { cell: [2, 3], mark: "read" },
                  { cell: [2, 6], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
            returns: 10,
          },
        ],
      },
      {
        id: "C",
        label: "Once each: (2, 3), (3, 5), capacity 6",
        program: "zero-one",
        call: "best_load([(2, 3), (3, 5)], 6)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption:
              "The same items as preset B, but each may be used once. Everything starts at 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 7,
            caption: "Item (2, 3), capacity 0: too heavy, copy 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [1, 0], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 7,
            caption: "Capacity 1: too heavy, copy 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [1, 1], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 2: take reads row 0 at capacity 0: 3.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 0, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [0, 2], mark: "read" },
                  { cell: [1, 2], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 3: take reads row 0 at capacity 1: 3.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 0, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [0, 3], mark: "read" },
                  { cell: [1, 3], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption:
              "Capacity 4: take reads row 0 at capacity 2, which is 0, so still 3. The item cannot be taken twice.",
            ask: {
              kind: "value",
              prompt: "Item (2, 3) at capacity 4, once only. What goes in the cell?",
              answer: "3: the take case reads row 0 at capacity 2, which is 0.",
              check: { expr: "best[1][4]", expected: "3" },
            },
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 3, 0, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 2], mark: "read" },
                  { cell: [0, 4], mark: "read" },
                  { cell: [1, 4], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 5: 3.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 3, 3, 0],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 3], mark: "read" },
                  { cell: [0, 5], mark: "read" },
                  { cell: [1, 5], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 6: 3.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 3, 3, 3],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 4], mark: "read" },
                  { cell: [0, 6], mark: "read" },
                  { cell: [1, 6], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 7,
            caption: "Item (3, 5), capacity 0: too heavy, copy 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 3, 3, 3],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [2, 0], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 7,
            caption: "Capacity 1: too heavy, copy 0.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 3, 3, 3],
                  [0, 0, 0, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 1], mark: "read" },
                  { cell: [2, 1], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 7,
            caption: "Capacity 2: too heavy, copy 3.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 3, 3, 3],
                  [0, 0, 3, 0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 2], mark: "read" },
                  { cell: [2, 2], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 3: take gives 5 plus row 1 at capacity 0. Take: 5.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 3, 3, 3],
                  [0, 0, 3, 5, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [1, 3], mark: "read" },
                  { cell: [2, 3], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 4: take gives 5 plus row 1 at capacity 1, 0. Take: 5.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 3, 3, 3],
                  [0, 0, 3, 5, 5, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 1], mark: "read" },
                  { cell: [1, 4], mark: "read" },
                  { cell: [2, 4], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 5: take gives 5 plus row 1 at capacity 2, 3. Both items: 8.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 3, 3, 3],
                  [0, 0, 3, 5, 5, 8, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 2], mark: "read" },
                  { cell: [1, 5], mark: "read" },
                  { cell: [2, 5], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 9,
            caption: "Capacity 6: take gives 5 plus row 1 at capacity 3, 3. 8 again.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 3, 3, 3],
                  [0, 0, 3, 5, 5, 8, 8],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 3], mark: "read" },
                  { cell: [1, 6], mark: "read" },
                  { cell: [2, 6], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
          },
          {
            line: 10,
            caption: "Return 8, against 10 when items may repeat.",
            views: [
              {
                type: "grid",
                name: "best",
                rows: [
                  [0, 0, 0, 0, 0, 0, 0],
                  [0, 0, 3, 3, 3, 3, 3],
                  [0, 0, 3, 5, 5, 8, 8],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 3], mark: "read" },
                  { cell: [1, 6], mark: "read" },
                  { cell: [2, 6], mark: "active" },
                ],
                rowLabels: ["no items", "(2, 3)", "(3, 5)"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6"],
              },
            ],
            returns: 8,
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 416,
      title: "Partition Equal Subset Sum",
      url: "https://leetcode.com/problems/partition-equal-subset-sum/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "Take or skip each item toward a target sum.",
    },
    {
      order: 2,
      number: 518,
      title: "Coin Change II",
      url: "https://leetcode.com/problems/coin-change-ii/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "Unbounded items, where the loop order decides what is counted.",
    },
  ],

  defence: [
    '"What do the two numbers in your state stand for, and which entry is the answer?"',
    '"Why does your capacity loop run in that direction, and what changes if items may repeat?"',
    '"Which loop is outside, and would swapping the two loops change the count?"',
    '"The capacity becomes a billion. What happens to your solution, and what would you do?"',
  ],
} satisfies SubconceptInput;
