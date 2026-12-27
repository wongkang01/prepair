// DSA-D7.1 Grid Traversal.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.grids.grid-flood-fill",
  code: "DSA-D7.1",
  track: "dsa",
  tier: "diamond",
  subtier: 2,
  pattern: "Grids",
  name: "Grid Traversal",
  summary:
    "Treat a grid as a graph whose cells have up to four neighbours, and fill it with depth-first search to find what is connected or breadth-first search to find the fewest steps.",
  buildsOn: [
    "dsa.binary-trees.level-order-bfs",
    "dsa.recursion.recursion-fundamentals",
    "dsa.arrays.hash-tracking",
  ],
  followedBy: [
    "dsa.graphs.adjacency-list-traversal",
    "dsa.backtracking.subsets-and-combinations",
    "dsa.dynamic-programming.grid-dp",
  ],

  triggers: [
    "connected region",
    "number of islands",
    "surrounded by",
    "minimum number of minutes",
    "spreads each step",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A grid is a graph in disguise. Each cell is a node, and its neighbours are the cells directly up, down, left and right of it. Before reading a neighbour, check that its row and its column are both inside the grid.",
      },
      {
        kind: "text",
        text: 'Mark a cell the moment it is first reached, and skip cells that are already marked. In `["..", ".."]`, the bottom-right cell can be reached from two sides, but it is processed once.',
      },
      {
        kind: "text",
        text: "To count regions, scan every cell and start a fill from each unmarked one you meet: the number of fills is the number of regions. When the question is about reaching the edge, start the fills from the border instead, and look at what is left unmarked.",
      },
      {
        kind: "text",
        text: "Depth-first search, with recursion or a stack, finds everything connected to a cell. When the question asks for the fewest steps, use breadth-first search with a queue, which reaches cells in order of distance. With several starting points, put them all in the queue before taking anything out.",
      },
      {
        kind: "text",
        text: "Each cell is marked once and looks at four neighbours, so both searches cost O(rows x cols) time.",
      },
    ],
    links: [
      {
        title: "Matrices",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/matrices",
      },
      {
        title: "Flood Fill",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/flood-fill",
      },
      {
        title: "Number of Islands",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/number-of-islands",
      },
      {
        title: "Surrounded Regions",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/surrounded-regions",
      },
      {
        title: "Pacific Atlantic Water Flow",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/pacific-atlantic-water-flow",
      },
      {
        title: "Breadth-First Search: Graphs Overview",
        url: "https://www.hellointerview.com/learn/code/breadth-first-search/graphs-overview",
      },
      {
        title: "Rotting Oranges",
        url: "https://www.hellointerview.com/learn/code/breadth-first-search/rotting-oranges",
      },
      {
        title: "01-Matrix",
        url: "https://www.hellointerview.com/learn/code/breadth-first-search/01-matrix",
      },
      {
        title: "Minimum Knight Moves",
        url: "https://www.hellointerview.com/learn/code/breadth-first-search/minimum-knight-moves",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "neighbours",
        title: "Neighbours and bounds",
        statement:
          "Treat each cell as a node with up to four neighbours and check bounds before visiting.",
        opening:
          '"Your grid has 17 rows and 15 columns. Which neighbours of cell (16, 0) does your loop visit, and what goes wrong at cell (0, 10) if you leave out the check on the row above?"',
        level4:
          '"(16, 0) is the bottom-left corner, so only (15, 0) above and (16, 1) to the right are inside; (17, 0) and (16, -1) are not. I check `0 <= nr < rows and 0 <= nc < cols` before I read the cell. Leaving out the lower check at (0, 10) does not crash: `grid[-1][10]` is a real cell in the last row, so the fill quietly leaks to the far side. Each cell has at most four neighbours, so the checks cost O(1) per cell and O(rows x cols) in all. If moves could be diagonal too, I would list eight offsets in the same loop."',
        belowLevel4:
          "The player writes four separate `if` blocks with different bounds in each, or checks only the upper bounds and cannot say what a negative index reads.",
      },
      {
        id: "mark-on-reach",
        title: "Mark when reached",
        statement: "Mark a cell when it is first reached so that it is not processed twice.",
        opening:
          '"In your breadth-first fill you add a cell to `seen` when you take it off the queue, not when you put it on. Is the answer still right, and what does it cost?"',
        level4:
          '"The answer is still right, because a cell taken off twice belongs to the same region either way. But until a cell is taken off, every neighbour that reaches it puts it on the queue again, so the queue grows and the same cells are processed more than once. Marking when I first put a cell on the queue means each cell enters once, so the fill is O(rows x cols). With no marking at all, a recursive fill bounces between two neighbours for ever and Python raises `RecursionError`. Marking on the grid itself saves the set, but it changes the caller\'s grid."',
        belowLevel4:
          "The player marks on the way out of the queue, or after the recursive calls, and cannot say why that repeats work.",
        followUps: [
          {
            when: "The player says marking on the way out of the queue is the same as marking on the way in.",
            ask: '"Take a 3 by 3 block of open cells and fill from the centre, marking on the way out. Which cells go on the queue twice?"',
          },
        ],
      },
      {
        id: "count-components",
        title: "Counting regions",
        statement: "Count components by starting a fill from every unvisited cell.",
        opening:
          '"A seating plan marks taken seats with x, and two taken seats are in one group if they touch side to side. How many groups are there in `["xx.x", "..x.", "x.xx"]`, and how does your code find them?"',
        level4:
          '"Four. I scan the seats in row order, and each time I meet a taken seat that is not marked yet, I add one to the count and fill from it, marking every taken seat the fill reaches. (0, 0) starts the first group with (0, 1), (0, 3) the second, (1, 2) the third with (2, 2) and (2, 3), and (2, 0) the fourth. (0, 3) and (1, 2) touch only at a corner, so they stay apart. Every seat is scanned once and filled at most once, so it is O(rows x cols) time, with O(rows x cols) space for the marks. A breadth-first fill gives the same count with a queue in place of the call stack."',
        belowLevel4:
          "The player counts the cells instead of the fills, or starts a fill from every cell without checking whether it is already marked.",
      },
      {
        id: "border-inward",
        title: "From the border in",
        statement:
          "Start from the border and work inward when the question is about reaching the edge.",
        opening:
          '"On a farm map of fields and ditches, the water in a ditch drains away if the ditch is joined to the edge of the map. Which ditch cells keep their water, and where do your searches start?"',
        level4:
          '"I start a fill from every ditch cell on the border and mark everything it reaches: that water drains. Every ditch cell left unmarked is enclosed and keeps its water. Starting from each inner cell and asking whether it can reach the edge repeats the same search for every cell of a region, which can cost O((rows x cols) squared). From the border, each cell is marked at most once, so it is O(rows x cols). An edge case is a map one row high: every cell is on the border, so no ditch keeps water."',
        belowLevel4:
          "The player searches outward from every inner cell, or starts only from some of the four edges.",
      },
      {
        id: "multi-source-bfs",
        title: "BFS from every source",
        statement:
          "Choose breadth-first search when the question asks for the fewest steps, and put every source in the queue before starting.",
        opening:
          '"Three fire stations stand on a city grid. For every block you want the fewest blocks an engine drives from the nearest station. How do you start the search?"',
        level4:
          '"Breadth-first search, because it reaches blocks in order of distance, so the first time a block is reached is by a shortest route. I put all three stations in the queue at distance 0 before taking anything off, so the search grows from all of them at once and each block is claimed by its nearest station. Searching from each station in turn with one shared visited set is wrong: the first station claims blocks another one is closer to. Three separate searches and a minimum would be right but cost three times as much. One search is O(rows x cols). Depth-first search reaches blocks by winding routes, so its first visit says nothing about the shortest distance."',
        belowLevel4:
          "The player reaches for depth-first search for a fewest-steps question, or runs one search per source.",
      },
      {
        id: "grid-cost",
        title: "O(rows x cols)",
        statement: "Give O(rows x cols) time for both traversals.",
        opening:
          '"A map has 400 rows and 250 columns. At most how many times does the neighbour check run in your breadth-first search, and why is that O(rows x cols) and not more?"',
        level4:
          '"Each of the 100,000 cells enters the queue at most once, because I mark it as it goes in. When it comes out I check four neighbours, so the check runs at most 400,000 times, four times the number of cells: O(rows x cols). The scan that finds the start cells reads each cell once more. Depth-first search has the same bound, but a recursive one can go 100,000 calls deep, far past Python\'s default limit of 1,000, so on a big map I use an explicit stack."',
        belowLevel4:
          "The player says O(n squared) without saying what n is, or forgets that marking is what keeps each cell to one visit.",
      },
    ],
  },

  drills: [
    {
      id: "paint-order",
      type: "trace",
      title: "A paint bucket on a small canvas",
      subskills: ["neighbours", "mark-on-reach"],
      prompt: [
        "A pixel editor's paint bucket fills every open cell (`.`) joined to the clicked one, never crossing a wall (`#`). `paint` records the order in which it paints.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def paint(plan, r, c, seen, order):
            if r < 0 or r >= len(plan) or c < 0 or c >= len(plan[0]):
                return
            if plan[r][c] == "#" or (r, c) in seen:
                return
            seen.add((r, c))
            order.append((r, c))
            paint(plan, r - 1, c, seen, order)
            paint(plan, r + 1, c, seen, order)
            paint(plan, r, c - 1, seen, order)
            paint(plan, r, c + 1, seen, order)

        plan = ["..#.",
                ".##.",
                "...#"]
        order = []
        paint(plan, 0, 1, set(), order)
        print(order)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[(0, 1), (0, 0), (1, 0), (2, 0), (2, 1), (2, 2)]`",
          check: {
            kind: "stdout",
            expected: "[(0, 1), (0, 0), (1, 0), (2, 0), (2, 1), (2, 2)]\n",
          },
        },
        {
          question: "How many times is `paint` called in all, counting the first call?",
          answer: "25: the first call, then four from each of the six painted cells.",
          check: { kind: "runs", line: 2, expected: 25 },
        },
        {
          question: "How many calls to `paint` stop at line 3, outside the grid?",
          answer:
            "8: one above (0, 1), two around (0, 0), one left of (1, 0), two around (2, 0), and one below each of (2, 1) and (2, 2).",
          check: { kind: "runs", line: 3, expected: 8 },
        },
        {
          question:
            "When `paint` is called for (2, 2), how many calls of `paint` are active, counting that one?",
          answer:
            "6: one for each painted cell on the path (0, 1), (0, 0), (1, 0), (2, 0), (2, 1), (2, 2).",
          check: {
            kind: "value",
            expr: "call_stack().count('paint')",
            expected: "6",
            at: { line: 6, when: "(r, c) == (2, 2)" },
          },
        },
        {
          question:
            "Why is (1, 0) never painted twice, though both (0, 0) and (2, 0) call `paint` on it?",
          answer:
            "It is added to `seen` the first time, from (0, 0). When (2, 0) calls `paint` on it, line 4 finds it in `seen` and returns.",
          check: { kind: "judged" },
        },
        {
          question: "Why are (0, 3) and (1, 3) never painted?",
          answer:
            "They are open, but walls separate them from the clicked cell on every side that matters, so no chain of open neighbours reaches them.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "charger-levels",
      type: "trace",
      title: "Distances to the nearest charger",
      subskills: ["multi-source-bfs"],
      prompt: [
        "In a warehouse, `C` marks a charger, `.` a free square and `#` a shelf. `nearest` gives each free square its distance, in moves, from the nearest charger, or -1 if no charger can reach it. Each pass of the `while` loop handles one level.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        from collections import deque

        def nearest(plan):
            rows, cols = len(plan), len(plan[0])
            dist = [[-1] * cols for _ in range(rows)]
            queue = deque()
            for r in range(rows):
                for c in range(cols):
                    if plan[r][c] == "C":
                        dist[r][c] = 0
                        queue.append((r, c))
            while queue:
                for _ in range(len(queue)):
                    r, c = queue.popleft()
                    for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        nr, nc = r + dr, c + dc
                        if 0 <= nr < rows and 0 <= nc < cols:
                            if plan[nr][nc] == "." and dist[nr][nc] == -1:
                                dist[nr][nc] = dist[r][c] + 1
                                queue.append((nr, nc))
            return dist

        for row in nearest(["C..#.",
                            ".#...",
                            "...#C"]):
            print(row)
      `,
      checkpoints: [
        {
          question:
            "Give the queue at the start of each level, each time line 12 finds it not empty.",
          answer:
            "`[(0, 0), (2, 4)]`, then `[(1, 0), (0, 1), (1, 4)]`, then `[(2, 0), (0, 2), (0, 4), (1, 3)]`, then `[(2, 1), (1, 2)]`, then `[(2, 2)]`.",
          check: {
            kind: "value",
            expr: "list(queue)",
            expected:
              "[[(0, 0), (2, 4)], [(1, 0), (0, 1), (1, 4)], [(2, 0), (0, 2), (0, 4), (1, 3)], [(2, 1), (1, 2)], [(2, 2)]]",
            at: { line: 12, when: "len(queue) > 0", hit: "all" },
          },
        },
        {
          question: "What is `dist` when the second level starts?",
          answer: "`[[0, 1, -1, -1, -1], [1, -1, -1, -1, 1], [-1, -1, -1, -1, 0]]`",
          check: {
            kind: "value",
            expr: "dist",
            expected: "[[0, 1, -1, -1, -1], [1, -1, -1, -1, 1], [-1, -1, -1, -1, 0]]",
            at: { line: 12, when: "len(queue) > 0", hit: 2 },
          },
        },
        {
          question: "What is printed?",
          answer: "`[0, 1, 2, -1, 2]`, `[1, -1, 3, 2, 1]` and `[2, 3, 4, -1, 0]`, one per line.",
          check: {
            kind: "stdout",
            expected: "[0, 1, 2, -1, 2]\n[1, -1, 3, 2, 1]\n[2, 3, 4, -1, 0]\n",
          },
        },
        {
          question: "(1, 2) is 3 moves from either charger. Which cell sets its distance?",
          answer:
            "(0, 2), which is taken off the queue before (1, 3) in the third level. By the time (1, 3) looks, the distance is no longer -1.",
          check: {
            kind: "value",
            expr: "(r, c)",
            expected: "(0, 2)",
            at: { line: 19, when: "(nr, nc) == (1, 2)" },
          },
        },
        {
          question: "Why do both chargers go into the queue before the `while` loop starts?",
          answer:
            "So the search grows from both at once, one level at a time. Every square is then reached first from whichever charger is nearer, and that first distance is final.",
          check: { kind: "judged" },
        },
        {
          question: "Why are (0, 3) and (2, 3) still -1 at the end?",
          answer:
            "They are shelves, not free squares, so line 18 never lets the search step onto them.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "delayed-mark",
      type: "predict",
      title: "Counting fields with marking on the way out",
      subskills: ["mark-on-reach"],
      prompt: [
        "A farm map marks wheat with `w`. `count_fields` counts the fields of wheat, cells joined side to side, and also how many times a cell is taken off a queue. It marks a cell only when the cell is taken off.",
        "Give the output without running the code.",
      ],
      program: py`
        from collections import deque

        def count_fields(farm):
            rows, cols = len(farm), len(farm[0])
            seen = set()
            fields = 0
            pops = 0
            for r in range(rows):
                for c in range(cols):
                    if farm[r][c] == "w" and (r, c) not in seen:
                        fields += 1
                        queue = deque([(r, c)])
                        while queue:
                            cr, cc = queue.popleft()
                            pops += 1
                            seen.add((cr, cc))
                            for nr, nc in ((cr - 1, cc), (cr + 1, cc), (cr, cc - 1), (cr, cc + 1)):
                                if 0 <= nr < rows and 0 <= nc < cols:
                                    if farm[nr][nc] == "w" and (nr, nc) not in seen:
                                        queue.append((nr, nc))
            return fields, pops

        print(count_fields(["www.",
                            "www.",
                            "...w"]))
      `,
      expected: { kind: "prints", stdout: "(2, 10)\n" },
      explanation: [
        "There are two fields, the block of six and the lone cell, and the count of fields is right.",
        "In the block, (1, 1) goes on the queue twice, from (1, 0) and from (0, 1), because it is not marked until it comes off. (1, 2) goes on three times: once from each copy of (1, 1), and once more from (0, 2). Every copy is taken off and processed, so the block costs 9 pops instead of 6, and the lone cell adds 1.",
      ],
      followUps: [
        {
          question:
            "Look at the changed program, where each cell is marked as it is put on the queue. What is printed now?",
          line: 20,
          replacement: "seen.add((nr, nc))\nqueue.append((nr, nc))",
          expected: { kind: "prints", stdout: "(2, 7)\n" },
        },
      ],
    },
    {
      id: "no-mark",
      type: "predict",
      title: "A recursive fill that never marks",
      subskills: ["mark-on-reach", "neighbours"],
      prompt: [
        "`size` should return how many `o` cells are joined to the start cell. The grid is a list of lists, so it can be changed.",
        "Give the output without running the code.",
      ],
      program: py`
        def size(grid, r, c):
            if r < 0 or r >= len(grid) or c < 0 or c >= len(grid[0]):
                return 0
            if grid[r][c] != "o":
                return 0
            total = 1
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                total += size(grid, r + dr, c + dc)
            return total

        grid = [list("oo."), list(".o.")]
        print(size(grid, 0, 0))
      `,
      expected: { kind: "raises", exception: "RecursionError", stdout: "" },
      explanation: [
        "Nothing marks a cell, so (0, 0) calls `size` on (0, 1), which calls it on (0, 0) again, and so on. The calls never end until Python's recursion limit stops them.",
        "The bounds check is fine. What is missing is a mark that turns a second visit away.",
      ],
      followUps: [
        {
          question:
            "Look at the changed program, where each `o` cell is counted once. What is printed now?",
          line: 6,
          replacement: 'grid[r][c] = "x"\ntotal = 1',
          expected: { kind: "prints", stdout: "3\n" },
        },
      ],
    },
    {
      id: "open-around",
      type: "implement",
      title: "open_around(plan, r, c)",
      subskills: ["neighbours"],
      prompt: [
        "A floor plan is a list of equal-length strings, with `.` for an open cell and `#` for a wall. It need not be square.",
        "Write `open_around(plan, r, c)`, which returns the open neighbours of cell `(r, c)` as a list of `(row, col)` tuples, in the order up, down, left, right. Leave out any neighbour outside the plan.",
      ],
      starter: py`
        def open_around(plan, r, c):
            pass
      `,
      tests: [
        { call: 'open_around(["..#.", "#...", "..#."], 0, 0)', expected: "[(0, 1)]" },
        { call: 'open_around(["..#.", "#...", "..#."], 1, 2)', expected: "[(1, 1), (1, 3)]" },
        { call: 'open_around(["..#.", "#...", "..#."], 2, 3)', expected: "[(1, 3)]" },
        { call: 'open_around(["."], 0, 0)', expected: "[]" },
        { call: 'open_around(["...."], 0, 3)', expected: "[(0, 2)]" },
        { call: 'open_around([".#", "..", "#."], 1, 0)', expected: "[(0, 0), (1, 1)]" },
        { call: 'open_around([".#", "..", "#."], 2, 1)', expected: "[(1, 1)]" },
      ],
      reference: py`
        def open_around(plan, r, c):
            rows, cols = len(plan), len(plan[0])
            out = []
            for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                if 0 <= nr < rows and 0 <= nc < cols and plan[nr][nc] == ".":
                    out.append((nr, nc))
            return out
      `,
      wrong: [
        {
          why: "Checks only the upper bounds, so row -1 or column -1 reads a real cell on the far side of the plan.",
          code: py`
            def open_around(plan, r, c):
                out = []
                for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                    if nr < len(plan) and nc < len(plan[0]) and plan[nr][nc] == ".":
                        out.append((nr, nc))
                return out
          `,
        },
        {
          why: "Uses the number of rows as the column bound, which is wrong whenever the plan is not square.",
          code: py`
            def open_around(plan, r, c):
                out = []
                for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                    if 0 <= nr < len(plan) and 0 <= nc < len(plan) and plan[nr][nc] == ".":
                        out.append((nr, nc))
                return out
          `,
        },
        {
          why: "Uses `<=` for the upper bounds, so a cell on the bottom or right edge reads one past the end and raises `IndexError`.",
          code: py`
            def open_around(plan, r, c):
                out = []
                for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                    if 0 <= nr <= len(plan) and 0 <= nc <= len(plan[0]) and plan[nr][nc] == ".":
                        out.append((nr, nc))
                return out
          `,
        },
      ],
    },
    {
      id: "oil-spills",
      type: "trace",
      title: "Oil spills on a radar chart",
      subskills: ["count-components"],
      prompt: [
        "A radar chart marks oil with `o` and clear sea with `~`. Oil cells that touch side to side form one spill. `spills` returns the size of each spill, in the order the scan finds them.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def spills(chart):
            rows, cols = len(chart), len(chart[0])
            seen = set()
            sizes = []
            for r in range(rows):
                for c in range(cols):
                    if chart[r][c] == "o" and (r, c) not in seen:
                        seen.add((r, c))
                        stack = [(r, c)]
                        cells = 0
                        while stack:
                            cr, cc = stack.pop()
                            cells += 1
                            for nr, nc in ((cr - 1, cc), (cr + 1, cc), (cr, cc - 1), (cr, cc + 1)):
                                if 0 <= nr < rows and 0 <= nc < cols:
                                    if chart[nr][nc] == "o" and (nr, nc) not in seen:
                                        seen.add((nr, nc))
                                        stack.append((nr, nc))
                        sizes.append(cells)
            return sizes

        print(spills(["oo~~o",
                      "~o~oo",
                      "~~o~~",
                      "o~~~o"]))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[3, 3, 1, 1, 1]`",
          check: { kind: "stdout", expected: "[3, 3, 1, 1, 1]\n" },
        },
        {
          question: "Which cell starts each fill, in order?",
          answer: "(0, 0), (0, 4), (2, 2), (3, 0) and (3, 4).",
          check: {
            kind: "value",
            expr: "(r, c)",
            expected: "[(0, 0), (0, 4), (2, 2), (3, 0), (3, 4)]",
            at: { line: 8, hit: "all" },
          },
        },
        {
          question: "How many times does line 8 run?",
          answer: "5, once per spill: each run starts a new fill.",
          check: { kind: "runs", line: 8, expected: 5 },
        },
        {
          question:
            "(1, 1) is oil, and the scan reaches it at `r` 1. Is it already in `seen` then?",
          answer:
            "Yes: the first fill, from (0, 0), already marked it through (0, 1), so it starts no fill.",
          check: {
            kind: "value",
            expr: "(1, 1) in seen",
            expected: "True",
            at: { line: 7, when: "(r, c) == (1, 1)" },
          },
        },
        {
          question:
            "(2, 2) touches (1, 1) and (1, 3) at their corners. Why is it a spill of its own?",
          answer:
            "Only the four side neighbours are checked on line 14, so cells that meet at a corner are never joined.",
          check: { kind: "judged" },
        },
        {
          question: "How many spills would there be if diagonal neighbours counted as joined?",
          answer:
            "3: (2, 2) would join the first two spills into one, and (3, 0) and (3, 4) would stay apart.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "inland-lakes",
      type: "trace",
      title: "Lakes that the sea never reaches",
      subskills: ["border-inward"],
      prompt: [
        "A map marks water with `~` and land with `#`. Water joined to the edge of the map is sea; any other water is a lake. `inland` counts lake cells, and also returns how many cells the sea covers.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def flood(m, r, c, reached):
            if r < 0 or r >= len(m) or c < 0 or c >= len(m[0]):
                return
            if m[r][c] != "~" or (r, c) in reached:
                return
            reached.add((r, c))
            flood(m, r - 1, c, reached)
            flood(m, r + 1, c, reached)
            flood(m, r, c - 1, reached)
            flood(m, r, c + 1, reached)

        def inland(m):
            rows, cols = len(m), len(m[0])
            reached = set()
            for r in range(rows):
                for c in range(cols):
                    on_edge = r == 0 or r == rows - 1 or c == 0 or c == cols - 1
                    if on_edge and m[r][c] == "~":
                        flood(m, r, c, reached)
            lakes = 0
            for r in range(rows):
                for c in range(cols):
                    if m[r][c] == "~" and (r, c) not in reached:
                        lakes += 1
            return lakes, len(reached)

        print(inland(["##~####",
                      "#~~#~~#",
                      "####~##",
                      "#~~#~~#",
                      "#######"]))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`(7, 3)`",
          check: { kind: "stdout", expected: "(7, 3)\n" },
        },
        {
          question: "How many fills does the border loop start at line 19?",
          answer: "1, from (0, 2), the only water on the border.",
          check: { kind: "runs", line: 19, expected: 1 },
        },
        {
          question: "Which cells are in `reached` once the border loop is done?",
          answer: "(0, 2), (1, 2) and (1, 1).",
          check: {
            kind: "value",
            expr: "reached",
            expected: "{(0, 2), (1, 2), (1, 1)}",
            at: { line: 20 },
          },
        },
        {
          question: "How many times does line 24 run?",
          answer: "7: the five cells of the right-hand lake and the two of the left-hand one.",
          check: { kind: "runs", line: 24, expected: 7 },
        },
        {
          question:
            "Another way is to start a fill from each water cell and ask whether it ever reaches the edge. Why is starting from the border better?",
          answer:
            "From the border, every cell is marked at most once, so the whole job is O(rows x cols). Asking from each water cell repeats the same fill for every cell of a lake, which costs up to the square of the number of cells.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "two-edges",
      type: "predict",
      title: "A border loop that checks two edges",
      subskills: ["border-inward"],
      prompt: [
        "This version of `inland` tries to count lake cells (water cells that do not reach the border), but its border test is wrong.",
        "Give the output without running the code.",
      ],
      program: py`
        def flood(m, r, c, reached):
            if r < 0 or r >= len(m) or c < 0 or c >= len(m[0]):
                return
            if m[r][c] != "~" or (r, c) in reached:
                return
            reached.add((r, c))
            flood(m, r - 1, c, reached)
            flood(m, r + 1, c, reached)
            flood(m, r, c - 1, reached)
            flood(m, r, c + 1, reached)

        def inland(m):
            rows, cols = len(m), len(m[0])
            reached = set()
            for r in range(rows):
                for c in range(cols):
                    on_edge = r == 0 or c == 0
                    if on_edge and m[r][c] == "~":
                        flood(m, r, c, reached)
            lakes = 0
            for r in range(rows):
                for c in range(cols):
                    if m[r][c] == "~" and (r, c) not in reached:
                        lakes += 1
            return lakes

        print(inland(["~~###",
                      "#~#~#",
                      "###~~",
                      "#~###",
                      "#~~##",
                      "###~#"]))
      `,
      expected: { kind: "prints", stdout: "7\n" },
      explanation: [
        "Only the top row and the left column start fills. The water at (0, 0), (0, 1) and (1, 1) is reached.",
        "The water at (1, 3), (2, 3) and (2, 4) touches the right edge and (5, 3) sits on the bottom edge, so both are sea, but no fill starts from them and they are counted as lakes.",
        "The true lake is (3, 1), (4, 1) and (4, 2), so the right answer is 3.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints the right count.",
          line: 17,
          replacement: "on_edge = r == 0 or r == rows - 1 or c == 0 or c == cols - 1",
          expected: { kind: "prints", stdout: "3\n" },
        },
      ],
    },
    {
      id: "one-exit-at-a-time",
      type: "predict",
      title: "Two exits searched one after the other",
      subskills: ["multi-source-bfs"],
      prompt: [
        "A hall has two exits. `walk_times` should give every square its distance to the nearer exit. It runs a breadth-first search from each exit in turn, with one shared dictionary of distances.",
        "Give the output without running the code.",
      ],
      program: py`
        from collections import deque

        def walk_times(plan, exits):
            rows, cols = len(plan), len(plan[0])
            dist = {}
            for start in exits:
                dist[start] = 0
                queue = deque([start])
                while queue:
                    r, c = queue.popleft()
                    for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                        if 0 <= nr < rows and 0 <= nc < cols:
                            if plan[nr][nc] == "." and (nr, nc) not in dist:
                                dist[(nr, nc)] = dist[(r, c)] + 1
                                queue.append((nr, nc))
            return dist

        d = walk_times(["......",
                        "......"], [(0, 0), (1, 5)])
        print(d[(1, 4)], d[(0, 5)], max(d.values()))
      `,
      expected: { kind: "prints", stdout: "5 5 5\n" },
      explanation: [
        "The first search, from (0, 0), reaches every square of the hall, including the second exit, before the second search starts.",
        "The second search sets (1, 5) back to 0, but every neighbour already has a distance, so nothing else changes. (1, 4) and (0, 5) keep 5, though each is one step from the second exit.",
        "With both exits in the queue at distance 0 before the loop, the output would be `1 1 3`.",
      ],
    },
    {
      id: "dfs-distance",
      type: "predict",
      title: "Steps counted by depth-first search",
      subskills: ["multi-source-bfs"],
      prompt: [
        "`dfs_steps` walks an open 3 by 3 room from the top-left corner and records, for each square, how many steps the walk took to first reach it.",
        "Give the output without running the code.",
      ],
      program: py`
        def dfs_steps(plan, r, c, d, dist):
            if r < 0 or r >= len(plan) or c < 0 or c >= len(plan[0]):
                return
            if plan[r][c] == "#" or (r, c) in dist:
                return
            dist[(r, c)] = d
            dfs_steps(plan, r, c + 1, d + 1, dist)
            dfs_steps(plan, r + 1, c, d + 1, dist)
            dfs_steps(plan, r, c - 1, d + 1, dist)
            dfs_steps(plan, r - 1, c, d + 1, dist)

        dist = {}
        dfs_steps(["...",
                   "...",
                   "..."], 0, 0, 0, dist)
        print(dist[(1, 0)], dist[(1, 1)])
      `,
      expected: { kind: "prints", stdout: "7 8\n" },
      explanation: [
        "The walk goes right first, so it runs along the top row, down the right column, back along the bottom row and up to (1, 0) on its seventh step, and ends at (1, 1) on its eighth.",
        "(1, 0) is one step from the start and (1, 1) two, but depth-first search records the length of the first route it happened to take. Breadth-first search reaches squares in order of distance, so its first visit is a shortest one.",
      ],
    },
    {
      id: "work-count",
      type: "trace",
      title: "Counting the work in one search",
      subskills: ["grid-cost"],
      prompt: [
        "`reachable` counts the squares joined to `start` in a fully open 3 by 4 plan, with breadth-first search.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        from collections import deque

        def reachable(plan, start):
            rows, cols = len(plan), len(plan[0])
            seen = {start}
            queue = deque([start])
            while queue:
                r, c = queue.popleft()
                for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                    if 0 <= nr < rows and 0 <= nc < cols:
                        if plan[nr][nc] == "." and (nr, nc) not in seen:
                            seen.add((nr, nc))
                            queue.append((nr, nc))
            return len(seen)

        print(reachable(["....",
                         "....",
                         "...."], (0, 0)))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`12`",
          check: { kind: "stdout", expected: "12\n" },
        },
        {
          question: "How many times does line 8 run?",
          answer: "12, once per square, because each square enters the queue once.",
          check: { kind: "runs", line: 8, expected: 12 },
        },
        {
          question: "How many times does the bounds check on line 10 run?",
          answer: "48: four neighbours for each of the 12 squares.",
          check: { kind: "runs", line: 10, expected: 48 },
        },
        {
          question: "How many times does line 11 run, inside the bounds?",
          answer:
            "34: each of the 17 pairs of side-by-side squares is looked at once from each end. The other 14 checks fall outside the plan.",
          check: { kind: "runs", line: 11, expected: 34 },
        },
        {
          question:
            "For a plan of R rows and C columns, give the time in Big-O and say what limits each count.",
          answer:
            "O(R x C). Marking keeps each square to one turn of the `while` loop, and each turn does four checks, so the work is at most 4 x R x C. The queue and `seen` hold at most R x C squares, so the space is O(R x C) too.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "name-the-trigger",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["multi-source-bfs", "count-components", "border-inward"],
      prompt: [
        "Each statement is shown without a label.",
        "Say whether it needs depth-first search, breadth-first search or a plain scan, name the pattern, and give the words that decided it.",
      ],
      statements: [
        {
          text: "A photo editor's magic wand selects the connected region of pixels that share the clicked pixel's colour.",
          answer: "Grid traversal: any fill, depth-first or breadth-first",
          subconcept: "dsa.grids.grid-flood-fill",
          why: '"Connected region" asks only what is joined to one cell, so any fill works, and depth-first is the shortest to write.',
        },
        {
          text: "A radar chart shows oil and clear sea. Report the number of islands of oil that cover more than five cells, counting cells that touch side to side as one slick.",
          answer: "Grid traversal: any fill, depth-first or breadth-first",
          subconcept: "dsa.grids.grid-flood-fill",
          why: '"Number of islands" is a count of components: scan every cell and start a fill from each unmarked one.',
        },
        {
          text: "On a flood map, low ground surrounded by high walls on every side stays dry when the sea rises, but low ground joined to the coast floods. Count the squares that stay dry.",
          answer: "Grid traversal from the border",
          subconcept: "dsa.grids.grid-flood-fill",
          why: '"Surrounded by" is about reaching the edge, so fill inward from the border and keep what is left.',
        },
        {
          text: "A rumour spreads each step from every person who knows it to the people beside them in an open-plan office. Several people start with it. How many desks have heard it after three steps?",
          answer: "Grid traversal: breadth-first search from every source",
          subconcept: "dsa.grids.grid-flood-fill",
          why: '"Spreads each step" from several people is breadth-first search with all of them in the queue at the start, one level per step.',
        },
        {
          text: "A cleaning robot moves one square a minute around the shelves. Find the minimum number of minutes it needs to reach its dock.",
          answer: "Grid traversal: breadth-first search",
          subconcept: "dsa.grids.grid-flood-fill",
          why: '"Minimum number of minutes" with one move per minute is a fewest-steps question, so breadth-first search.',
        },
        {
          text: "A grid of temperatures comes from a sensor array. Count how many cells read above 30 degrees.",
          answer: "Not a traversal: a plain scan with a counter",
          subconcept: "dsa.values-and-control-flow.loops-and-accumulators",
          why: '"Count how many" looks at each cell on its own, so a loop with a counter does it, DSA-B1.3. Nothing is joined to anything.',
        },
        {
          text: "A game piece may only move right or down across a board. Count the number of paths from the top-left corner that pass through the centre square.",
          answer: "Two-dimensional DP",
          subconcept: "dsa.dynamic-programming.grid-dp",
          why: '"Number of paths from the top-left" with "only move right or down" counts routes, and each square depends on the one above and the one to its left, DSA-M3.2.',
        },
        {
          text: "A scoreboard lights the bulbs of its square grid one a second, in spiral order from the top-left corner. Say which bulb lights last.",
          answer: "Matrix index manipulation",
          subconcept: "dsa.matrices.matrix-index-manipulation",
          why: '"Spiral order" visits every cell along a fixed route, so it is index bookkeeping with no search, DSA-D8.1.',
        },
        {
          text: "Say whether a word can be spelled by moving through the grid of letter tiles, side to side, using each tile at most once per word.",
          answer: "Backtracking on a grid",
          subconcept: "dsa.backtracking.subsets-and-combinations",
          why: '"Spelled by moving through the grid" must try a route, undo it and try another, so a cell is unmarked on the way back, DSA-M2.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "grid", type: "grid" },
      { id: "frontier", type: "sequence" },
    ],
    programs: [
      {
        id: "fill",
        code: py`
          def fill(plan, start):
              rows, cols = len(plan), len(plan[0])
              seen = {start}
              stack = [start]
              while stack:
                  r, c = stack.pop()
                  for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                      if 0 <= nr < rows and 0 <= nc < cols:
                          if plan[nr][nc] == "." and (nr, nc) not in seen:
                              seen.add((nr, nc))
                              stack.append((nr, nc))
              return len(seen)
        `,
        bind: [
          {
            type: "grid",
            expr: "[list(row) for row in plan]",
            pointers: [{ name: "cell", expr: "(r, c)" }],
            marks: '{cell: ("active" if cell in stack else "done") for cell in seen}',
          },
          { type: "sequence", arrays: [{ expr: "stack" }] },
        ],
      },
      {
        id: "spread",
        code: py`
          from collections import deque

          def spread(plan):
              rows, cols = len(plan), len(plan[0])
              dist = [[-1] * cols for _ in range(rows)]
              queue = deque()
              for r in range(rows):
                  for c in range(cols):
                      if plan[r][c] == "S":
                          dist[r][c] = 0
                          queue.append((r, c))
              while queue:
                  r, c = queue.popleft()
                  for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                      if 0 <= nr < rows and 0 <= nc < cols:
                          if plan[nr][nc] == "." and dist[nr][nc] == -1:
                              dist[nr][nc] = dist[r][c] + 1
                              queue.append((nr, nc))
              return dist
        `,
        bind: [
          {
            type: "grid",
            expr: '[["#" if plan[i][j] == "#" else dist[i][j] for j in range(cols)] for i in range(rows)]',
            pointers: [{ name: "cell", expr: "(r, c)" }],
          },
          { type: "sequence", arrays: [{ expr: "list(queue)" }] },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "Depth-first fill from (1, 1)",
        program: "fill",
        call: 'fill([".#..", "...#", "#.#."], (1, 1))',
        lines: "selected",
        steps: [
          {
            line: 4,
            caption: "Mark (1, 1) and put it on the stack.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: null,
                  },
                ],
                marks: [
                  {
                    cell: [1, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [[1, 1]],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take (1, 1) off the top of the stack.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "(2, 1) is open and unmarked: mark it and push it.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [[2, 1]],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "(1, 0) is open and unmarked: mark it and push it.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [1, 0],
                    mark: "active",
                  },
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [
                      [2, 1],
                      [1, 0],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "(1, 2) is open and unmarked: mark it and push it.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [1, 0],
                    mark: "active",
                  },
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [1, 2],
                    mark: "active",
                  },
                  {
                    cell: [2, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [
                      [2, 1],
                      [1, 0],
                      [1, 2],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take (1, 2) off the top of the stack.",
            ask: {
              kind: "choice",
              prompt: "Which cell comes off the stack now?",
              options: ["(2, 1)", "(1, 0)", "(1, 2)"],
              answer: "(1, 2)",
              check: {
                expr: "(r, c)",
                expected: "(1, 2)",
              },
            },
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 2],
                  },
                ],
                marks: [
                  {
                    cell: [1, 0],
                    mark: "active",
                  },
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [1, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [
                      [2, 1],
                      [1, 0],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "(0, 2) is open and unmarked: mark it and push it.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 2],
                    mark: "active",
                  },
                  {
                    cell: [1, 0],
                    mark: "active",
                  },
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [1, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [
                      [2, 1],
                      [1, 0],
                      [0, 2],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take (0, 2) off the top of the stack.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 2],
                    mark: "done",
                  },
                  {
                    cell: [1, 0],
                    mark: "active",
                  },
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [1, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [
                      [2, 1],
                      [1, 0],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "(0, 3) is open and unmarked: mark it and push it.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 2],
                    mark: "done",
                  },
                  {
                    cell: [0, 3],
                    mark: "active",
                  },
                  {
                    cell: [1, 0],
                    mark: "active",
                  },
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [1, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [
                      [2, 1],
                      [1, 0],
                      [0, 3],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take (0, 3) off the top of the stack.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 3],
                  },
                ],
                marks: [
                  {
                    cell: [0, 2],
                    mark: "done",
                  },
                  {
                    cell: [0, 3],
                    mark: "done",
                  },
                  {
                    cell: [1, 0],
                    mark: "active",
                  },
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [1, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [
                      [2, 1],
                      [1, 0],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take (1, 0) off the top of the stack.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 0],
                  },
                ],
                marks: [
                  {
                    cell: [0, 2],
                    mark: "done",
                  },
                  {
                    cell: [0, 3],
                    mark: "done",
                  },
                  {
                    cell: [1, 0],
                    mark: "done",
                  },
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [1, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [[2, 1]],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "(0, 0) is open and unmarked: mark it and push it.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 0],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "active",
                  },
                  {
                    cell: [0, 2],
                    mark: "done",
                  },
                  {
                    cell: [0, 3],
                    mark: "done",
                  },
                  {
                    cell: [1, 0],
                    mark: "done",
                  },
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [1, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [
                      [2, 1],
                      [0, 0],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take (0, 0) off the top of the stack.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 0],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 2],
                    mark: "done",
                  },
                  {
                    cell: [0, 3],
                    mark: "done",
                  },
                  {
                    cell: [1, 0],
                    mark: "done",
                  },
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [1, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "active",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [[2, 1]],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take (2, 1) off the top of the stack.",
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 1],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 2],
                    mark: "done",
                  },
                  {
                    cell: [0, 3],
                    mark: "done",
                  },
                  {
                    cell: [1, 0],
                    mark: "done",
                  },
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [1, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption:
              "The stack is empty: 7 cells are joined to (1, 1). (2, 3) is open but walled off, so it is never reached.",
            ask: {
              kind: "value",
              prompt: "How many cells does the fill reach?",
              answer: "7",
              check: {
                expr: "len(seen)",
                expected: "7",
              },
            },
            returns: 7,
            views: [
              {
                type: "grid",
                name: "plan",
                rows: [
                  [".", "#", ".", "."],
                  [".", ".", ".", "#"],
                  ["#", ".", "#", "."],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 1],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 2],
                    mark: "done",
                  },
                  {
                    cell: [0, 3],
                    mark: "done",
                  },
                  {
                    cell: [1, 0],
                    mark: "done",
                  },
                  {
                    cell: [1, 1],
                    mark: "done",
                  },
                  {
                    cell: [1, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Breadth-first spread from two sources",
        program: "spread",
        call: 'spread(["S..#", ".#..", "...S"])',
        lines: "selected",
        steps: [
          {
            line: 11,
            caption: "Source (0, 0) gets distance 0 and joins the queue.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, -1, -1, "#"],
                  [-1, "#", -1, -1],
                  [-1, -1, -1, -1],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 0],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [[0, 0]],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Source (2, 3) gets distance 0 and joins the queue.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, -1, -1, "#"],
                  [-1, "#", -1, -1],
                  [-1, -1, -1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 3],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [0, 0],
                      [2, 3],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take (0, 0) off the front of the queue. Its distance is 0.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, -1, -1, "#"],
                  [-1, "#", -1, -1],
                  [-1, -1, -1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 0],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [[2, 3]],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "(1, 0) gets distance 1 and joins the back of the queue.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, -1, -1, "#"],
                  [1, "#", -1, -1],
                  [-1, -1, -1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 0],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [2, 3],
                      [1, 0],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "(0, 1) gets distance 1 and joins the back of the queue.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, -1, "#"],
                  [1, "#", -1, -1],
                  [-1, -1, -1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 0],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [2, 3],
                      [1, 0],
                      [0, 1],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take (2, 3) off the front of the queue. Its distance is 0.",
            ask: {
              kind: "choice",
              prompt: "Which square comes off the queue now?",
              options: ["(2, 3)", "(1, 0)", "(0, 1)"],
              answer: "(2, 3)",
              check: {
                expr: "(r, c)",
                expected: "(2, 3)",
              },
            },
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, -1, "#"],
                  [1, "#", -1, -1],
                  [-1, -1, -1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 3],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [1, 0],
                      [0, 1],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "(1, 3) gets distance 1 and joins the back of the queue.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, -1, "#"],
                  [1, "#", -1, 1],
                  [-1, -1, -1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 3],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [1, 0],
                      [0, 1],
                      [1, 3],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "(2, 2) gets distance 1 and joins the back of the queue.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, -1, "#"],
                  [1, "#", -1, 1],
                  [-1, -1, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 3],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [1, 0],
                      [0, 1],
                      [1, 3],
                      [2, 2],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take (1, 0) off the front of the queue. Its distance is 1.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, -1, "#"],
                  [1, "#", -1, 1],
                  [-1, -1, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 0],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [0, 1],
                      [1, 3],
                      [2, 2],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "(2, 0) gets distance 2 and joins the back of the queue.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, -1, "#"],
                  [1, "#", -1, 1],
                  [2, -1, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 0],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [0, 1],
                      [1, 3],
                      [2, 2],
                      [2, 0],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take (0, 1) off the front of the queue. Its distance is 1.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, -1, "#"],
                  [1, "#", -1, 1],
                  [2, -1, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 1],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [1, 3],
                      [2, 2],
                      [2, 0],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "(0, 2) gets distance 2 and joins the back of the queue.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, 2, "#"],
                  [1, "#", -1, 1],
                  [2, -1, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 1],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [1, 3],
                      [2, 2],
                      [2, 0],
                      [0, 2],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take (1, 3) off the front of the queue. Its distance is 1.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, 2, "#"],
                  [1, "#", -1, 1],
                  [2, -1, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 3],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [2, 2],
                      [2, 0],
                      [0, 2],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "(1, 2) gets distance 2 and joins the back of the queue.",
            ask: {
              kind: "value",
              prompt: "What distance does (1, 2) get?",
              answer: "2",
              check: {
                expr: "dist[1][2]",
                expected: "2",
              },
            },
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, 2, "#"],
                  [1, "#", 2, 1],
                  [2, -1, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 3],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [2, 2],
                      [2, 0],
                      [0, 2],
                      [1, 2],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take (2, 2) off the front of the queue. Its distance is 1.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, 2, "#"],
                  [1, "#", 2, 1],
                  [2, -1, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 2],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [2, 0],
                      [0, 2],
                      [1, 2],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "(2, 1) gets distance 2 and joins the back of the queue.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, 2, "#"],
                  [1, "#", 2, 1],
                  [2, 2, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 2],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [2, 0],
                      [0, 2],
                      [1, 2],
                      [2, 1],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take (2, 0) off the front of the queue. Its distance is 2.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, 2, "#"],
                  [1, "#", 2, 1],
                  [2, 2, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 0],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [0, 2],
                      [1, 2],
                      [2, 1],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take (0, 2) off the front of the queue. Its distance is 2.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, 2, "#"],
                  [1, "#", 2, 1],
                  [2, 2, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 2],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [
                      [1, 2],
                      [2, 1],
                    ],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take (1, 2) off the front of the queue. Its distance is 2.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, 2, "#"],
                  [1, "#", 2, 1],
                  [2, 2, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 2],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [[2, 1]],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take (2, 1) off the front of the queue. Its distance is 2.",
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, 2, "#"],
                  [1, "#", 2, 1],
                  [2, 2, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 1],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 19,
            caption:
              "The queue is empty, and every open square holds its distance to the nearer source.",
            returns: [
              [0, 1, 2, -1],
              [1, -1, 2, 1],
              [2, 2, 1, 0],
            ],
            views: [
              {
                type: "grid",
                name: "dist",
                rows: [
                  [0, 1, 2, "#"],
                  [1, "#", 2, 1],
                  [2, 2, 1, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 1],
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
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
      number: 200,
      title: "Number of Islands",
      url: "https://leetcode.com/problems/number-of-islands/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A fill from every unvisited land cell, counting the fills.",
    },
    {
      order: 2,
      number: 130,
      title: "Surrounded Regions",
      url: "https://leetcode.com/problems/surrounded-regions/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Starting from the border and working inward.",
    },
    {
      order: 3,
      number: 994,
      title: "Rotting Oranges",
      url: "https://leetcode.com/problems/rotting-oranges/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "Breadth-first search from several sources at once, counting levels as minutes.",
    },
  ],

  defence: [
    '"Where do you mark a cell as visited, and what would happen one line later?"',
    '"Why depth-first search here and not breadth-first, or the other way round?"',
    '"What is the time and space complexity, and how deep can the recursion go on the largest input?"',
    '"Which cells start a search in your solution, and what changes if the grid has no such cell?"',
  ],
} satisfies SubconceptInput;
