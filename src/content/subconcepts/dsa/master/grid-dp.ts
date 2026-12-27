// DSA-M3.2 Two-Dimensional DP: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.dynamic-programming.grid-dp",
  code: "DSA-M3.2",
  track: "dsa",
  tier: "master",
  subtier: 2,
  pattern: "Dynamic Programming",
  name: "Two-Dimensional DP",
  summary:
    "Fill a table with one cell per grid square, or per pair of prefixes of two sequences, where each cell reads a few neighbours that are already filled: route counts and costs when moves only go right or down, and match or mismatch cases for diffs and similarity.",
  buildsOn: ["dsa.dynamic-programming.one-dimensional-dp", "dsa.grids.grid-flood-fill"],
  followedBy: ["dsa.dynamic-programming.knapsack-dp"],

  triggers: [
    "number of paths from the top-left",
    "only move right or down",
    "longest common subsequence",
    "minimum edits to turn one string into another",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Two-dimensional DP fills a table whose cell has a one-sentence meaning. Over a grid, `dp[r][c]` is the answer for routes that end at square (r, c). Over two sequences, `dp[i][j]` covers the first i items of one and the first j of the other, so row 0 and column 0 stand for an empty prefix.",
      },
      {
        kind: "text",
        text: "When a piece may only step right or down, a square is entered from above or from the left, so those are the cells it reads. The first row and the first column have no neighbour on one side: they are the base cases, filled first.",
      },
      {
        kind: "text",
        text: 'For two sequences, compare the last item of each prefix. If they match, the cell builds on the one up and to the left. If not, it chooses between dropping the last item of one sequence or of the other: the cell above or the cell to the left. In `"kin"` against `"skin"`, the final letters match.',
      },
      {
        kind: "text",
        text: "Filling row by row, left to right, finds every neighbour ready. A row reads only itself and the row above, so one row of storage is enough, as long as a value still needed is saved before it is overwritten.",
      },
      {
        kind: "text",
        text: "If moves may go in every direction, squares depend on each other in a cycle, and no fill order works.",
      },
    ],
    links: [
      {
        title: "Unique Paths",
        url: "https://www.hellointerview.com/learn/code/dynamic-programming/unique-paths",
      },
      {
        title: "Maximal Square",
        url: "https://www.hellointerview.com/learn/code/dynamic-programming/maximal-square",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "table-meaning",
        title: "What a cell means",
        statement:
          "Define `dp[r][c]` over a grid, or `dp[i][j]` over a prefix of each of two sequences.",
        opening:
          '"A courier crosses a city of 5 by 8 blocks, moving only east or south, and wants the route past the fewest traffic lights. What does `dp[r][c]` mean, how big is the table, and which cell holds the answer?"',
        level4:
          '"`dp[r][c]` is the fewest lights on any route from the top-left block to block (r, c), counting the lights on both ends. The table is 5 by 8, one cell per block, and the answer is `dp[4][7]`, the bottom-right. A cell holds a number, not a route, because every route into (r, c) has the same choices afterwards. With two strings instead I would add a row and a column for the empty prefix, so the table is one bigger each way and the answer is the last cell. Filling it is O(rows times columns), 40 cells here. If I also need the route itself, I keep the table and walk back from the answer."',
        belowLevel4:
          "The player describes what the loop does instead of what one cell means, or cannot say which cell is the answer.",
      },
      {
        id: "neighbours",
        title: "Neighbours a cell reads",
        statement: "Name the neighbouring cells that a cell depends on.",
        opening:
          '"A table counts the ways to reach each square of a board when a piece may move one step right, one step down, or one step diagonally down and right. Which cells does `dp[r][c]` read?"',
        level4:
          '"The squares a piece can arrive from: the one above, `dp[r - 1][c]`, the one to the left, `dp[r][c - 1]`, and the one up and to the left, `dp[r - 1][c - 1]`. A count adds them; a cost would take their minimum. Each read cell lies above or to the left, so filling row by row from the left has them ready. On the first row only the left cell exists, on the first column only the cell above. The table is O(rows times columns) with three reads per cell."',
        belowLevel4:
          "The player lists cells the piece moves to rather than cells it arrives from, or forgets the diagonal.",
      },
      {
        id: "base-cases",
        title: "First row and column",
        statement: "Set the first row and the first column as base cases.",
        opening:
          '"You fill the table for turning "pear" into "spare" with single-letter insertions, deletions and replacements. What do the first row and the first column hold, and why?"',
        level4:
          '"Row 0 is the empty prefix of pear against the first j letters of spare: it takes j insertions, so 0, 1, 2, 3, 4, 5. Column 0 is the first i letters of pear against nothing: i deletions, so 0, 1, 2, 3, 4. They are not 0, because an empty string and a non-empty one are not equal. On a grid of route counts the first row is 1 until the first blocked square and 0 after it, since a route there can only come from the left. Getting these wrong shifts every cell built on them."',
        belowLevel4:
          "The player fills the first row and column with 0 or 1 everywhere without asking what an empty prefix or a blocked square means.",
      },
      {
        id: "match-mismatch",
        title: "Match and mismatch",
        statement:
          "Write the two cases for two sequences: the last characters match, or they do not.",
        opening:
          '"You want the longest common substring of two strings, letters next to each other in both. Write the two cases for `dp[i][j]`, and say how they differ from the subsequence version."',
        level4:
          '"Here `dp[i][j]` is the length of the longest common piece that ends at a[i - 1] and at b[j - 1]. If the two letters match, it is `dp[i - 1][j - 1] + 1`. If they do not, it is 0, because a substring cannot skip a letter. The answer is the largest cell anywhere, not the last one. For the subsequence version the match case is the same, but a mismatch takes the larger of the cell above and the cell to the left, since either last letter may be skipped, and the answer is the last cell. Both are O(m times n)."',
        belowLevel4:
          "The player writes the same mismatch case for both, or reads the diagonal on a mismatch.",
      },
      {
        id: "fill-order",
        title: "Fill order and one row",
        statement:
          "Fill the table in an order that guarantees the dependencies are ready, and reduce it to one row.",
        opening:
          '"A 6 by 9 table where each cell reads the cell above, the cell to the left and the cell above-left. In what order can you fill it, and how do you keep only one row?"',
        level4:
          '"Any order where all three are done first: row by row from the left, or column by column from the top. I keep one row of 9. When I reach column c, `row[c]` still holds the value from the row above, `row[c - 1]` already holds this row\'s left cell, and the above-left value has been overwritten, so I save it in a variable before writing `row[c]`. That is O(rows times columns) time, 54 cells, and O(columns) space, 9 cells, or the shorter side if I choose. If a cell read the cell to its right, left-to-right would read an empty cell, so the order follows from the dependencies."',
        belowLevel4:
          "The player shrinks to one row but reads the overwritten diagonal, or fills in an order that reads unfilled cells.",
      },
      {
        id: "dp-or-search",
        title: "Grid DP or grid search",
        statement:
          "Tell grid DP, where moves are restricted, from grid search, where they are not.",
        opening:
          '"A rover on a 7 by 7 map may move north, south, east or west, and you want the fewest moves to the far corner. A colleague writes a table where each cell reads its top and left neighbours. What do you say?"',
        level4:
          '"That table only sees routes that move south and east. With all four directions a route may need to go back north or west around an obstacle, and two squares can each be reached from the other, so there is no order that fills a cell after everything it depends on. The fewest moves with equal-cost steps is breadth-first search from the start, O(V + E) over the 49 squares and their moves. A table is right only when moves are restricted so that the dependencies point one way, like right and down."',
        belowLevel4:
          "The player uses a table for a grid with free movement, or a search for a count of right-and-down routes.",
      },
    ],
  },

  drills: [
    {
      id: "snowplough-routes",
      type: "trace",
      title: "Routes for a snowplough",
      subskills: ["table-meaning", "neighbours"],
      prompt: [
        "A snowplough crosses a grid of streets from the top-left junction to the bottom-right one, moving only east or south. `#` marks a closed junction. `ways[r][c]` counts the routes that reach junction (r, c).",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def open_routes(plan):
            rows, cols = len(plan), len(plan[0])
            ways = [[0] * cols for _ in range(rows)]
            for r in range(rows):
                for c in range(cols):
                    if plan[r][c] == "#":
                        ways[r][c] = 0
                    elif r == 0 and c == 0:
                        ways[r][c] = 1
                    else:
                        up = ways[r - 1][c] if r > 0 else 0
                        left = ways[r][c - 1] if c > 0 else 0
                        ways[r][c] = up + left
            return ways


        ways = open_routes(["....", ".#..", "...#", "#..."])
        for row in ways:
            print(row)
      `,
      checkpoints: [
        {
          question: "Say in one sentence what `ways[r][c]` means.",
          answer:
            "The number of east-or-south routes from the top-left junction to junction (r, c), or 0 if it is closed.",
          check: { kind: "judged" },
        },
        {
          question: "What is the first row of `ways`?",
          answer:
            "`[1, 1, 1, 1]`: a junction in the top row can only be reached by moving east along it.",
          check: { kind: "value", expr: "ways[0]", expected: "[1, 1, 1, 1]" },
        },
        {
          question: "When line 13 runs for (2, 2), what are `up` and `left`?",
          answer:
            "`up` is 1, from (1, 2), and `left` is 1, from (2, 1). (2, 1) has 1 and not 2 because the junction above it is closed.",
          check: {
            kind: "value",
            expr: "(up, left)",
            expected: "(1, 1)",
            at: { line: 13, when: "r == 2 and c == 2" },
          },
        },
        {
          question: "How many times does line 13 run?",
          answer: "12: every junction except the three closed ones and the start.",
          check: { kind: "runs", line: 13, expected: 12 },
        },
        {
          question: "What is printed?",
          answer:
            "`[1, 1, 1, 1]`, `[1, 0, 1, 2]`, `[1, 1, 2, 0]`, `[0, 1, 3, 3]`, one row per line.",
          check: {
            kind: "stdout",
            expected: "[1, 1, 1, 1]\n[1, 0, 1, 2]\n[1, 1, 2, 0]\n[0, 1, 3, 3]\n",
          },
        },
        {
          question:
            "All 3 routes reach the bottom-right junction from the west. Why none from the north?",
          answer:
            "The junction above it, (2, 3), is closed, so `up` is 0 there; every route must come along the bottom row.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "rate-and-tear",
      type: "trace",
      title: "Deletions between two words",
      subskills: ["base-cases", "match-mismatch"],
      prompt: [
        "`deletions(a, b)` finds the fewest letters to delete from the two words, from either or both, so that what is left is the same. `dp[i][j]` is that number for the first `i` letters of `a` and the first `j` letters of `b`.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def deletions(a, b):
            dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
            for i in range(len(a) + 1):
                dp[i][0] = i
            for j in range(len(b) + 1):
                dp[0][j] = j
            for i in range(1, len(a) + 1):
                for j in range(1, len(b) + 1):
                    if a[i - 1] == b[j - 1]:
                        dp[i][j] = dp[i - 1][j - 1]
                    else:
                        dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1])
            return dp


        dp = deletions("rate", "tear")
        print(dp[-1][-1])
        print(dp[2])
      `,
      checkpoints: [
        {
          question: "What does column 0 hold once lines 3 and 4 have run?",
          answer:
            "`[0, 1, 2, 3, 4]`: the first `i` letters of rate against an empty word need all `i` deleted.",
          check: {
            kind: "value",
            expr: "[row[0] for row in dp]",
            expected: "[0, 1, 2, 3, 4]",
          },
        },
        {
          question: "How many times does line 10, the match case, run?",
          answer: "4: once for each letter of rate, since each one appears once in tear.",
          check: { kind: "runs", line: 10, expected: 4 },
        },
        {
          question: "What is `dp[3][1]`, for rat against t?",
          answer: "2: the t's match, so it copies `dp[2][0]`, which is 2 for deleting r and a.",
          check: { kind: "value", expr: "dp[3][1]", expected: "2" },
        },
        {
          question: "What is printed?",
          answer: "`4`, then `[2, 3, 4, 3, 4]`.",
          check: { kind: "stdout", expected: "4\n[2, 3, 4, 3, 4]\n" },
        },
        {
          question:
            "Which letters are deleted, and how is 4 related to the longest common subsequence?",
          answer:
            'The longest common subsequence is "te", length 2. Delete r and a from rate and a and r from tear: 4 + 4 - 2 times 2 = 4.',
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "first-row-blocked",
      type: "predict",
      title: "A first row of ones",
      subskills: ["base-cases"],
      prompt: [
        "`routes(plan)` counts east-or-south routes from the top-left square to the bottom-right one, where `#` is blocked. It starts the first row at 1 everywhere.",
        "Give the output without running the code.",
      ],
      program: py`
        def routes(plan):
            rows, cols = len(plan), len(plan[0])
            ways = [[1] * cols] + [[0] * cols for _ in range(rows - 1)]
            for r in range(1, rows):
                ways[r][0] = ways[r - 1][0] if plan[r][0] == "." else 0
                for c in range(1, cols):
                    if plan[r][c] == ".":
                        ways[r][c] = ways[r - 1][c] + ways[r][c - 1]
            return ways[-1][-1]


        print(routes(["..#.", "....", "...."]))
        print(routes(["....", "#...", "...."]))
      `,
      expected: { kind: "prints", stdout: "10\n6\n" },
      explanation: [
        "In the first plan the top row should be 1, 1, 0, 0: nothing gets past the block. Starting it at 1 everywhere lets the blocked square and the one after it feed the rows below, so the count is 10 instead of 7.",
        "The second plan's block is in the first column, which line 5 handles, so its 6 is right.",
      ],
      followUps: [
        {
          question:
            "Look at the changed program, where the first row stops at the first block. What is printed now?",
          line: 3,
          replacement:
            'ways = [[0 if "#" in plan[0][: c + 1] else 1 for c in range(cols)]] + [[0] * cols for _ in range(rows - 1)]',
          expected: { kind: "prints", stdout: "7\n6\n" },
        },
      ],
    },
    {
      id: "largest-square",
      type: "predict",
      title: "Three neighbours for a square",
      subskills: ["neighbours"],
      prompt: [
        "`largest_square(field)` finds the biggest square of free plots in a field, where `#` is a rock. `side[r][c]` is the side of the biggest free square whose bottom-right corner is (r, c).",
        "Give the output without running the code.",
      ],
      program: py`
        def largest_square(field):
            rows, cols = len(field), len(field[0])
            side = [[0] * cols for _ in range(rows)]
            for r in range(rows):
                for c in range(cols):
                    if field[r][c] == "#":
                        continue
                    if r == 0 or c == 0:
                        side[r][c] = 1
                    else:
                        side[r][c] = 1 + min(side[r - 1][c], side[r][c - 1], side[r - 1][c - 1])
            return side


        side = largest_square(["....#", ".....", "#....", "....."])
        print(side[2][3], side[1][4], side[3][4])
        print(max(max(row) for row in side))
      `,
      expected: { kind: "prints", stdout: "3 1 3\n3\n" },
      explanation: [
        "(2, 3) reads 2 above, 2 to the left and 2 above-left, so a 3 by 3 square ends there.",
        "(1, 4) reads the rock above it, 0, so however good its other neighbours are, its square has side 1.",
        "(3, 4) reads 2 above, 3 to the left and 3 above-left; the smallest of the three limits it to 3.",
      ],
    },
    {
      id: "lost-diagonal",
      type: "predict",
      title: "One row and an overwritten diagonal",
      subskills: ["fill-order"],
      prompt: [
        "`deletions_row(a, b)` tries to find the fewest character deletions needed to make `a` and `b` equal using one row: `row[j]` holds the cell above until it is overwritten with the current one.",
        "Give the output without running the code.",
      ],
      program: py`
        def deletions_row(a, b):
            row = list(range(len(b) + 1))
            for i in range(1, len(a) + 1):
                row[0] = i
                for j in range(1, len(b) + 1):
                    if a[i - 1] == b[j - 1]:
                        row[j] = row[j - 1]
                    else:
                        row[j] = 1 + min(row[j], row[j - 1])
            return row[-1]


        print(deletions_row("ab", "ab"))
        print(deletions_row("loop", "pool"))
      `,
      expected: { kind: "prints", stdout: "2\n6\n" },
      explanation: [
        "On a match the cell should copy the old above-left value, but `row[j - 1]` already holds the current row's left cell. For ab against ab, the first a copies `row[0]`, which is now 1 and not 0, so equal words come out as 2 instead of 0.",
        "The full table gives 4 for loop against pool. Keeping the old `row[j]` in a variable before overwriting it, and using that on a match, fixes both.",
      ],
    },
    {
      id: "right-to-left",
      type: "predict",
      title: "Columns filled from the right",
      subskills: ["fill-order"],
      prompt: [
        "`cheapest_route(costs)` finds the cheapest east-or-south route from the top-left square to each square, paying each square's cost. This version fills each row from the right.",
        "Give the output without running the code.",
      ],
      program: py`
        def cheapest_route(costs):
            rows, cols = len(costs), len(costs[0])
            best = [[0] * cols for _ in range(rows)]
            for r in range(rows):
                for c in range(cols - 1, -1, -1):
                    if r == 0 and c == 0:
                        best[r][c] = costs[r][c]
                    elif r == 0:
                        best[r][c] = best[r][c - 1] + costs[r][c]
                    elif c == 0:
                        best[r][c] = best[r - 1][c] + costs[r][c]
                    else:
                        best[r][c] = min(best[r - 1][c], best[r][c - 1]) + costs[r][c]
            return best


        best = cheapest_route([[2, 7, 1], [4, 3, 8], [6, 1, 2]])
        print(best[0])
        print(best[2][2])
      `,
      expected: { kind: "prints", stdout: "[2, 7, 1]\n2\n" },
      explanation: [
        "Every cell reads its left neighbour before that neighbour is filled, so the left side contributes 0.",
        "The first row comes out as the bare costs, and every other cell takes the minimum with a 0 from the left, so the corner is just its own cost, 2.",
        "Filled from the left, the first row is `[2, 9, 10]` and the cheapest route costs 12.",
      ],
      followUps: [
        {
          question:
            "Look at the changed program, where line 5 fills each row so every neighbour is ready. What is printed now?",
          line: 5,
          replacement: "for c in range(cols):",
          expected: { kind: "prints", stdout: "[2, 9, 10]\n12\n" },
        },
      ],
    },
    {
      id: "shortest-merge",
      type: "implement",
      title: "The cell of shortest_merge",
      subskills: ["match-mismatch"],
      prompt: [
        "`shortest_merge(a, b)` returns the length of the shortest string that contains both `a` and `b` as subsequences: each one can be read off it in order, skipping letters.",
        "`dp[i][j]` is that length for the first `i` letters of `a` and the first `j` letters of `b`. The base cases are filled in. Replace `pass` with the match and mismatch cases for one cell.",
      ],
      starter: py`
        def shortest_merge(a, b):
            dp = [[i + j if i == 0 or j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]
            for i in range(1, len(a) + 1):
                for j in range(1, len(b) + 1):
                    pass
            return dp[-1][-1]
      `,
      tests: [
        { call: 'shortest_merge("abc", "bcd")', expected: "4" },
        { call: 'shortest_merge("tea", "eat")', expected: "4" },
        { call: 'shortest_merge("", "xyz")', expected: "3" },
        { call: 'shortest_merge("same", "same")', expected: "4" },
        { call: 'shortest_merge("ab", "ba")', expected: "3" },
        { call: 'shortest_merge("kayak", "yak")', expected: "5" },
      ],
      reference: py`
        def shortest_merge(a, b):
            dp = [[i + j if i == 0 or j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]
            for i in range(1, len(a) + 1):
                for j in range(1, len(b) + 1):
                    if a[i - 1] == b[j - 1]:
                        dp[i][j] = dp[i - 1][j - 1] + 1
                    else:
                        dp[i][j] = min(dp[i - 1][j], dp[i][j - 1]) + 1
            return dp[-1][-1]
      `,
      wrong: [
        {
          why: "Takes the larger neighbour on a mismatch, so it builds a longer string than needed.",
          code: py`
            def shortest_merge(a, b):
                dp = [[i + j if i == 0 or j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]
                for i in range(1, len(a) + 1):
                    for j in range(1, len(b) + 1):
                        if a[i - 1] == b[j - 1]:
                            dp[i][j] = dp[i - 1][j - 1] + 1
                        else:
                            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]) + 1
                return dp[-1][-1]
          `,
        },
        {
          why: "Reads the diagonal on a mismatch and adds both letters, so it never lets one letter wait for a later match.",
          code: py`
            def shortest_merge(a, b):
                dp = [[i + j if i == 0 or j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]
                for i in range(1, len(a) + 1):
                    for j in range(1, len(b) + 1):
                        if a[i - 1] == b[j - 1]:
                            dp[i][j] = dp[i - 1][j - 1] + 1
                        else:
                            dp[i][j] = dp[i - 1][j - 1] + 2
                return dp[-1][-1]
          `,
        },
        {
          why: "Counts a matched letter twice, so a shared letter is not shared.",
          code: py`
            def shortest_merge(a, b):
                dp = [[i + j if i == 0 or j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]
                for i in range(1, len(a) + 1):
                    for j in range(1, len(b) + 1):
                        if a[i - 1] == b[j - 1]:
                            dp[i][j] = dp[i - 1][j - 1] + 2
                        else:
                            dp[i][j] = min(dp[i - 1][j], dp[i][j - 1]) + 1
                return dp[-1][-1]
          `,
        },
      ],
    },
    {
      id: "cheapest-route-row",
      type: "implement",
      title: "cheapest_route in one row",
      subskills: ["base-cases", "fill-order"],
      prompt: [
        "`cheapest_route(costs)` returns the lowest total cost of a route from the top-left square to the bottom-right one, moving only east or south and paying the cost of every square visited, both ends included. Costs are positive.",
        "Use one list as long as a row, not a full table. The tests check the answers only; keeping one row is for you.",
      ],
      starter: py`
        def cheapest_route(costs):
            pass
      `,
      tests: [
        { call: "cheapest_route([[4, 2, 6], [1, 9, 3], [5, 1, 2]])", expected: "13" },
        { call: "cheapest_route([[7]])", expected: "7" },
        { call: "cheapest_route([[2, 8, 1, 1]])", expected: "12" },
        { call: "cheapest_route([[5], [1], [2]])", expected: "8" },
        { call: "cheapest_route([[3, 1], [2, 8], [4, 1]])", expected: "10" },
      ],
      reference: py`
        def cheapest_route(costs):
            cols = len(costs[0])
            best = [float("inf")] * cols
            best[0] = 0
            for r in range(len(costs)):
                for c in range(cols):
                    if c > 0:
                        best[c] = min(best[c], best[c - 1])
                    best[c] += costs[r][c]
            return best[-1]
      `,
      alsoAccepted: [
        py`
          def cheapest_route(costs):
              cols = len(costs[0])
              best = [0] * cols
              for r in range(len(costs)):
                  for c in range(cols):
                      if r == 0 and c == 0:
                          best[c] = costs[0][0]
                      elif r == 0:
                          best[c] = best[c - 1] + costs[r][c]
                      elif c == 0:
                          best[c] = best[c] + costs[r][c]
                      else:
                          best[c] = min(best[c], best[c - 1]) + costs[r][c]
              return best[-1]
        `,
      ],
      wrong: [
        {
          why: "Starts the row at 0, so in the first row every square takes the 0 from above and the costs along the top edge are never added up.",
          code: py`
            def cheapest_route(costs):
                cols = len(costs[0])
                best = [0] * cols
                for r in range(len(costs)):
                    for c in range(cols):
                        if c > 0:
                            best[c] = min(best[c], best[c - 1])
                        best[c] += costs[r][c]
                return best[-1]
          `,
        },
        {
          why: "Fills each row from the right, so a square reads its left neighbour from the row above instead of the current row.",
          code: py`
            def cheapest_route(costs):
                cols = len(costs[0])
                best = [float("inf")] * cols
                best[0] = 0
                for r in range(len(costs)):
                    for c in range(cols - 1, -1, -1):
                        if c > 0:
                            best[c] = min(best[c], best[c - 1])
                        best[c] += costs[r][c]
                return best[-1]
          `,
        },
      ],
    },
    {
      id: "apples-one-row",
      type: "trace",
      title: "Old and new values in one row",
      subskills: ["fill-order"],
      prompt: [
        "A picker crosses an orchard from the top-left tree to the bottom-right one, moving only east or south, and collects the apples on every tree passed. `most_apples` keeps one row: `best[c]` is the most apples on a route that ends at column `c` of the current row.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def most_apples(field):
            cols = len(field[0])
            best = [0] * cols
            for r in range(len(field)):
                for c in range(cols):
                    left = best[c - 1] if c > 0 else 0
                    best[c] = max(best[c], left) + field[r][c]
            return best


        print(most_apples([[3, 0, 2], [1, 4, 0], [0, 2, 5]]))
      `,
      checkpoints: [
        {
          question: "What is `best` at the end of each row?",
          answer: "`[3, 3, 5]`, `[4, 8, 8]`, `[4, 10, 15]`.",
          check: {
            kind: "value",
            expr: "best[:]",
            expected: "[[3, 3, 5], [4, 8, 8], [4, 10, 15]]",
            at: { line: 7, moment: "after", when: "c == cols - 1", hit: "all" },
          },
        },
        {
          question: "Just before line 7 runs for r = 1 and c = 1, what are `best[c]` and `left`?",
          answer:
            "`best[c]` is 3, still the cell above, (0, 1). `left` is 4, already the current row's cell to the left, (1, 0).",
          check: {
            kind: "value",
            expr: "(best[c], left)",
            expected: "(3, 4)",
            accept: ["(3, 4, (0, 1), (1, 0))"],
            at: { line: 7, when: "r == 1 and c == 1" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[4, 10, 15]`",
          check: { kind: "stdout", expected: "[4, 10, 15]\n" },
        },
        {
          question: "How many times does line 7 run?",
          answer:
            "9, once per tree. Time is O(rows times columns); the extra space is one row, O(columns), against O(rows times columns) for the full table.",
          check: { kind: "runs", line: 7, expected: 9 },
        },
        {
          question:
            "The row starts at 0 and `left` is 0 in the first column. Why is that a safe base case here, and when would it not be?",
          answer:
            "Apple counts are never negative, so a 0 never beats a real route under `max`. For a cheapest route under `min`, a 0 would win, so the base cases must be real sums or infinity.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "table-or-search",
      type: "predict",
      title: "A table against a search",
      subskills: ["dp-or-search"],
      prompt: [
        "Both functions want the fewest one-square steps from the top-left square to the bottom-right one, where `#` is a wall. `table_steps` reads only the squares above and to the left; `search_steps` runs breadth-first search in all four directions.",
        "Give the output without running the code.",
      ],
      program: py`
        from collections import deque


        def table_steps(plan):
            rows, cols = len(plan), len(plan[0])
            INF = float("inf")
            steps = [[INF] * cols for _ in range(rows)]
            steps[0][0] = 0
            for r in range(rows):
                for c in range(cols):
                    if plan[r][c] == "#" or (r, c) == (0, 0):
                        continue
                    up = steps[r - 1][c] if r > 0 else INF
                    left = steps[r][c - 1] if c > 0 else INF
                    steps[r][c] = min(up, left) + 1
            return steps[-1][-1]


        def search_steps(plan):
            rows, cols = len(plan), len(plan[0])
            dist = {(0, 0): 0}
            queue = deque([(0, 0)])
            while queue:
                r, c = queue.popleft()
                for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if 0 <= nr < rows and 0 <= nc < cols and plan[nr][nc] == "." and (nr, nc) not in dist:
                        dist[(nr, nc)] = dist[(r, c)] + 1
                        queue.append((nr, nc))
            return dist.get((rows - 1, cols - 1))


        plan = ["...", "##.", "...", ".##", "..."]
        print(table_steps(plan), search_steps(plan))
        plan = ["..#", "#..", "#.."]
        print(table_steps(plan), search_steps(plan))
      `,
      expected: { kind: "prints", stdout: "inf 10\n4 4\n" },
      explanation: [
        "The first plan is a winding corridor: east, south, then back west, then south and east again. The table only looks east and south, so it never finds the turn back west, and the corner stays at infinity. Breadth-first search follows the corridor in 10 steps.",
        "In the second plan an east-and-south route exists, so both agree on 4. A table answers grid questions only when moves are restricted like this; with free movement, use a search.",
      ],
    },
    {
      id: "name-the-trigger",
      type: "trigger",
      title: "Ten unlabelled statements",
      subskills: ["dp-or-search", "table-meaning"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A parade crosses a city grid from the top-left square to the bottom-right square, heading only east or south, and three junctions are shut for repairs. Give the number of paths from the top-left that the organisers can choose from.",
          answer: "Two-dimensional DP",
          subconcept: "dsa.dynamic-programming.grid-dp",
          why: '"Number of paths from the top-left" with moves only east or south: each square adds the counts above and to its left, and a shut junction holds 0.',
        },
        {
          text: "A board game token starts in the top-left corner and may only move right or down. Each square holds a coin value. Find the most coins it can pick up on its way to the bottom-right corner.",
          answer: "Two-dimensional DP",
          subconcept: "dsa.dynamic-programming.grid-dp",
          why: '"Only move right or down": a cell takes the larger of the cell above and the cell to the left, plus its coins.',
        },
        {
          text: "A diff tool must show as unchanged the largest set of lines that appear in both versions of a file in the same order, and mark every other line as added or removed.",
          answer: "Two-dimensional DP",
          subconcept: "dsa.dynamic-programming.grid-dp",
          why: "The unchanged lines are the longest common subsequence of the two files' lines; a table over prefixes of each, then a walk back to list the lines.",
        },
        {
          text: "A spelling checker ranks its suggestions by the minimum edits to turn one string into another, where inserting or deleting a letter costs 1 and replacing one letter with another costs 2.",
          answer: "Two-dimensional DP",
          subconcept: "dsa.dynamic-programming.grid-dp",
          why: '"Minimum edits to turn one string into another": three neighbouring cells for the three operations, each with its own cost, and the diagonal for free on a match.',
        },
        {
          text: "In a cinema seating plan, one person hears a rumour, and each minute everyone next to someone who knows it, in any direction, hears it too. Give the minimum number of minutes until the whole room knows.",
          answer: "Grid traversal",
          accept: ["Graph traversal"],
          subconcept: "dsa.grids.grid-flood-fill",
          why: '"Minimum number of minutes" and "each minute everyone next to someone who knows it": breadth-first search counting levels, DSA-D7.1. No fill order works when moves are free.',
        },
        {
          text: "A puzzle box has three dials, each showing 0 to 5, and one move turns a single dial up or down by one. Some settings jam the box. Give the minimum number of moves from 000 to 345.",
          answer: "Graph traversal",
          subconcept: "dsa.graphs.adjacency-list-traversal",
          why: '"Minimum number of moves" between settings: each setting is a state and each turn of a dial an edge, so breadth-first search, DSA-M1.1. A dial turns both ways, so no fill order would have every neighbour ready.',
        },
        {
          text: "A floor plan marks each tile as carpet or bare boards. The fitters quote per connected region of carpet, where tiles touching side by side share a region. How many quotes are needed?",
          answer: "Grid traversal",
          accept: ["Graph traversal"],
          subconcept: "dsa.grids.grid-flood-fill",
          why: '"Connected region" counting: a fill from every unvisited carpet tile, DSA-D7.1. No route is counted, so no table.',
        },
        {
          text: "A treasure map is a grid of squares with a letter on each. Can a player spell the word ANCHOR by moving through the grid, stepping between squares that share a side and never reusing a square?",
          answer: "Backtracking",
          subconcept: "dsa.backtracking.subsets-and-combinations",
          why: '"Spell the word ANCHOR by moving through the grid", with each square used once per path: mark and unmark, DSA-M2.1. Moves go in every direction, so a table cannot hold it.',
        },
        {
          text: "A frog climbs a ladder one or two rungs at a time, and rung 4 is broken. Give the number of ways to reach the top rung.",
          answer: "One-dimensional DP",
          subconcept: "dsa.dynamic-programming.one-dimensional-dp",
          why: '"Number of ways to reach" over one index, DSA-D10.1: one row is all the state there is.',
        },
        {
          text: "A number-plate scanner reads one long string of characters. Find the longest substring with no character repeated.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"Longest substring with" a condition, in one string, is a window, DSA-D1.2. A common subsequence needs two sequences.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "table", type: "grid" }],
    programs: [
      {
        id: "open-routes",
        code: py`
          def open_routes(plan):
              rows, cols = len(plan), len(plan[0])
              ways = [[0] * cols for _ in range(rows)]
              for r in range(rows):
                  for c in range(cols):
                      if plan[r][c] == "#":
                          continue
                      if r == 0 and c == 0:
                          ways[r][c] = 1
                      else:
                          ways[r][c] = (ways[r - 1][c] if r > 0 else 0) + (ways[r][c - 1] if c > 0 else 0)
              return ways[-1][-1]
        `,
        bind: [
          {
            type: "grid",
            expr: "ways",
            marks:
              '{**{(i, j): "dim" for i in range(rows) for j in range(cols) if plan[i][j] == "#"}, **({} if plan[r][c] == "#" else {(i, j): "read" for i, j in ((r - 1, c), (r, c - 1)) if i >= 0 and j >= 0}), (r, c): "active"}',
          },
        ],
      },
      {
        id: "deletions",
        code: py`
          def deletions(a, b):
              dp = [[i + j if i == 0 or j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]
              for i in range(1, len(a) + 1):
                  for j in range(1, len(b) + 1):
                      if a[i - 1] == b[j - 1]:
                          dp[i][j] = dp[i - 1][j - 1]
                      else:
                          dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1])
              return dp[-1][-1]
        `,
        bind: [
          {
            type: "grid",
            expr: "dp",
            marks:
              '{**({(i - 1, j - 1): "read"} if a[i - 1] == b[j - 1] else {(i - 1, j): "read", (i, j - 1): "read"}), (i, j): "active"}',
          },
        ],
      },
      {
        id: "apples-row",
        code: py`
          def most_apples(field):
              cols = len(field[0])
              best = [0] * cols
              for r in range(len(field)):
                  for c in range(cols):
                      left = best[c - 1] if c > 0 else 0
                      best[c] = max(best[c], left) + field[r][c]
              return best[-1]
        `,
        bind: [
          {
            type: "grid",
            expr: "field + [best]",
            marks:
              '{(r, c): "read", **({(len(field), c - 1): "read"} if c > 0 else {}), (len(field), c): "active"}',
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'Routes through ["....", "..#.", "#..."]',
        program: "open-routes",
        call: 'open_routes(["....", "..#.", "#..."])',
        lines: "selected",
        steps: [
          {
            line: 3,
            caption: "Make a table of zeros, one cell per square of the plan.",
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [],
                marks: [],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 9,
            caption: "The start square has exactly one route: stand still.",
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 0, 0, 0],
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 0], mark: "active" },
                  { cell: [1, 2], mark: "dim" },
                  { cell: [2, 0], mark: "dim" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 11,
            caption: "(0, 1) can only be entered from the left: 1 route.",
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 1, 0, 0],
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [0, 1], mark: "active" },
                  { cell: [1, 2], mark: "dim" },
                  { cell: [2, 0], mark: "dim" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 11,
            caption: "(0, 2), first row: 1 route, from the left.",
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 1, 1, 0],
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [0, 2], mark: "active" },
                  { cell: [1, 2], mark: "dim" },
                  { cell: [2, 0], mark: "dim" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 11,
            caption: "(0, 3), first row: 1 route, from the left.",
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 1, 1, 1],
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 2], mark: "read" },
                  { cell: [0, 3], mark: "active" },
                  { cell: [1, 2], mark: "dim" },
                  { cell: [2, 0], mark: "dim" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 11,
            caption: "(1, 0), first column: 1 route, from above.",
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 1, 1, 1],
                  [1, 0, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [1, 0], mark: "active" },
                  { cell: [1, 2], mark: "dim" },
                  { cell: [2, 0], mark: "dim" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 11,
            caption: "(1, 1) adds above and left: 1 + 1 = 2.",
            ask: {
              kind: "value",
              prompt: "How many routes reach (1, 1)?",
              answer: "2: one from above, one from the left.",
              check: { expr: "ways[1][1]", expected: "2" },
            },
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 1, 1, 1],
                  [1, 2, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [1, 0], mark: "read" },
                  { cell: [1, 1], mark: "active" },
                  { cell: [1, 2], mark: "dim" },
                  { cell: [2, 0], mark: "dim" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 7,
            caption: "(1, 2) is blocked: skip it, so it keeps 0 routes.",
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 1, 1, 1],
                  [1, 2, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 2], mark: "active" },
                  { cell: [2, 0], mark: "dim" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 11,
            caption: "(1, 3) adds 1 from above and 0 from the blocked square: 1.",
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 1, 1, 1],
                  [1, 2, 0, 1],
                  [0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 3], mark: "read" },
                  { cell: [1, 2], mark: "read" },
                  { cell: [1, 3], mark: "active" },
                  { cell: [2, 0], mark: "dim" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 7,
            caption: "(2, 0) is blocked: skip it.",
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 1, 1, 1],
                  [1, 2, 0, 1],
                  [0, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 2], mark: "dim" },
                  { cell: [2, 0], mark: "active" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 11,
            caption: "(2, 1) adds 2 from above and 0 from the blocked square: 2.",
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 1, 1, 1],
                  [1, 2, 0, 1],
                  [0, 2, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 1], mark: "read" },
                  { cell: [1, 2], mark: "dim" },
                  { cell: [2, 0], mark: "read" },
                  { cell: [2, 1], mark: "active" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 11,
            caption: "(2, 2) adds 0 from the blocked square above and 2 from the left: 2.",
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 1, 1, 1],
                  [1, 2, 0, 1],
                  [0, 2, 2, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 2], mark: "read" },
                  { cell: [2, 0], mark: "dim" },
                  { cell: [2, 1], mark: "read" },
                  { cell: [2, 2], mark: "active" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 11,
            caption: "(2, 3) adds 1 from above and 2 from the left: 3.",
            ask: {
              kind: "choice",
              prompt: "Which neighbours does (2, 3) add?",
              options: ["Above and left", "Left only", "Above only"],
              answer: "Above and left",
              check: { expr: "ways[2][3] == ways[1][3] + ways[2][2]", expected: "True" },
            },
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 1, 1, 1],
                  [1, 2, 0, 1],
                  [0, 2, 2, 3],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 2], mark: "dim" },
                  { cell: [1, 3], mark: "read" },
                  { cell: [2, 0], mark: "dim" },
                  { cell: [2, 2], mark: "read" },
                  { cell: [2, 3], mark: "active" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
          },
          {
            line: 12,
            caption: "Return the bottom-right cell: 3 routes.",
            views: [
              {
                type: "grid",
                name: "ways",
                rows: [
                  [1, 1, 1, 1],
                  [1, 2, 0, 1],
                  [0, 2, 2, 3],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 2], mark: "dim" },
                  { cell: [1, 3], mark: "read" },
                  { cell: [2, 0], mark: "dim" },
                  { cell: [2, 2], mark: "read" },
                  { cell: [2, 3], mark: "active" },
                ],
                rowLabels: ["row 0", "row 1", "row 2"],
                colLabels: ["col 0", "col 1", "col 2", "col 3"],
              },
            ],
            returns: 3,
          },
        ],
      },
      {
        id: "B",
        label: 'Deletions between "car" and "arc"',
        program: "deletions",
        call: 'deletions("car", "arc")',
        lines: "selected",
        steps: [
          {
            line: 2,
            caption:
              "Fill the base cases: against an empty word, every letter must go, so row 0 and column 0 count up.",
            views: [
              {
                type: "grid",
                name: "dp",
                rows: [
                  [0, 1, 2, 3],
                  [1, 0, 0, 0],
                  [2, 0, 0, 0],
                  [3, 0, 0, 0],
                ],
                pointers: [],
                marks: [],
                rowLabels: ['""', "c", "a", "r"],
                colLabels: ['""', "a", "r", "c"],
              },
            ],
          },
          {
            line: 8,
            caption: "c against a: no match. Drop c (above) or a (left); both give 1, plus 1 is 2.",
            views: [
              {
                type: "grid",
                name: "dp",
                rows: [
                  [0, 1, 2, 3],
                  [1, 2, 0, 0],
                  [2, 0, 0, 0],
                  [3, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [1, 0], mark: "read" },
                  { cell: [1, 1], mark: "active" },
                ],
                rowLabels: ['""', "c", "a", "r"],
                colLabels: ['""', "a", "r", "c"],
              },
            ],
          },
          {
            line: 8,
            caption: "c against r: no match; the better of above and left is 2, so 3.",
            views: [
              {
                type: "grid",
                name: "dp",
                rows: [
                  [0, 1, 2, 3],
                  [1, 2, 3, 0],
                  [2, 0, 0, 0],
                  [3, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 2], mark: "read" },
                  { cell: [1, 1], mark: "read" },
                  { cell: [1, 2], mark: "active" },
                ],
                rowLabels: ['""', "c", "a", "r"],
                colLabels: ['""', "a", "r", "c"],
              },
            ],
          },
          {
            line: 6,
            caption:
              "c against c: a match, so copy the cell up and to the left, 2, for deleting a and r.",
            ask: {
              kind: "choice",
              prompt: "c against c. Which cell does this one read?",
              options: ["Up and to the left", "Above", "Left"],
              answer: "Up and to the left",
              check: { expr: "dp[1][3] == dp[0][2]", expected: "True" },
            },
            views: [
              {
                type: "grid",
                name: "dp",
                rows: [
                  [0, 1, 2, 3],
                  [1, 2, 3, 2],
                  [2, 0, 0, 0],
                  [3, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 2], mark: "read" },
                  { cell: [1, 3], mark: "active" },
                ],
                rowLabels: ['""', "c", "a", "r"],
                colLabels: ['""', "a", "r", "c"],
              },
            ],
          },
          {
            line: 6,
            caption: "a against a: a match, so copy the diagonal, 1, for deleting c.",
            views: [
              {
                type: "grid",
                name: "dp",
                rows: [
                  [0, 1, 2, 3],
                  [1, 2, 3, 2],
                  [2, 1, 0, 0],
                  [3, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [2, 1], mark: "active" },
                ],
                rowLabels: ['""', "c", "a", "r"],
                colLabels: ['""', "a", "r", "c"],
              },
            ],
          },
          {
            line: 8,
            caption: "a against r: no match; the left cell's 1 beats the 3 above, so 2.",
            views: [
              {
                type: "grid",
                name: "dp",
                rows: [
                  [0, 1, 2, 3],
                  [1, 2, 3, 2],
                  [2, 1, 2, 0],
                  [3, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 2], mark: "read" },
                  { cell: [2, 1], mark: "read" },
                  { cell: [2, 2], mark: "active" },
                ],
                rowLabels: ['""', "c", "a", "r"],
                colLabels: ['""', "a", "r", "c"],
              },
            ],
          },
          {
            line: 8,
            caption: "a against c: no match; above and left both hold 2, so 3.",
            views: [
              {
                type: "grid",
                name: "dp",
                rows: [
                  [0, 1, 2, 3],
                  [1, 2, 3, 2],
                  [2, 1, 2, 3],
                  [3, 0, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 3], mark: "read" },
                  { cell: [2, 2], mark: "read" },
                  { cell: [2, 3], mark: "active" },
                ],
                rowLabels: ['""', "c", "a", "r"],
                colLabels: ['""', "a", "r", "c"],
              },
            ],
          },
          {
            line: 8,
            caption: "r against a: no match; the 1 above gives 2.",
            views: [
              {
                type: "grid",
                name: "dp",
                rows: [
                  [0, 1, 2, 3],
                  [1, 2, 3, 2],
                  [2, 1, 2, 3],
                  [3, 2, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [2, 1], mark: "read" },
                  { cell: [3, 0], mark: "read" },
                  { cell: [3, 1], mark: "active" },
                ],
                rowLabels: ['""', "c", "a", "r"],
                colLabels: ['""', "a", "r", "c"],
              },
            ],
          },
          {
            line: 6,
            caption: "r against r: a match, so copy the diagonal, 1.",
            views: [
              {
                type: "grid",
                name: "dp",
                rows: [
                  [0, 1, 2, 3],
                  [1, 2, 3, 2],
                  [2, 1, 2, 3],
                  [3, 2, 1, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [2, 1], mark: "read" },
                  { cell: [3, 2], mark: "active" },
                ],
                rowLabels: ['""', "c", "a", "r"],
                colLabels: ['""', "a", "r", "c"],
              },
            ],
          },
          {
            line: 8,
            caption: "r against c: no match; the 1 to the left gives 2.",
            ask: {
              kind: "value",
              prompt: "What goes in the cell for car against arc?",
              answer: "2",
              check: { expr: "dp[3][3]", expected: "2" },
            },
            views: [
              {
                type: "grid",
                name: "dp",
                rows: [
                  [0, 1, 2, 3],
                  [1, 2, 3, 2],
                  [2, 1, 2, 3],
                  [3, 2, 1, 2],
                ],
                pointers: [],
                marks: [
                  { cell: [2, 3], mark: "read" },
                  { cell: [3, 2], mark: "read" },
                  { cell: [3, 3], mark: "active" },
                ],
                rowLabels: ['""', "c", "a", "r"],
                colLabels: ['""', "a", "r", "c"],
              },
            ],
          },
          {
            line: 9,
            caption: "Return the last cell: delete c from car and c from arc, and both read ar.",
            views: [
              {
                type: "grid",
                name: "dp",
                rows: [
                  [0, 1, 2, 3],
                  [1, 2, 3, 2],
                  [2, 1, 2, 3],
                  [3, 2, 1, 2],
                ],
                pointers: [],
                marks: [
                  { cell: [2, 3], mark: "read" },
                  { cell: [3, 2], mark: "read" },
                  { cell: [3, 3], mark: "active" },
                ],
                rowLabels: ['""', "c", "a", "r"],
                colLabels: ['""', "a", "r", "c"],
              },
            ],
            returns: 2,
          },
        ],
      },
      {
        id: "C",
        label: "Apples in one row: [[1, 6, 2], [5, 4, 3]]",
        program: "apples-row",
        call: "most_apples([[1, 6, 2], [5, 4, 3]])",
        lines: "selected",
        steps: [
          {
            line: 3,
            caption: "One row of zeros stands in for the row above the field.",
            views: [
              {
                type: "grid",
                name: "field and best",
                rows: [
                  [1, 6, 2],
                  [5, 4, 3],
                  [0, 0, 0],
                ],
                pointers: [],
                marks: [],
                rowLabels: ["field row 0", "field row 1", "best"],
                colLabels: ["col 0", "col 1", "col 2"],
              },
            ],
          },
          {
            line: 7,
            caption: "Row 0, column 0: 0 from above, 0 from the left, plus 1 apple: 1.",
            views: [
              {
                type: "grid",
                name: "field and best",
                rows: [
                  [1, 6, 2],
                  [5, 4, 3],
                  [1, 0, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 0], mark: "read" },
                  { cell: [2, 0], mark: "active" },
                ],
                rowLabels: ["field row 0", "field row 1", "best"],
                colLabels: ["col 0", "col 1", "col 2"],
              },
            ],
          },
          {
            line: 7,
            caption: "Row 0, column 1: the left cell's 1 plus 6 apples: 7.",
            views: [
              {
                type: "grid",
                name: "field and best",
                rows: [
                  [1, 6, 2],
                  [5, 4, 3],
                  [1, 7, 0],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 1], mark: "read" },
                  { cell: [2, 0], mark: "read" },
                  { cell: [2, 1], mark: "active" },
                ],
                rowLabels: ["field row 0", "field row 1", "best"],
                colLabels: ["col 0", "col 1", "col 2"],
              },
            ],
          },
          {
            line: 7,
            caption: "Row 0, column 2: the left cell's 7 plus 2: 9.",
            views: [
              {
                type: "grid",
                name: "field and best",
                rows: [
                  [1, 6, 2],
                  [5, 4, 3],
                  [1, 7, 9],
                ],
                pointers: [],
                marks: [
                  { cell: [0, 2], mark: "read" },
                  { cell: [2, 1], mark: "read" },
                  { cell: [2, 2], mark: "active" },
                ],
                rowLabels: ["field row 0", "field row 1", "best"],
                colLabels: ["col 0", "col 1", "col 2"],
              },
            ],
          },
          {
            line: 7,
            caption: "Row 1, column 0: best[0] still holds row 0's 1, the cell above; plus 5 is 6.",
            views: [
              {
                type: "grid",
                name: "field and best",
                rows: [
                  [1, 6, 2],
                  [5, 4, 3],
                  [6, 7, 9],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 0], mark: "read" },
                  { cell: [2, 0], mark: "active" },
                ],
                rowLabels: ["field row 0", "field row 1", "best"],
                colLabels: ["col 0", "col 1", "col 2"],
              },
            ],
          },
          {
            line: 7,
            caption: "Row 1, column 1: above is the old 7, left is the new 6; 7 + 4 = 11.",
            ask: {
              kind: "value",
              prompt:
                "Before this step, best[1] is 7 and best[0] is 6. Which is the cell above, and what is the new best[1]?",
              answer: "7 is the cell above, still from row 0; 7 + 4 = 11.",
              check: { expr: "best[1]", expected: "11" },
            },
            views: [
              {
                type: "grid",
                name: "field and best",
                rows: [
                  [1, 6, 2],
                  [5, 4, 3],
                  [6, 11, 9],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 1], mark: "read" },
                  { cell: [2, 0], mark: "read" },
                  { cell: [2, 1], mark: "active" },
                ],
                rowLabels: ["field row 0", "field row 1", "best"],
                colLabels: ["col 0", "col 1", "col 2"],
              },
            ],
          },
          {
            line: 7,
            caption: "Row 1, column 2: above is the old 9, left is the new 11; 11 + 3 = 14.",
            views: [
              {
                type: "grid",
                name: "field and best",
                rows: [
                  [1, 6, 2],
                  [5, 4, 3],
                  [6, 11, 14],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 2], mark: "read" },
                  { cell: [2, 1], mark: "read" },
                  { cell: [2, 2], mark: "active" },
                ],
                rowLabels: ["field row 0", "field row 1", "best"],
                colLabels: ["col 0", "col 1", "col 2"],
              },
            ],
          },
          {
            line: 8,
            caption: "Return the last entry: 14 apples.",
            views: [
              {
                type: "grid",
                name: "field and best",
                rows: [
                  [1, 6, 2],
                  [5, 4, 3],
                  [6, 11, 14],
                ],
                pointers: [],
                marks: [
                  { cell: [1, 2], mark: "read" },
                  { cell: [2, 1], mark: "read" },
                  { cell: [2, 2], mark: "active" },
                ],
                rowLabels: ["field row 0", "field row 1", "best"],
                colLabels: ["col 0", "col 1", "col 2"],
              },
            ],
            returns: 14,
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 62,
      title: "Unique Paths",
      url: "https://leetcode.com/problems/unique-paths/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "A cell that depends on the cell above and the cell to the left.",
    },
    {
      order: 2,
      number: 1143,
      title: "Longest Common Subsequence",
      url: "https://leetcode.com/problems/longest-common-subsequence/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "The match and mismatch cases over two prefixes.",
    },
    {
      order: 3,
      number: 72,
      title: "Edit Distance",
      url: "https://leetcode.com/problems/edit-distance/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Three operations as three neighbouring cells.",
    },
  ],

  defence: [
    '"What does one cell of your table mean, and which cell is the answer?"',
    '"Which neighbours does a cell read, and why are they ready when you reach it?"',
    '"What do the first row and the first column hold, and what goes wrong if they are left at 0?"',
    '"Reduce your table to one row. What must you save before you overwrite it?"',
  ],
} satisfies SubconceptInput;
