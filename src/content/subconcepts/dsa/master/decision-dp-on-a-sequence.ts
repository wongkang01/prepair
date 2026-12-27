// DSA-M3.1 Decision DP on a Sequence: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.dynamic-programming.decision-dp-on-a-sequence",
  code: "DSA-M3.1",
  track: "dsa",
  tier: "master",
  subtier: 2,
  pattern: "Dynamic Programming",
  name: "Decision DP on a Sequence",
  summary:
    "Fill one table entry per state, an amount or a position, by trying every choice that could have come last and keeping the best: minimums over amounts, best answers ending at each index, yes-or-no tables over prefixes, and one value per state when a choice depends on the one before.",
  buildsOn: ["dsa.dynamic-programming.one-dimensional-dp", "dsa.array-patterns.single-pass-greedy"],
  followedBy: ["dsa.dynamic-programming.knapsack-dp"],

  triggers: [
    "fewest coins",
    "can the string be segmented",
    "longest increasing subsequence",
    "cooldown",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: 'Decision DP keeps one table entry per state and fills each entry from the choice that came last. Say first what an entry means, in one sentence, such as "the fewest stamps that make exactly a pence" or "the longest valid sequence that ends at index i".',
      },
      {
        kind: "text",
        text: "To fill an entry, loop over every choice that could have been made last, read the entry that choice leaves behind, and keep the best. With stamps of 8 and 9 pence, `f[25] = 1 + min(f[17], f[16])`.",
      },
      {
        kind: "text",
        text: "Some states cannot be reached by any sequence of choices, and they must never win. Under a minimum, start them at infinity; in a yes-or-no table, start them at `False`.",
      },
      {
        kind: "text",
        text: "A subsequence keeps the order but may skip elements; a subarray is one unbroken stretch. In `[4, 1, 5]`, `[4, 5]` is a subsequence and not a subarray. A subarray ending at i can only extend the one ending at i - 1; a subsequence ending at i may extend any earlier one.",
      },
      {
        kind: "text",
        text: "When the choice allowed now depends on the one made before, as for a stall that may not sell the same flavour two days running, keep one value per state at each step: here, one per flavour. The running time is the number of states times the choices tried for each.",
      },
    ],
    links: [
      {
        title: "Longest Increasing Subsequence",
        url: "https://www.hellointerview.com/learn/code/dynamic-programming/longest-increasing-subsequence",
      },
      {
        title: "Word Break",
        url: "https://www.hellointerview.com/learn/code/dynamic-programming/word-break",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "state-definition",
        title: "Defining the state",
        statement:
          'Define the state as "the best answer for the prefix ending at i" or "for amount a".',
        opening:
          '"A hardware shop sells screws in boxes of 9 and 14. A customer needs exactly 51 screws in as few boxes as possible. Say in one sentence what one entry of your table means, and which entry is the answer."',
        level4:
          '"f[a] is the fewest boxes that hold exactly a screws, for every a from 0 to 51, and the answer is f[51]."',
        belowLevel4:
          "The player describes the loop instead of the meaning of an entry, or defines the state as the boxes chosen so far.",
      },
      {
        id: "last-choice",
        title: "Loop over the last choice",
        statement: "Loop over the last choice inside the recurrence.",
        opening:
          '"A strip 14 units long is covered with tiles 1, 3 and 4 units long. Fill one entry of your table out loud: what do you loop over, and what is the fewest number of tiles for the whole strip?"',
        level4:
          '"For length a, I loop over the tile laid last. A tile of length t, if t is at most a, leaves a strip of a - t, whose best I already have, so f[a] is 1 plus the minimum of f[a - 1], f[a - 3] and f[a - 4]. Every possible last tile is tried, so the best plan is among them. For 14 that gives 4: two 4s and two 3s. The loop is the reason this is not greedy: always laying the longest tile gives 4, 1, 1 for a strip of 6, three tiles, where two 3s need only two. Time is O(length times tile kinds)."',
        belowLevel4:
          "The player tries only one candidate for the last choice, such as the largest tile, or cannot say why every candidate must be tried.",
      },
      {
        id: "unreachable",
        title: "Unreachable states",
        statement: "Initialise unreachable states so that they never win.",
        opening:
          '"Your table holds the fewest banknotes for each total, with notes of 20 and 50. What should the entry for 30 hold, and what goes wrong if it holds 0?"',
        level4:
          '"No mix of 20s and 50s makes 30, so f[30] must be infinity, a value no minimum ever picks, and 1 plus infinity stays infinity. If it held 0, it would look like a total that costs nothing: f[80] reads f[30] when the last note is a 50, and would come out as 1 instead of 4. Only f[0] is 0, because the empty total needs no notes. At the end I turn infinity into the answer the caller expects, such as None. In a yes-or-no table the same rule is: everything starts False except the empty prefix."',
        belowLevel4:
          "The player starts every entry at 0, or cannot say which entry is the true base case.",
        followUps: [
          {
            when: "The player says 0 is safe because the minimum fixes it later.",
            ask: '"Fill f[0] to f[80] in steps of 10 with unreachable totals at 0. What is f[80]?"',
          },
        ],
      },
      {
        id: "subsequence-subarray",
        title: "Subsequence or subarray",
        statement: "Tell a subsequence, which may skip elements, from a subarray, which may not.",
        opening:
          '"In the list [9, 2, 8, 3, 7], what is the longest strictly falling run, and the longest strictly falling subsequence?"',
        level4:
          '"A run is a subarray, one unbroken stretch, so the best is 2: 9, 2 or 8, 3. A subsequence may skip, so 9, 8, 7 gives 3. For the run, the entry ending at i extends only the entry at i - 1, so one pass is O(n). For the subsequence, the entry ending at i may extend any earlier j with a larger value, so I loop over all j and it is O(n squared). The answer is the best entry anywhere, not the last one, because the best sequence can end at any index. If the statement says contiguous, I use the run; if it says the elements need not be next to each other, the subsequence."',
        belowLevel4:
          "The player uses the same recurrence for both, or answers with the last entry of the table.",
      },
      {
        id: "state-per-choice",
        title: "One value per state",
        statement:
          "Keep one value per state when the allowed choice depends on the previous choice.",
        opening:
          '"A runner trains each day: an easy run, a hard run or a rest day, each with a fitness score. After a hard run the next day must be a rest. What do you store for each day, and why is one number not enough?"',
        level4:
          "\"One number per day loses how the day ended, and that decides what tomorrow may be. I keep three values per day: the best score ending with a rest, with an easy run and with a hard run. Rest takes the best of yesterday's three. Easy takes the best of yesterday's rest and easy. Hard also reads yesterday's rest and easy, and the next day can only read hard into rest. Each day I compute the three new values from the old three before replacing them. That is 3 states times at most 3 choices per day, O(n) time and O(1) space. The answer is the best of the three on the last day.\"",
        belowLevel4:
          "The player keeps one running total with a flag and decides each day greedily, or updates the states in place so that one day reads another value from the same day.",
      },
      {
        id: "complexity",
        title: "States times choices",
        statement: "Give the complexity as the number of states times the number of choices.",
        opening:
          '"You fill a yes-or-no table over the prefixes of a 50-letter string, checking each possible last word against a set of 300 words, none longer than 21 letters. Count the states and the choices, and give the time."',
        level4:
          '"There are 51 states, one per prefix including the empty one. For each, I can try every start j before it, up to 50 choices, and each choice slices and hashes a piece of up to 50 letters, so O(n cubed) if I am careless. Since no word is longer than 21, I only try the last 21 starts, so it is 51 times 21 choices, each costing up to 21 to slice and hash: O(n times L squared). Looping over the 300 words instead costs O(n times W times L). Which is better depends on whether W is bigger than L. The space is O(n)."',
        belowLevel4:
          "The player gives O(n) because there is one table, or forgets the cost of each choice.",
      },
    ],
  },

  drills: [
    {
      id: "cheapest-rolls",
      type: "trace",
      title: "Cheapest packs for ten rolls",
      subskills: ["state-definition", "last-choice"],
      prompt: [
        "A bakery sells rolls only in packs, given as `(size, price)`. `cheapest(packs, n)` finds the lowest price for exactly `n` rolls, and `last[a]` records the pack bought last for `a` rolls.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def cheapest(packs, n):
            INF = float("inf")
            cost = [0] + [INF] * n
            last = [None] * (n + 1)
            for a in range(1, n + 1):
                for size, price in packs:
                    if size <= a and cost[a - size] + price < cost[a]:
                        cost[a] = cost[a - size] + price
                        last[a] = size
            return cost, last


        cost, last = cheapest([(3, 6), (4, 7), (7, 11)], 10)
        print(cost[10], last[10])
        print(cost[5])
      `,
      checkpoints: [
        {
          question: "Say in one sentence what `cost[a]` means.",
          answer:
            "The lowest price for exactly `a` rolls, or infinity when no mix of packs makes `a`.",
          check: { kind: "judged" },
        },
        {
          question: "Which amounts from 0 to 10 still cost infinity when the run ends?",
          answer: "1, 2 and 5: no mix of 3, 4 and 7 makes them.",
          check: {
            kind: "value",
            expr: '[a for a in range(11) if cost[a] == float("inf")]',
            expected: "[1, 2, 5]",
          },
        },
        {
          question:
            "When `a` is 8, line 7 reads three entries. What are `cost[8]` and `last[8]` afterwards?",
          answer:
            "`cost[5]` (infinity), `cost[4]` (7) and `cost[1]` (infinity). Only the 4-pack gives a price, so `cost[8]` is 14 and `last[8]` is 4.",
          check: { kind: "value", expr: "(cost[8], last[8])", expected: "(14, 4)" },
        },
        {
          question: "How many times does line 8 run?",
          answer:
            "8: once for each reachable amount, 3, 4, 6, 8, 9 and 10, and twice for 7, where the 3-pack first gives 13 and the 7-pack then gives 11.",
          check: { kind: "runs", line: 8, expected: 8 },
        },
        {
          question: "What is printed?",
          answer: "`17 3`, then `inf`.",
          check: { kind: "stdout", expected: "17 3\ninf\n" },
        },
        {
          question: "Follow `last` back from 10. Which packs make up the 17?",
          answer:
            "`last[10]` is 3, leaving 7; `last[7]` is 7, leaving 0. One 3-pack and one 7-pack: 6 + 11.",
          check: { kind: "judged" },
        },
        {
          question:
            "Buying the 7-pack last also costs 17 for ten rolls. Why does `last[10]` say 3?",
          answer:
            "The test on line 7 is a strict `<`. The 3-pack is tried first and reaches 17; the 7-pack's 17 does not beat it, so the first choice to reach the minimum stays.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "highlight-reel",
      type: "trace",
      title: "The best rising reel",
      subskills: ["state-definition", "subsequence-subarray"],
      prompt: [
        "A gymnast's routines are scored in order. A highlight reel keeps some routines, in their order, so that each kept score is strictly higher than the one before. `best[i]` is the largest total of a reel that ends with routine `i`, and `came[i]` is the routine kept just before it.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def best_rising(scores):
            best = scores[:]
            came = [None] * len(scores)
            for i in range(len(scores)):
                for j in range(i):
                    if scores[j] < scores[i] and best[j] + scores[i] > best[i]:
                        best[i] = best[j] + scores[i]
                        came[i] = j
            return best, came


        best, came = best_rising([3, 12, 4, 6, 5, 9, 2])
        print(best)
        print(max(best))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[3, 15, 7, 13, 12, 22, 2]`, then `22`.",
          check: { kind: "stdout", expected: "[3, 15, 7, 13, 12, 22, 2]\n22\n" },
        },
        {
          question: "When `i` is 4, the score 5, for which values of `j` does line 7 run?",
          answer:
            "0 and 2. The 3 gives 3 + 5 = 8, then the 4 gives 7 + 5 = 12, which beats 8. The 12 and the 6 are not below 5.",
          check: {
            kind: "value",
            expr: "j",
            expected: "[0, 2]",
            at: { line: 7, when: "i == 4", hit: "all" },
          },
        },
        {
          question: "What is `came` when the run ends?",
          answer: "`[None, 0, 0, 2, 2, 3, None]`",
          check: { kind: "value", expr: "came", expected: "[None, 0, 0, 2, 2, 3, None]" },
        },
        {
          question:
            "Which routines make the best reel, and why is the answer `max(best)` and not `best[-1]`?",
          answer:
            "Follow `came` back from index 5: 9, 6, 4, 3, which is 22. The best reel can end at any routine; `best[-1]` is 2, the reel that ends with the last routine.",
          check: { kind: "judged" },
        },
        {
          question:
            "If a reel had to be one unbroken stretch of routines, what would the best total be, and what would change in the code?",
          answer:
            "15, from 3 and 12. A stretch ending at `i` can only extend the stretch ending at `i - 1`, so the inner loop goes and `best[i]` is `scores[i]` plus `best[i - 1]` when `scores[i - 1] < scores[i]`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "zero-for-unreachable",
      type: "predict",
      title: "Amounts with no pack priced at 0",
      subskills: ["unreachable"],
      prompt: [
        "`cheapest(packs, n)` should give the lowest price for exactly `n` rolls. In this version, an amount that no pack fits gets the price 0.",
        "Give the output without running the code.",
      ],
      program: py`
        def cheapest(packs, n):
            cost = [0] * (n + 1)
            for a in range(1, n + 1):
                options = [cost[a - size] + price for size, price in packs if size <= a]
                cost[a] = min(options) if options else 0
            return cost[n]


        print(cheapest([(4, 9), (6, 13)], 7))
        print(cheapest([(4, 9), (6, 13)], 8))
      `,
      expected: { kind: "prints", stdout: "9\n13\n" },
      explanation: [
        "Amounts 1 to 3 have no pack that fits, so they cost 0, as if they were free.",
        "No mix of 4 and 6 makes 7, but 7 reads `cost[3]`, which is 0, so it prints 9.",
        "8 reads `cost[2]` for the 6-pack, 0 + 13 = 13, which beats the real answer of two 4-packs, 18.",
      ],
      followUps: [
        {
          question: "Change line 5 so that the program prints `inf`, then `18`.",
          line: 5,
          replacement: 'cost[a] = min(options) if options else float("inf")',
          expected: { kind: "prints", stdout: "inf\n18\n" },
        },
      ],
    },
    {
      id: "chain-or-run",
      type: "predict",
      title: "Doubling chains and doubling runs",
      subskills: ["subsequence-subarray"],
      prompt: [
        "Each function looks for boxes, in their given order, where every box is at least twice the size of the box before it. `chain_length` may skip boxes; `run_length` may not.",
        "Give the output without running the code.",
      ],
      program: py`
        def chain_length(sizes):
            longest = [1] * len(sizes)
            for i in range(len(sizes)):
                for j in range(i):
                    if sizes[i] >= 2 * sizes[j]:
                        longest[i] = max(longest[i], longest[j] + 1)
            return max(longest)


        def run_length(sizes):
            best = run = 1
            for i in range(1, len(sizes)):
                if sizes[i] >= 2 * sizes[i - 1]:
                    run += 1
                else:
                    run = 1
                best = max(best, run)
            return best


        print(chain_length([1, 3, 2, 7, 4, 16]), run_length([1, 3, 2, 7, 4, 16]))
        print(chain_length([5, 11, 3, 24, 49]), run_length([5, 11, 3, 24, 49]))
      `,
      expected: { kind: "prints", stdout: "4 2\n4 3\n" },
      explanation: [
        "In the first list a chain can skip to 1, 3, 7, 16, so 4. Neighbours double only in pairs, 1 then 3, 2 then 7, and 4 then 16, so the best run is 2.",
        "In the second list the chain 5, 11, 24, 49 skips the 3, so 4. The longest run is 3, 24, 49.",
        "A chain is a subsequence, so its entry at `i` may extend any earlier `j`; a run is a subarray, so it may only extend `i - 1`.",
      ],
      followUps: [
        {
          question:
            "Look at the changed program, where `chain_length` may only extend the box just before. What is printed now?",
          line: 5,
          replacement: "if i == j + 1 and sizes[i] >= 2 * sizes[j]:",
          expected: { kind: "prints", stdout: "2 2\n3 3\n" },
        },
      ],
    },
    {
      id: "cheapest-banner",
      type: "implement",
      title: "The last stencil in cheapest_banner",
      subskills: ["last-choice"],
      prompt: [
        "A sign shop prints a banner by stamping stencils side by side. Each stencil prints a fixed chunk of letters for a fixed price and can be used any number of times. `stencils` is a dict from chunk to price.",
        "`cheapest_banner(banner, stencils)` returns the lowest total price that prints exactly `banner`, or `None` when it cannot be printed. `cost[i]` is the lowest price for the first `i` letters.",
        "Replace `pass` with a loop over the stencil stamped last.",
      ],
      starter: py`
        def cheapest_banner(banner, stencils):
            INF = float("inf")
            cost = [0] + [INF] * len(banner)
            for i in range(1, len(banner) + 1):
                pass
            return cost[-1] if cost[-1] < INF else None
      `,
      tests: [
        {
          call: 'cheapest_banner("sale", {"s": 2, "a": 2, "l": 2, "e": 2, "sa": 3, "le": 5})',
          expected: "7",
        },
        {
          call: 'cheapest_banner("sale", {"sa": 3, "le": 3, "sal": 1, "e": 1})',
          expected: "2",
        },
        { call: 'cheapest_banner("tea", {"t": 1, "ea": 1, "te": 1})', expected: "2" },
        { call: 'cheapest_banner("open", {"op": 2, "pe": 1})', expected: "None" },
        { call: 'cheapest_banner("", {"x": 1})', expected: "0" },
        { call: 'cheapest_banner("aaaa", {"a": 1, "aa": 3, "aaa": 1})', expected: "2" },
        { call: 'cheapest_banner("banana", {"a": 1, "ban": 1, "na": 2})', expected: "4" },
      ],
      reference: py`
        def cheapest_banner(banner, stencils):
            INF = float("inf")
            cost = [0] + [INF] * len(banner)
            for i in range(1, len(banner) + 1):
                for chunk, price in stencils.items():
                    start = i - len(chunk)
                    if start >= 0 and banner[start:i] == chunk:
                        cost[i] = min(cost[i], cost[start] + price)
            return cost[-1] if cost[-1] < INF else None
      `,
      alsoAccepted: [
        py`
          def cheapest_banner(banner, stencils):
              INF = float("inf")
              cost = [0] + [INF] * len(banner)
              for i in range(1, len(banner) + 1):
                  for j in range(i):
                      piece = banner[j:i]
                      if piece in stencils:
                          cost[i] = min(cost[i], cost[j] + stencils[piece])
              return cost[-1] if cost[-1] < INF else None
        `,
      ],
      wrong: [
        {
          why: "Stops at the first stencil that fits, so a cheaper stencil tried later is never compared.",
          code: py`
            def cheapest_banner(banner, stencils):
                INF = float("inf")
                cost = [0] + [INF] * len(banner)
                for i in range(1, len(banner) + 1):
                    for chunk, price in stencils.items():
                        start = i - len(chunk)
                        if start >= 0 and banner[start:i] == chunk:
                            cost[i] = cost[start] + price
                            break
                return cost[-1] if cost[-1] < INF else None
          `,
        },
        {
          why: "Overwrites the entry with every stencil that fits instead of keeping the minimum, so the last one tried wins.",
          code: py`
            def cheapest_banner(banner, stencils):
                INF = float("inf")
                cost = [0] + [INF] * len(banner)
                for i in range(1, len(banner) + 1):
                    for chunk, price in stencils.items():
                        start = i - len(chunk)
                        if start >= 0 and banner[start:i] == chunk:
                            cost[i] = cost[start] + price
                return cost[-1] if cost[-1] < INF else None
          `,
        },
        {
          why: "Reads the entry one letter back instead of the entry the stencil leaves behind.",
          code: py`
            def cheapest_banner(banner, stencils):
                INF = float("inf")
                cost = [0] + [INF] * len(banner)
                for i in range(1, len(banner) + 1):
                    for chunk, price in stencils.items():
                        start = i - len(chunk)
                        if start >= 0 and banner[start:i] == chunk:
                            cost[i] = min(cost[i], cost[i - 1] + price)
                return cost[-1] if cost[-1] < INF else None
          `,
        },
      ],
    },
    {
      id: "courier-days",
      type: "trace",
      title: "Two states for a courier",
      subskills: ["state-per-choice"],
      prompt: [
        "A courier works every day, on a short route or a long route; the two lists give each day's pay. Two long routes may never fall on consecutive days. `free` is the best total so far when today's route was short, and `tired` the best total when it was long.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def best_pay(short, long):
            free, tired = 0, float("-inf")
            for quick, far in zip(short, long):
                free, tired = max(free, tired) + quick, free + far
            return max(free, tired)


        print(best_pay([2, 3, 1, 4], [6, 9, 5, 7]))
      `,
      checkpoints: [
        {
          question: "What is `(free, tired)` after each day?",
          answer: "`(2, 6)`, `(9, 11)`, `(12, 14)`, `(18, 19)`.",
          check: {
            kind: "value",
            expr: "(free, tired)",
            expected: "[(2, 6), (9, 11), (12, 14), (18, 19)]",
            at: { line: 4, moment: "after", hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`19`",
          check: { kind: "stdout", expected: "19\n" },
        },
        {
          question:
            "Why does the new `tired` add `far` to the old `free`, and not to `max(free, tired)`?",
          answer:
            "A long route today is allowed only if yesterday's route was short, and `free` is the best total that ends with a short route.",
          check: { kind: "judged" },
        },
        {
          question: "Which routes earn the 19?",
          answer: "Short, long, short, long: 2 + 9 + 1 + 7.",
          check: { kind: "judged" },
        },
        {
          question:
            "Line 4 assigns both names at once. What would go wrong if it were split into `free = max(free, tired) + quick` followed by `tired = free + far`?",
          answer:
            "The second line would read today's new `free` instead of yesterday's, so a long route could follow a short route on the same day, and the totals would count two routes per day.",
          check: { kind: "judged" },
        },
        {
          question:
            "How many values does the loop keep, and what are the time and the extra space?",
          answer:
            "Two states, each filled from at most two choices per day, so O(n) time and O(1) extra space.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "one-value-courier",
      type: "predict",
      title: "One value against two states",
      subskills: ["state-per-choice"],
      prompt: [
        "A courier chooses a short or a long route each day, and never takes two long routes on consecutive days. Three functions try to give the best total.",
        "Give the output without running the code.",
      ],
      program: py`
        def ignore_rule(short, long):
            total = 0
            for quick, far in zip(short, long):
                total += max(quick, far)
            return total


        def one_flag(short, long):
            total, last_long = 0, False
            for quick, far in zip(short, long):
                if far > quick and not last_long:
                    total, last_long = total + far, True
                else:
                    total, last_long = total + quick, False
            return total


        def two_states(short, long):
            free, tired = 0, float("-inf")
            for quick, far in zip(short, long):
                free, tired = max(free, tired) + quick, free + far
            return max(free, tired)


        short, long = [4, 1, 3], [8, 9, 6]
        print(ignore_rule(short, long), one_flag(short, long), two_states(short, long))
      `,
      expected: { kind: "prints", stdout: "23 15 16\n" },
      explanation: [
        "`ignore_rule` takes the long route every day, 8 + 9 + 6 = 23, a plan the rule forbids.",
        "`one_flag` decides each day with one total and a flag. It takes the long route on day 1 for 8, so it must take the short route on day 2 for 1, then long again for 6: 15.",
        "`two_states` keeps the best total for each way a day can end, so it can find short, long, short: 4 + 9 + 3 = 16.",
      ],
    },
    {
      id: "busker-hours",
      type: "implement",
      title: "Three states in best_takings",
      subskills: ["state-per-choice"],
      prompt: [
        "A busker can play or rest each hour, and earns `takings[i]` for playing hour `i`. Their voice gives out after two hours in a row, so they may never play three hours in a row.",
        "`best_takings(takings)` returns the most they can earn. `after[k]` is the best total so far when the last `k` hours were all played, for `k` = 0, 1 and 2. Replace `pass` with the update for one hour.",
      ],
      starter: py`
        def best_takings(takings):
            after = [0, float("-inf"), float("-inf")]
            for t in takings:
                pass
            return max(after)
      `,
      tests: [
        { call: "best_takings([5, 5, 5, 5])", expected: "15" },
        { call: "best_takings([3, 8, 2, 7, 4])", expected: "22" },
        { call: "best_takings([])", expected: "0" },
        { call: "best_takings([6])", expected: "6" },
        { call: "best_takings([1, 9, 9, 1, 9, 9])", expected: "36" },
        { call: "best_takings([4, 4, 4])", expected: "8" },
      ],
      reference: py`
        def best_takings(takings):
            after = [0, float("-inf"), float("-inf")]
            for t in takings:
                after = [max(after), after[0] + t, after[1] + t]
            return max(after)
      `,
      alsoAccepted: [
        py`
          def best_takings(takings):
              after = [0, float("-inf"), float("-inf")]
              for t in takings:
                  rested = max(after)
                  one = after[0] + t
                  two = after[1] + t
                  after = [rested, one, two]
              return max(after)
        `,
      ],
      wrong: [
        {
          why: "Updates the list in place from the bottom up, so `after[1]` and `after[2]` read values already changed this hour and one hour is counted more than once.",
          code: py`
            def best_takings(takings):
                after = [0, float("-inf"), float("-inf")]
                for t in takings:
                    after[0] = max(after)
                    after[1] = after[0] + t
                    after[2] = after[1] + t
                return max(after)
          `,
        },
        {
          why: "Lets a third hour in a row follow two played hours, so the rule is never enforced.",
          code: py`
            def best_takings(takings):
                after = [0, float("-inf"), float("-inf")]
                for t in takings:
                    after = [max(after), after[0] + t, max(after[1], after[2]) + t]
                return max(after)
          `,
        },
      ],
    },
    {
      id: "count-the-work",
      type: "trace",
      title: "States times choices, counted",
      subskills: ["complexity"],
      prompt: [
        "Two DP tables: the best rising total ending at each index, and the cheapest price for each amount.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def best_rising(scores):
            best = scores[:]
            for i in range(len(scores)):
                for j in range(i):
                    if scores[j] < scores[i]:
                        best[i] = max(best[i], best[j] + scores[i])
            return max(best)


        def cheapest(packs, n):
            cost = [0] + [float("inf")] * n
            for a in range(1, n + 1):
                for size, price in packs:
                    if size <= a:
                        cost[a] = min(cost[a], cost[a - size] + price)
            return cost[n]


        print(best_rising([8, 1, 6, 2, 7, 3, 9, 4]))
        print(cheapest([(2, 3), (3, 4), (5, 6)], 12))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`23`, from 1, 6, 7 and 9, then `15`, from two 5-packs and a 2-pack.",
          check: { kind: "stdout", expected: "23\n15\n" },
        },
        {
          question: "How many times does the comparison on line 5 run?",
          answer: "28: 0 + 1 + 2 + ... + 7, one for each earlier index at each index.",
          check: { kind: "runs", line: 5, expected: 28 },
        },
        {
          question: "How many times does the test on line 14 run?",
          answer: "36: 12 amounts times 3 packs.",
          check: { kind: "runs", line: 14, expected: 36 },
        },
        {
          question: "How many times does line 15 run?",
          answer:
            "29: no pack fits 1, one fits 2, two fit 3 and 4, and all three fit each amount from 5 to 12, so 0 + 1 + 2 + 2 + 8 times 3.",
          check: { kind: "runs", line: 15, expected: 29 },
        },
        {
          question:
            "Write each function's time as states times choices, for n scores and for amount n with k packs.",
          answer:
            "`best_rising`: n states, each trying up to n - 1 earlier indices, so n(n - 1) / 2 comparisons, O(n squared). `cheapest`: n + 1 states, each trying k packs, O(n times k). Both use O(n) space for the table.",
          check: { kind: "judged" },
        },
        {
          question:
            "A third table has one state per prefix of a string of length n, tries every earlier start as the last choice, and compares a slice of the string at each choice. What is its time?",
          answer:
            "n + 1 states times up to n choices, and each slice costs up to n letters, so O(n cubed). Limiting the choices to the longest word length L makes it O(n times L squared).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "greedy-or-table",
      type: "predict",
      title: "Best price per roll first",
      subskills: ["last-choice"],
      prompt: [
        "`greedy` buys as many packs as it can of the pack with the best price per roll, then moves to the next pack. The list is given best price per roll first. `table` tries every last pack for every amount.",
        "Give the output without running the code.",
      ],
      program: py`
        def greedy(packs, n):
            total = 0
            for size, price in packs:
                total += (n // size) * price
                n = n % size
            return total if n == 0 else None


        def table(packs, n):
            cost = [0] + [float("inf")] * n
            for a in range(1, n + 1):
                for size, price in packs:
                    if size <= a:
                        cost[a] = min(cost[a], cost[a - size] + price)
            return cost[n]


        packs = [(6, 10), (4, 7), (1, 3)]
        print(greedy(packs, 8), table(packs, 8))
        print(greedy(packs, 12), table(packs, 12))
        print(greedy([(5, 9), (4, 8)], 8), table([(5, 9), (4, 8)], 8))
      `,
      expected: { kind: "prints", stdout: "16 14\n20 20\nNone 16\n" },
      explanation: [
        "For 8 rolls the greedy rule takes a 6-pack for 10, then two single rolls for 3 each: 16. Two 4-packs cost 14.",
        "For 12 rolls the greedy rule happens to be right: two 6-packs, 20.",
        "With packs of 5 and 4, the greedy rule takes a 5-pack and is left with 3 rolls no pack fits, so it returns `None`. Two 4-packs cost 16.",
        "One counterexample is enough to rule a greedy rule out. The table tries every last pack, so it cannot miss the best one.",
      ],
    },
    {
      id: "name-the-trigger",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["state-definition", "last-choice"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A kiosk gives change in coins of 1, 7 and 10, and customers complain that 14 comes out as a 10 and four 1s. Print a card listing, for every amount from 1 to 99, the fewest coins the kiosk should hand over.",
          answer: "Decision DP on a sequence",
          accept: ["One-dimensional DP", "Knapsack DP"],
          subconcept: "dsa.dynamic-programming.decision-dp-on-a-sequence",
          why: '"Fewest coins", and the complaint is the counterexample: taking the largest coin first gives five coins where two 7s give two. A table over amounts with a minimum over the last coin.',
        },
        {
          text: "Hashtags arrive with no spaces, such as one long run of lower-case letters. Say whether a tag can be segmented into dictionary words, and if so, the fewest words that do it.",
          answer: "Decision DP on a sequence",
          accept: ["One-dimensional DP"],
          subconcept: "dsa.dynamic-programming.decision-dp-on-a-sequence",
          why: '"Can be segmented into dictionary words": a table over prefixes, filled by trying each possible last word. Taking the longest word first can strand the rest of the tag.',
        },
        {
          text: "A coach logs a runner's weekly distance. Show the longest increasing subsequence of weeks, not necessarily consecutive, where each counted week is at least 2 km longer than the last counted one.",
          answer: "Decision DP on a sequence",
          accept: ["One-dimensional DP"],
          subconcept: "dsa.dynamic-programming.decision-dp-on-a-sequence",
          why: '"Longest increasing subsequence", with weeks that may be skipped: the best length ending at each week, extending any earlier week at least 2 km shorter.',
        },
        {
          text: "Each day a kiln fires a glaze batch, fires a clay batch, or stands cold. A glaze firing needs a cooldown day after it; a clay firing does not. Each day lists what each batch would earn. Plan the month for the most earnings.",
          answer: "Decision DP on a sequence",
          subconcept: "dsa.dynamic-programming.decision-dp-on-a-sequence",
          why: '"Cooldown" after one kind of firing only: what may run today depends on what ran yesterday, so keep one best total for each way a day can end, glaze, clay or cold. A fixed look-back of two days cannot tell a glaze day from a clay day.',
        },
        {
          text: "A trader may buy a share once and sell it once, later in the same week. Report the maximum profit from the week's prices.",
          answer: "Single-pass greedy",
          subconcept: "dsa.array-patterns.single-pass-greedy",
          why: '"Maximum profit" with one buy and one sell needs only the lowest price so far and the best gap, one pass, DSA-P3.3. No choice depends on an earlier choice.',
        },
        {
          text: "A volunteer may work any days of a ten-day festival but cannot take two adjacent days. Each day offers a number of hours. Find the most hours.",
          answer: "One-dimensional DP",
          accept: ["Decision DP on a sequence"],
          subconcept: "dsa.dynamic-programming.one-dimensional-dp",
          why: '"Cannot take two adjacent" looks back a fixed two days, so `dp[i]` from `dp[i - 1]` and `dp[i - 2]` is enough, DSA-D10.1.',
        },
        {
          text: "Pick a subset of gift vouchers that sums to exactly the price of a bike, or say that none does.",
          answer: "Knapsack DP",
          subconcept: "dsa.dynamic-programming.knapsack-dp",
          why: '"A subset of gift vouchers that sums to exactly" the price: each voucher is used at most once, so this is 0/1 knapsack over the sums, DSA-M3.4, not a minimum over a last choice that can repeat.',
        },
        {
          text: "Street lamps stand along a long road, and each one lights a known stretch. Switch on the fewest lamps that cover the whole range of the road.",
          answer: "Reach and partition greedy",
          subconcept: "dsa.greedy.reach-and-partition-greedy",
          why: '"Cover the whole range" with the fewest stretches: a table over positions works, but a greedy scan over where the stretches start answers it in one pass, DSA-M4.1. No counterexample exists for that rule.',
        },
        {
          text: "Generate every valid way to split a run-together hashtag into dictionary words.",
          answer: "Backtracking",
          subconcept: "dsa.backtracking.subsets-and-combinations",
          why: '"Generate every valid" split asks for the splits themselves, not a yes or no or a count, so backtracking, DSA-M2.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "table", type: "grid" }],
    programs: [
      {
        id: "cheapest",
        code: py`
          def cheapest(packs, n):
              cost = [0] + [float("inf")] * n
              for a in range(1, n + 1):
                  options = [cost[a - size] + price for size, price in packs if size <= a]
                  cost[a] = min(options, default=float("inf"))
              return cost[n]
        `,
        bind: [
          {
            type: "grid",
            expr: "[cost]",
            pointers: [
              {
                name: "best",
                expr: 'next(((0, a - s) for s, p in packs if s <= a and cost[a - s] + p == cost[a] < float("inf")), None)',
              },
            ],
            marks: '{**{(0, a - s): "read" for s, p in packs if s <= a}, (0, a): "active"}',
          },
        ],
      },
      {
        id: "best-rising",
        code: py`
          def best_rising(scores):
              best = []
              for i, s in enumerate(scores):
                  best.append(s + max([best[j] for j in range(i) if scores[j] < s], default=0))
              return max(best)
        `,
        bind: [
          {
            type: "grid",
            expr: "[scores, best]",
            pointers: [
              {
                name: "best",
                expr: "max([(best[j], (1, j)) for j in range(i) if scores[j] < s], default=(0, None))[1]",
              },
            ],
            marks: '{**{(1, j): "read" for j in range(i) if scores[j] < s}, (1, i): "active"}',
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "Packs (2, 3) and (5, 7), 9 rolls",
        program: "cheapest",
        call: "cheapest([(2, 3), (5, 7)], 9)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Zero rolls cost nothing; every other amount starts at infinity.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: null }],
                marks: [],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
              },
            ],
          },
          {
            line: 5,
            caption: "1 roll: no pack fits, so it stays at infinity.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: null }],
                marks: [{ cell: [0, 1], mark: "active" }],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
              },
            ],
          },
          {
            line: 5,
            caption: "2 rolls: a 2-pack on top of 0 rolls, price 3.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    { float: "inf" },
                    3,
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: [0, 0] }],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [0, 2], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
              },
            ],
          },
          {
            line: 5,
            caption:
              "3 rolls: a 2-pack would leave 1 roll, which is unreachable, so 3 stays at infinity.",
            ask: {
              kind: "choice",
              prompt: "Can exactly 3 rolls be bought?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "cost[3] == float('inf')", expected: "True" },
            },
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    { float: "inf" },
                    3,
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: null }],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [0, 3], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
              },
            ],
          },
          {
            line: 5,
            caption: "4 rolls: a 2-pack on top of 2 rolls, 3 + 3 = 6.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    { float: "inf" },
                    3,
                    { float: "inf" },
                    6,
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: [0, 2] }],
                marks: [
                  { cell: [0, 2], mark: "read" },
                  { cell: [0, 4], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
              },
            ],
          },
          {
            line: 5,
            caption: "5 rolls: the 2-pack leaves 3, unreachable; the 5-pack alone costs 7.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    { float: "inf" },
                    3,
                    { float: "inf" },
                    6,
                    7,
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: [0, 0] }],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [0, 3], mark: "read" },
                  { cell: [0, 5], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
              },
            ],
          },
          {
            line: 5,
            caption:
              "6 rolls: a 2-pack on top of 4 rolls gives 9; a 5-pack would leave 1, unreachable.",
            ask: {
              kind: "value",
              prompt: "What is the price of 6 rolls?",
              answer: "9",
              check: { expr: "cost[6]", expected: "9" },
            },
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    { float: "inf" },
                    3,
                    { float: "inf" },
                    6,
                    7,
                    9,
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: [0, 4] }],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [0, 4], mark: "read" },
                  { cell: [0, 6], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
              },
            ],
          },
          {
            line: 5,
            caption:
              "7 rolls: 7 + 3 and 3 + 7 tie at 10; the 2-pack, tried first, is shown as the winner.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    { float: "inf" },
                    3,
                    { float: "inf" },
                    6,
                    7,
                    9,
                    10,
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: [0, 5] }],
                marks: [
                  { cell: [0, 2], mark: "read" },
                  { cell: [0, 5], mark: "read" },
                  { cell: [0, 7], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
              },
            ],
          },
          {
            line: 5,
            caption:
              "8 rolls: a 2-pack on top of 6 rolls gives 12; the 5-pack would leave 3, unreachable.",
            ask: {
              kind: "value",
              prompt: "Which entry does the 5-pack read for 8 rolls, and what does it hold?",
              answer: "The entry for 3 rolls, which is infinity.",
              check: { expr: "cost[8 - 5]", expected: "float('inf')" },
            },
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [0, { float: "inf" }, 3, { float: "inf" }, 6, 7, 9, 10, 12, { float: "inf" }],
                ],
                pointers: [{ name: "best", cell: [0, 6] }],
                marks: [
                  { cell: [0, 3], mark: "read" },
                  { cell: [0, 6], mark: "read" },
                  { cell: [0, 8], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
              },
            ],
          },
          {
            line: 5,
            caption: "9 rolls: 10 + 3 and 6 + 7 tie at 13.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [[0, { float: "inf" }, 3, { float: "inf" }, 6, 7, 9, 10, 12, 13]],
                pointers: [{ name: "best", cell: [0, 7] }],
                marks: [
                  { cell: [0, 4], mark: "read" },
                  { cell: [0, 7], mark: "read" },
                  { cell: [0, 9], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
              },
            ],
          },
          {
            line: 6,
            caption: "Return the entry for 9 rolls, 13.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [[0, { float: "inf" }, 3, { float: "inf" }, 6, 7, 9, 10, 12, 13]],
                pointers: [{ name: "best", cell: [0, 7] }],
                marks: [
                  { cell: [0, 4], mark: "read" },
                  { cell: [0, 7], mark: "read" },
                  { cell: [0, 9], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
              },
            ],
            returns: 13,
          },
        ],
      },
      {
        id: "B",
        label: "Packs (1, 2), (4, 5) and (6, 8), 8 rolls",
        program: "cheapest",
        call: "cheapest([(1, 2), (4, 5), (6, 8)], 8)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Zero rolls cost nothing; every other amount starts at infinity.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: null }],
                marks: [],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8"],
              },
            ],
          },
          {
            line: 5,
            caption: "1 roll: only the single roll fits, price 2.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    2,
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: [0, 0] }],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [0, 1], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8"],
              },
            ],
          },
          {
            line: 5,
            caption: "2 rolls: a single roll on top of 1 roll, 4.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    2,
                    4,
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: [0, 1] }],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [0, 2], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8"],
              },
            ],
          },
          {
            line: 5,
            caption: "3 rolls: a single roll on top of 2 rolls, 6.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    2,
                    4,
                    6,
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: [0, 2] }],
                marks: [
                  { cell: [0, 2], mark: "read" },
                  { cell: [0, 3], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8"],
              },
            ],
          },
          {
            line: 5,
            caption: "4 rolls: the 4-pack alone, 5, beats a single roll on top of 3 rolls, 8.",
            ask: {
              kind: "choice",
              prompt: "Which pack is bought last for 4 rolls?",
              options: ["The single roll", "The 4-pack", "The 6-pack"],
              answer: "The 4-pack",
              check: { expr: "cost[4] == 5", expected: "True" },
            },
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [
                  [
                    0,
                    2,
                    4,
                    6,
                    5,
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                    { float: "inf" },
                  ],
                ],
                pointers: [{ name: "best", cell: [0, 0] }],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [0, 3], mark: "read" },
                  { cell: [0, 4], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8"],
              },
            ],
          },
          {
            line: 5,
            caption:
              "5 rolls: a single roll on top of 4 rolls and a 4-pack on top of 1 roll tie at 7.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [[0, 2, 4, 6, 5, 7, { float: "inf" }, { float: "inf" }, { float: "inf" }]],
                pointers: [{ name: "best", cell: [0, 4] }],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [0, 4], mark: "read" },
                  { cell: [0, 5], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8"],
              },
            ],
          },
          {
            line: 5,
            caption: "6 rolls: the 6-pack alone, 8, beats both 9s.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [[0, 2, 4, 6, 5, 7, 8, { float: "inf" }, { float: "inf" }]],
                pointers: [{ name: "best", cell: [0, 0] }],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [0, 2], mark: "read" },
                  { cell: [0, 5], mark: "read" },
                  { cell: [0, 6], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8"],
              },
            ],
          },
          {
            line: 5,
            caption:
              "7 rolls: a single roll on top of 6 rolls and a 6-pack on top of 1 roll tie at 10; the 4-pack route costs 11.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [[0, 2, 4, 6, 5, 7, 8, 10, { float: "inf" }]],
                pointers: [{ name: "best", cell: [0, 6] }],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [0, 3], mark: "read" },
                  { cell: [0, 6], mark: "read" },
                  { cell: [0, 7], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8"],
              },
            ],
          },
          {
            line: 5,
            caption:
              "8 rolls: two 4-packs, 10, beat 12 from either other pack. Taking the biggest pack first would pay 12.",
            ask: {
              kind: "value",
              prompt: "What is the price of 8 rolls?",
              answer: "10, from two 4-packs.",
              check: { expr: "cost[8]", expected: "10" },
            },
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [[0, 2, 4, 6, 5, 7, 8, 10, 10]],
                pointers: [{ name: "best", cell: [0, 4] }],
                marks: [
                  { cell: [0, 2], mark: "read" },
                  { cell: [0, 4], mark: "read" },
                  { cell: [0, 7], mark: "read" },
                  { cell: [0, 8], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8"],
              },
            ],
          },
          {
            line: 6,
            caption: "Return the entry for 8 rolls, 10.",
            views: [
              {
                type: "grid",
                name: "cost",
                rows: [[0, 2, 4, 6, 5, 7, 8, 10, 10]],
                pointers: [{ name: "best", cell: [0, 4] }],
                marks: [
                  { cell: [0, 2], mark: "read" },
                  { cell: [0, 4], mark: "read" },
                  { cell: [0, 7], mark: "read" },
                  { cell: [0, 8], mark: "active" },
                ],
                rowLabels: ["cost"],
                colLabels: ["0", "1", "2", "3", "4", "5", "6", "7", "8"],
              },
            ],
            returns: 10,
          },
        ],
      },
      {
        id: "C",
        label: "Scores [2, 7, 3, 5, 4, 6]",
        program: "best-rising",
        call: "best_rising([2, 7, 3, 5, 4, 6])",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption:
              "Start with an empty table: best[i] will be the largest rising total that ends at score i.",
            views: [
              {
                type: "grid",
                name: "scores and best",
                rows: [[2, 7, 3, 5, 4, 6], []],
                pointers: [{ name: "best", cell: null }],
                marks: [],
                rowLabels: ["scores", "best"],
                colLabels: ["0", "1", "2", "3", "4", "5"],
              },
            ],
          },
          {
            line: 4,
            caption: "Score 2 has nothing before it, so its best total is 2.",
            views: [
              {
                type: "grid",
                name: "scores and best",
                rows: [[2, 7, 3, 5, 4, 6], [2]],
                pointers: [{ name: "best", cell: null }],
                marks: [{ cell: [1, 0], mark: "active" }],
                rowLabels: ["scores", "best"],
                colLabels: ["0", "1", "2", "3", "4", "5"],
              },
            ],
          },
          {
            line: 4,
            caption: "Score 7 can follow 2: 2 + 7 = 9.",
            views: [
              {
                type: "grid",
                name: "scores and best",
                rows: [
                  [2, 7, 3, 5, 4, 6],
                  [2, 9],
                ],
                pointers: [{ name: "best", cell: [1, 0] }],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [1, 1], mark: "active" },
                ],
                rowLabels: ["scores", "best"],
                colLabels: ["0", "1", "2", "3", "4", "5"],
              },
            ],
          },
          {
            line: 4,
            caption: "Score 3 can follow only 2, since 7 is not below it: 5.",
            views: [
              {
                type: "grid",
                name: "scores and best",
                rows: [
                  [2, 7, 3, 5, 4, 6],
                  [2, 9, 5],
                ],
                pointers: [{ name: "best", cell: [1, 0] }],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [1, 2], mark: "active" },
                ],
                rowLabels: ["scores", "best"],
                colLabels: ["0", "1", "2", "3", "4", "5"],
              },
            ],
          },
          {
            line: 4,
            caption: "Score 5 can follow 2 or 3; 3's total of 5 is the larger, so 10.",
            ask: {
              kind: "value",
              prompt: "Score 5: which earlier entries may it extend, and what is its best total?",
              answer: "The entries for 2 and 3; 5 + 5 = 10.",
              check: { expr: "best[3]", expected: "10" },
            },
            views: [
              {
                type: "grid",
                name: "scores and best",
                rows: [
                  [2, 7, 3, 5, 4, 6],
                  [2, 9, 5, 10],
                ],
                pointers: [{ name: "best", cell: [1, 2] }],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [1, 2], mark: "read" },
                  { cell: [1, 3], mark: "active" },
                ],
                rowLabels: ["scores", "best"],
                colLabels: ["0", "1", "2", "3", "4", "5"],
              },
            ],
          },
          {
            line: 4,
            caption: "Score 4 can follow 2 or 3, not 7 or 5: 5 + 4 = 9.",
            views: [
              {
                type: "grid",
                name: "scores and best",
                rows: [
                  [2, 7, 3, 5, 4, 6],
                  [2, 9, 5, 10, 9],
                ],
                pointers: [{ name: "best", cell: [1, 2] }],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [1, 2], mark: "read" },
                  { cell: [1, 4], mark: "active" },
                ],
                rowLabels: ["scores", "best"],
                colLabels: ["0", "1", "2", "3", "4", "5"],
              },
            ],
          },
          {
            line: 4,
            caption: "Score 6 can follow 2, 3, 5 or 4; 5's total of 10 wins, so 16.",
            ask: {
              kind: "choice",
              prompt: "Which earlier score does the best total ending at 6 extend?",
              options: ["2", "3", "5", "4"],
              answer: "5",
              check: { expr: "best[5] - 6 == best[3]", expected: "True" },
            },
            views: [
              {
                type: "grid",
                name: "scores and best",
                rows: [
                  [2, 7, 3, 5, 4, 6],
                  [2, 9, 5, 10, 9, 16],
                ],
                pointers: [{ name: "best", cell: [1, 3] }],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [1, 2], mark: "read" },
                  { cell: [1, 3], mark: "read" },
                  { cell: [1, 4], mark: "read" },
                  { cell: [1, 5], mark: "active" },
                ],
                rowLabels: ["scores", "best"],
                colLabels: ["0", "1", "2", "3", "4", "5"],
              },
            ],
          },
          {
            line: 5,
            caption: "The best total can end anywhere, so return the largest entry, 16.",
            views: [
              {
                type: "grid",
                name: "scores and best",
                rows: [
                  [2, 7, 3, 5, 4, 6],
                  [2, 9, 5, 10, 9, 16],
                ],
                pointers: [{ name: "best", cell: [1, 3] }],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [1, 2], mark: "read" },
                  { cell: [1, 3], mark: "read" },
                  { cell: [1, 4], mark: "read" },
                  { cell: [1, 5], mark: "active" },
                ],
                rowLabels: ["scores", "best"],
                colLabels: ["0", "1", "2", "3", "4", "5"],
              },
            ],
            returns: 16,
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 322,
      title: "Coin Change",
      url: "https://leetcode.com/problems/coin-change/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A minimum over every last coin.",
    },
    {
      order: 2,
      number: 300,
      title: "Longest Increasing Subsequence",
      url: "https://leetcode.com/problems/longest-increasing-subsequence/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A best answer ending at each position.",
    },
    {
      order: 3,
      number: 139,
      title: "Word Break",
      url: "https://leetcode.com/problems/word-break/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A yes or no table over prefixes with a dictionary lookup.",
    },
  ],

  defence: [
    '"Say in one sentence what one entry of your table means."',
    '"Which entries start at infinity or False, and what would happen if they started at 0?"',
    '"Count the states and the choices for each. What are the time and the space, and can the space shrink?"',
    '"Give me an input where a greedy rule gets this wrong, or tell me why none exists."',
  ],
} satisfies SubconceptInput;
