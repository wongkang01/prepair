// DSA-D8.1 Matrix Index Manipulation.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.matrices.matrix-index-manipulation",
  code: "DSA-D8.1",
  track: "dsa",
  tier: "diamond",
  subtier: 2,
  pattern: "Matrices",
  name: "Matrix Index Manipulation",
  summary:
    "Walk, turn and update a matrix along a fixed route of indices, with no search: four shrinking boundaries for a spiral, a transpose and a reversal for a rotation, and in-cell markers when space is tight.",
  buildsOn: [
    "dsa.sequences.lists-and-tuples",
    "dsa.python-in-depth.memory-model-and-call-frames",
    "dsa.two-pointers.converging-pointers",
  ],
  followedBy: [],

  triggers: [
    "spiral order",
    "rotate the image in place",
    "set the whole row and column",
    "next state of every cell at once",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Some matrix questions need no search at all. The route through the cells is fixed, and the whole job is getting the indices right, so name every boundary and change one name at a time.",
      },
      {
        kind: "text",
        text: "A spiral keeps four boundaries: `top`, `bottom`, `left` and `right`. Walk one side, then move that side's boundary one step inward. Before each of the last two sides of a turn, check the boundaries again.",
      },
      {
        kind: "text",
        text: "Swapping `m[i][j]` with `m[j][i]` is a transpose: it mirrors a square matrix across the diagonal from top-left to bottom-right, so `[[1, 2], [3, 4]]` becomes `[[1, 3], [2, 4]]`. A quarter turn is a transpose followed by a reversal, and the choice of reversal sets the direction.",
      },
      {
        kind: "text",
        text: "To clear whole rows and columns with O(1) extra space, let the first row and first column hold the marks. They hold data too, so note before marking whether they need clearing themselves, and clear them last.",
      },
      {
        kind: "text",
        text: "When every cell must change at once, a cell cannot be overwritten while a neighbour still needs its old value. With states 0 and 1, store `old + 2 * new` in the cell, read neighbours with `% 2`, and finish with `// 2`.",
      },
    ],
    links: [
      {
        title: "Spiral Matrix",
        url: "https://www.hellointerview.com/learn/code/matrices/spiral-matrix",
      },
      {
        title: "Rotate Image",
        url: "https://www.hellointerview.com/learn/code/matrices/rotate-image",
      },
      {
        title: "Set Matrix Zeroes",
        url: "https://www.hellointerview.com/learn/code/matrices/set-matrix-zeroes",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "spiral",
        title: "Spiral boundaries",
        statement: "Walk a spiral with four boundaries that shrink after each side.",
        opening:
          '"Walk a table of 1 row and 26 columns in spiral order with four boundaries. Give the boundaries after each side, and say which side a guard has to stop and what it would repeat."',
        level4:
          '"The top side walks all 26 cells, and `top` becomes 1, so the boundaries are top 1, bottom 0, left 0, right 25. The right side has an empty range, from row 1 to row 0, and `right` becomes 24. The guard `top <= bottom`, 1 against 0, must stop the bottom side: without it, the walk would go back along row 0 from column 24 to column 0 and repeat 25 values. The left side passes its guard, 0 against 24, but its range from row 0 up to row 1 is empty, and `left` becomes 1. Each cell is written once, so the walk is O(rows x cols) time with O(1) space besides the output. A single column is the mirror case, where the guard on the left side matters."',
        belowLevel4:
          "The player walks the four sides without checking the boundaries between them, or shrinks a boundary before walking its side.",
        followUps: [
          {
            when: "The player says the guards are needed only on the last turn.",
            ask: '"Run your loop on one row of 5 cells. What do the bottom and left sides do on the first and only turn?"',
          },
        ],
      },
      {
        id: "transpose-reverse",
        title: "Transpose and reverse",
        statement: "Express a rotation as a transpose followed by a reversal.",
        opening:
          '"Turn a 7 by 7 board a quarter turn clockwise, in place. Give the two steps, and say where the value at (2, 5) ends up."',
        level4:
          '"First transpose: swap `m[i][j]` with `m[j][i]` for every `j` above `i`, so each pair is swapped once. Then reverse each row. A cell at (i, j) goes to (j, i) and then to (j, n - 1 - i), so (2, 5) ends at (5, 4). That is n(n - 1) / 2 = 21 swaps for the transpose and 3 per row, 21 in all, for the reversals: O(n squared) time and O(1) extra space. Reversing the order of the rows instead of each row gives the anticlockwise turn. A board that is not square cannot turn in place, because its shape changes, so then I build a new one with `zip`."',
        belowLevel4:
          "The player copies the board into a new one, or transposes with `j` over the whole row so every pair is swapped twice.",
      },
      {
        id: "marker-row",
        title: "Markers in row and column 0",
        statement: "Use the first row and column as markers to get O(1) extra space.",
        opening:
          '"A 9 by 14 sheet must have every row and every column that holds a zero set to zero, with O(1) extra space. Where do you record which rows and columns to clear, and what else must you keep?"',
        level4:
          '"In the sheet itself: a zero at (r, c) sets (r, 0) and (0, c) to zero, so the first column marks rows and the first row marks columns. That overwrites the first row and column, so before marking I keep two booleans: does the first row hold a zero of its own, and does the first column? Then I clear the inner cells from the marks, and only at the end the first row and column from the two booleans. Clearing the first row earlier would mark every column and wipe the sheet. Sets of rows and columns would cost O(rows + cols) space; this costs O(1), with O(rows x cols) time for two passes."',
        belowLevel4:
          "The player keeps two sets and cannot say how to drop them, or uses the first row as markers without saving whether it held a zero.",
      },
      {
        id: "encode-state",
        title: "Old and new in one cell",
        statement: "Encode the old and new state in one cell when all cells must update together.",
        opening:
          '"Every cell of an 8 by 11 board of 0s and 1s takes the majority state of its four neighbours, all at the same moment. How do you update it in place?"',
        level4:
          '"If I write new states as I go, cells later in the scan read neighbours that have already changed. So each cell holds both: the old state is the value mod 2, and I add 2 times the new state. The first pass reads only `% 2` from the neighbours and adds the new state; the second pass divides every cell by 2. That is O(rows x cols) time and O(1) extra space, against a full copy of the board, which is simpler but costs O(rows x cols) extra. A cell with two neighbours on and two off has no majority, so the rule must say what a tie does, such as keep the old state."',
        belowLevel4:
          "The player updates in place without noticing that later cells read new values, or reaches for a copy and cannot do without one.",
      },
    ],
  },

  drills: [
    {
      id: "spiral-boundaries",
      type: "trace",
      title: "spiral_fill(4, 3) and its boundaries",
      subskills: ["spiral"],
      prompt: [
        "`spiral_fill` numbers the cells of an empty table from 1, walking in a spiral from the top-left corner.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def spiral_fill(rows, cols):
            grid = [[0] * cols for _ in range(rows)]
            top, bottom, left, right = 0, rows - 1, 0, cols - 1
            n = 1
            while top <= bottom and left <= right:
                for c in range(left, right + 1):
                    grid[top][c] = n
                    n += 1
                top += 1
                for r in range(top, bottom + 1):
                    grid[r][right] = n
                    n += 1
                right -= 1
                if top <= bottom:
                    for c in range(right, left - 1, -1):
                        grid[bottom][c] = n
                        n += 1
                    bottom -= 1
                if left <= right:
                    for r in range(bottom, top - 1, -1):
                        grid[r][left] = n
                        n += 1
                    left += 1
            return grid

        for row in spiral_fill(4, 3):
            print(row)
      `,
      checkpoints: [
        {
          question: "Give `(top, bottom, left, right)` each time line 9 has moved `top`.",
          answer: "`(1, 3, 0, 2)`, then `(2, 2, 1, 1)`.",
          check: {
            kind: "value",
            expr: "(top, bottom, left, right)",
            expected: "[(1, 3, 0, 2), (2, 2, 1, 1)]",
            at: { line: 9, moment: "after", hit: "all" },
          },
        },
        {
          question:
            "Give `(top, bottom, left, right)` after the right side, each time line 14 is reached.",
          answer: "`(1, 3, 0, 1)`, then `(2, 2, 1, 0)`.",
          check: {
            kind: "value",
            expr: "(top, bottom, left, right)",
            expected: "[(1, 3, 0, 1), (2, 2, 1, 0)]",
            at: { line: 14, hit: "all" },
          },
        },
        {
          question: "Give `(top, bottom, left, right)` after the left side of the first turn.",
          answer: "`(1, 2, 1, 1)`.",
          check: {
            kind: "value",
            expr: "(top, bottom, left, right)",
            expected: "(1, 2, 1, 1)",
            at: { line: 23, moment: "after" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[1, 2, 3]`, `[10, 11, 4]`, `[9, 12, 5]` and `[8, 7, 6]`, one per line.",
          check: { kind: "stdout", expected: "[1, 2, 3]\n[10, 11, 4]\n[9, 12, 5]\n[8, 7, 6]\n" },
        },
        {
          question: "How many times does line 16 run?",
          answer:
            "2, both on the first turn. On the second turn the guard passes, but `right` is already left of `left`, so the range is empty.",
          check: { kind: "runs", line: 16, expected: 2 },
        },
        {
          question: "How many turns does the `while` loop make?",
          answer: "2: line 9 runs once per turn.",
          check: { kind: "runs", line: 9, expected: 2 },
        },
        {
          question: "On the second turn, why does the left side not run?",
          answer:
            "The right side moved `right` to 0, which is left of `left` at 1, so no column remains and the guard on line 19 is false.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "missing-guard",
      type: "predict",
      title: "A spiral with no guards",
      subskills: ["spiral"],
      prompt: [
        "This `spiral_fill` walks all four sides on every turn, with no check between them. It also returns how many writes it made.",
        "Give the output without running the code.",
      ],
      program: py`
        def spiral_fill(rows, cols):
            grid = [[0] * cols for _ in range(rows)]
            top, bottom, left, right = 0, rows - 1, 0, cols - 1
            n = 1
            while top <= bottom and left <= right:
                for c in range(left, right + 1):
                    grid[top][c] = n
                    n += 1
                top += 1
                for r in range(top, bottom + 1):
                    grid[r][right] = n
                    n += 1
                right -= 1
                for c in range(right, left - 1, -1):
                    grid[bottom][c] = n
                    n += 1
                bottom -= 1
                for r in range(bottom, top - 1, -1):
                    grid[r][left] = n
                    n += 1
                left += 1
            return grid, n - 1

        grid, writes = spiral_fill(3, 5)
        for row in grid:
            print(row)
        print(writes)
      `,
      expected: {
        kind: "prints",
        stdout: "[1, 2, 3, 4, 5]\n[12, 17, 16, 15, 6]\n[11, 10, 9, 8, 7]\n17\n",
      },
      explanation: [
        "The first turn walks the outer ring, 1 to 12. The second turn starts with top 1, bottom 1, left 1 and right 3, a single row: the top side writes 13, 14 and 15.",
        "`top` becomes 2, so the right side's range is empty, and `right` becomes 2. But the bottom side runs anyway, along row 1, the row just written, and overwrites 14 and 13 with 16 and 17.",
        "15 cells took 17 writes. A guard of `top <= bottom` before the bottom side stops it.",
      ],
    },
    {
      id: "left-side",
      type: "implement",
      title: "left_side(m, top, bottom, left, right)",
      subskills: ["spiral"],
      prompt: [
        "In a spiral walk, the left side comes last in each turn. By then the top, right and bottom sides have been walked, and `top`, `right` and `bottom` have each moved one step inward.",
        "Write `left_side(m, top, bottom, left, right)`, which returns the values of column `left` from row `bottom` up to row `top`, both included, or `[]` when no column is left to walk.",
      ],
      starter: py`
        def left_side(m, top, bottom, left, right):
            pass
      `,
      tests: [
        {
          call: "left_side([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], 1, 1, 0, 2)",
          expected: "[5]",
        },
        {
          call: "left_side([[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]], 1, 2, 0, 1)",
          expected: "[7, 4]",
        },
        {
          call: "left_side([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]], 1, 2, 0, 2)",
          expected: "[9, 5]",
        },
        {
          call: "left_side([[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]], 2, 1, 1, 0)",
          expected: "[]",
        },
        { call: "left_side([[1], [2], [3], [4], [5]], 1, 3, 0, -1)", expected: "[]" },
      ],
      reference: py`
        def left_side(m, top, bottom, left, right):
            if left > right:
                return []
            out = []
            for r in range(bottom, top - 1, -1):
                out.append(m[r][left])
            return out
      `,
      wrong: [
        {
          why: "Has no guard, so on a single column it walks back up the column the right side has just walked.",
          code: py`
            def left_side(m, top, bottom, left, right):
                out = []
                for r in range(bottom, top - 1, -1):
                    out.append(m[r][left])
                return out
          `,
        },
        {
          why: "Stops the range at `top` instead of `top - 1`, so the cell in row `top` is left out.",
          code: py`
            def left_side(m, top, bottom, left, right):
                if left > right:
                    return []
                out = []
                for r in range(bottom, top, -1):
                    out.append(m[r][left])
                return out
          `,
        },
        {
          why: "Walks down from `top` instead of up from `bottom`, so the values come out in the wrong order.",
          code: py`
            def left_side(m, top, bottom, left, right):
                if left > right:
                    return []
                out = []
                for r in range(top, bottom + 1):
                    out.append(m[r][left])
                return out
          `,
        },
        {
          why: "Guards on `top > bottom` instead of on the columns, which misses the case where the columns have run out.",
          code: py`
            def left_side(m, top, bottom, left, right):
                if top > bottom:
                    return []
                out = []
                for r in range(bottom, top - 1, -1):
                    out.append(m[r][left])
                return out
          `,
        },
      ],
    },
    {
      id: "transpose-alone",
      type: "predict",
      title: "A transpose on its own",
      subskills: ["transpose-reverse"],
      prompt: [
        "The program swaps `m[i][j]` with `m[j][i]` for every pair above the diagonal.",
        "Give the output without running the code.",
      ],
      program: py`
        m = [[11, 12, 13],
             [21, 22, 23],
             [31, 32, 33]]
        n = len(m)
        for i in range(n):
            for j in range(i + 1, n):
                m[i][j], m[j][i] = m[j][i], m[i][j]
        for row in m:
            print(row)
      `,
      expected: { kind: "prints", stdout: "[11, 21, 31]\n[12, 22, 32]\n[13, 23, 33]\n" },
      explanation: [
        "Each value moves from (i, j) to (j, i), so the rows become the columns. The diagonal 11, 22, 33 stays where it is.",
        "That is a mirror across the diagonal, not a turn: the top-left value is still top-left, and a quarter turn would move it to another corner.",
      ],
      followUps: [
        {
          question:
            "Add one statement before the printing loop, by replacing line 8, so that the program prints the board turned a quarter turn anticlockwise.",
          line: 8,
          replacement: "m.reverse()\nfor row in m:",
          expected: { kind: "prints", stdout: "[13, 23, 33]\n[12, 22, 32]\n[11, 21, 31]\n" },
        },
      ],
    },
    {
      id: "double-swap",
      type: "predict",
      title: "A transpose over every pair",
      subskills: ["transpose-reverse"],
      prompt: [
        "This transpose lets `j` run over the whole row and counts its swaps.",
        "Give the output without running the code.",
      ],
      program: py`
        m = [[5, 1, 8],
             [2, 9, 4],
             [7, 3, 6]]
        swaps = 0
        for i in range(3):
            for j in range(3):
                m[i][j], m[j][i] = m[j][i], m[i][j]
                swaps += 1
        print(m)
        print(swaps)
      `,
      expected: { kind: "prints", stdout: "[[5, 1, 8], [2, 9, 4], [7, 3, 6]]\n9\n" },
      explanation: [
        "Every pair off the diagonal is swapped twice: once when `(i, j)` is `(0, 1)` and again at `(1, 0)`, which puts the values back. The three diagonal swaps change nothing.",
        "So the matrix is unchanged after 9 swaps, where 3 were enough.",
      ],
      followUps: [
        {
          question:
            "Change one line so that the program transposes the matrix with the fewest swaps, printing `3` as the last line.",
          line: 6,
          replacement: "for j in range(i + 1, 3):",
          expected: { kind: "prints", stdout: "[[5, 2, 7], [1, 9, 3], [8, 4, 6]]\n3\n" },
        },
      ],
    },
    {
      id: "turn-left",
      type: "trace",
      title: "turn_left on a 4 by 4 board",
      subskills: ["transpose-reverse"],
      prompt: [
        "`turn_left` turns a square board a quarter turn anticlockwise, in place: a transpose, then a reversal of the order of the rows with two pointers.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def turn_left(m):
            n = len(m)
            for i in range(n):
                for j in range(i + 1, n):
                    m[i][j], m[j][i] = m[j][i], m[i][j]
            top, bottom = 0, n - 1
            while top < bottom:
                m[top], m[bottom] = m[bottom], m[top]
                top += 1
                bottom -= 1

        board = [[1, 2, 3, 4],
                 [5, 6, 7, 8],
                 [9, 10, 11, 12],
                 [13, 14, 15, 16]]
        turn_left(board)
        for row in board:
            print(row)
      `,
      checkpoints: [
        {
          question: "What is `m` once the transpose is done?",
          answer: "`[[1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15], [4, 8, 12, 16]]`",
          check: {
            kind: "value",
            expr: "m",
            expected: "[[1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15], [4, 8, 12, 16]]",
            at: { line: 6 },
          },
        },
        {
          question: "How many times does the swap on line 5 run?",
          answer: "6: 3 + 2 + 1 + 0, one for each pair above the diagonal.",
          check: { kind: "runs", line: 5, expected: 6 },
        },
        {
          question: "How many times does the row swap on line 8 run?",
          answer: "2: rows 0 and 3, then rows 1 and 2.",
          check: { kind: "runs", line: 8, expected: 2 },
        },
        {
          question: "What is printed?",
          answer: "`[4, 8, 12, 16]`, `[3, 7, 11, 15]`, `[2, 6, 10, 14]` and `[1, 5, 9, 13]`.",
          check: {
            kind: "stdout",
            expected: "[4, 8, 12, 16]\n[3, 7, 11, 15]\n[2, 6, 10, 14]\n[1, 5, 9, 13]\n",
          },
        },
        {
          question:
            "For an n by n board, how many swaps does each step make, and what are the time and the extra space?",
          answer:
            "The transpose makes n(n - 1) / 2 swaps and the row reversal n // 2. Every cell is touched a fixed number of times, so the time is O(n squared), and the only extra space is a few indices, O(1).",
          check: { kind: "judged" },
        },
        {
          question: "The row swap on line 8 swaps whole rows. Why is that O(1) and not O(n)?",
          answer:
            "`m[top]` and `m[bottom]` are references to row lists, so the swap exchanges two references in the outer list. No value inside the rows is copied.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "not-square",
      type: "predict",
      title: "Transposing a 2 by 3 table in place",
      subskills: ["transpose-reverse"],
      prompt: [
        "The same in-place transpose runs on a table that is not square. `zip(*t)` passes the rows of `t` to `zip` as separate arguments, so it yields the columns as tuples.",
        "Give the output without running the code.",
      ],
      program: py`
        t = [[1, 2, 3],
             [4, 5, 6]]
        n = len(t)
        for i in range(n):
            for j in range(i + 1, n):
                t[i][j], t[j][i] = t[j][i], t[i][j]
        print(t)
        print([list(col) for col in zip(*[[1, 2, 3], [4, 5, 6]])])
      `,
      expected: { kind: "prints", stdout: "[[1, 4, 3], [2, 5, 6]]\n[[1, 4], [2, 5], [3, 6]]\n" },
      explanation: [
        "`n` is 2, the number of rows, so only the pair (0, 1) and (1, 0) is swapped. Column 2 is never touched and the shape stays 2 by 3, which is not a transpose.",
        "A 2 by 3 table transposes to 3 by 2, so the shape must change, and that cannot happen in place. `zip` builds the new table from the columns.",
      ],
    },
    {
      id: "clear-faults",
      type: "trace",
      title: "Clearing faulty rows and columns",
      subskills: ["marker-row"],
      prompt: [
        "A 0 in a sensor sheet marks a fault. `clear_faults` sets the whole row and column of every fault to 0, using the first row and column of the sheet as markers.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def clear_faults(m):
            rows, cols = len(m), len(m[0])
            first_row = 0 in m[0]
            first_col = any(m[r][0] == 0 for r in range(rows))
            for r in range(1, rows):
                for c in range(1, cols):
                    if m[r][c] == 0:
                        m[r][0] = 0
                        m[0][c] = 0
            for r in range(1, rows):
                for c in range(1, cols):
                    if m[r][0] == 0 or m[0][c] == 0:
                        m[r][c] = 0
            if first_row:
                for c in range(cols):
                    m[0][c] = 0
            if first_col:
                for r in range(rows):
                    m[r][0] = 0

        sheet = [[4, 7, 2, 9, 5],
                 [6, 0, 5, 1, 3],
                 [0, 8, 7, 6, 2],
                 [1, 2, 6, 3, 4]]
        clear_faults(sheet)
        for row in sheet:
            print(row)
      `,
      checkpoints: [
        {
          question: "What are `first_row` and `first_col` before any marking?",
          answer:
            "`False` and `True`: the first row has no 0, and the first column has one, in row 2.",
          check: {
            kind: "value",
            expr: "(first_row, first_col)",
            expected: "(False, True)",
            at: { line: 5, hit: 1 },
          },
        },
        {
          question: "What is `m` after the marking pass, when line 10 is first reached?",
          answer:
            "`[[4, 0, 2, 9, 5], [0, 0, 5, 1, 3], [0, 8, 7, 6, 2], [1, 2, 6, 3, 4]]`: the fault at (1, 1) marked row 1 and column 1.",
          check: {
            kind: "value",
            expr: "m",
            expected: "[[4, 0, 2, 9, 5], [0, 0, 5, 1, 3], [0, 8, 7, 6, 2], [1, 2, 6, 3, 4]]",
            at: { line: 10, hit: 1 },
          },
        },
        {
          question: "How many times does line 13 run?",
          answer:
            "9: the 4 inner cells of row 1 and the 4 of row 2, which are marked rows, and (3, 1), which is in a marked column.",
          check: { kind: "runs", line: 13, expected: 9 },
        },
        {
          question: "What is printed?",
          answer: "`[0, 0, 2, 9, 5]`, `[0, 0, 0, 0, 0]`, `[0, 0, 0, 0, 0]` and `[0, 0, 6, 3, 4]`.",
          check: {
            kind: "stdout",
            expected: "[0, 0, 2, 9, 5]\n[0, 0, 0, 0, 0]\n[0, 0, 0, 0, 0]\n[0, 0, 6, 3, 4]\n",
          },
        },
        {
          question:
            "The fault at (2, 0) never goes through lines 8 and 9. How does row 2 still get cleared?",
          answer:
            "It sits in the first column, which is where row 2's marker lives, so `m[2][0]` is already 0 and the second pass clears the row from it.",
          check: { kind: "judged" },
        },
        {
          question:
            "Why must `first_col` be worked out before the marking pass, and what would two sets of rows and columns cost instead?",
          answer:
            "The marking pass writes 0s into the first column, so afterwards nobody can tell a real fault there from a marker. Sets would cost O(rows + cols) extra space; the markers cost O(1).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "markers-first",
      type: "predict",
      title: "Clearing the marker row too early",
      subskills: ["marker-row"],
      prompt: [
        "This version clears the first row and column before the inner cells.",
        "Give the output without running the code.",
      ],
      program: py`
        def clear_faults(m):
            rows, cols = len(m), len(m[0])
            first_row = 0 in m[0]
            first_col = any(m[r][0] == 0 for r in range(rows))
            for r in range(1, rows):
                for c in range(1, cols):
                    if m[r][c] == 0:
                        m[r][0] = 0
                        m[0][c] = 0
            if first_row:
                for c in range(cols):
                    m[0][c] = 0
            if first_col:
                for r in range(rows):
                    m[r][0] = 0
            for r in range(1, rows):
                for c in range(1, cols):
                    if m[r][0] == 0 or m[0][c] == 0:
                        m[r][c] = 0

        sheet = [[3, 0, 5],
                 [4, 6, 7],
                 [8, 9, 2]]
        clear_faults(sheet)
        print(sheet)
      `,
      expected: { kind: "prints", stdout: "[[0, 0, 0], [4, 0, 0], [8, 0, 0]]\n" },
      explanation: [
        "The first row has a 0 of its own, so it is cleared to `[0, 0, 0]` before the inner pass.",
        "Now every column has a 0 marker in row 0, so the inner pass clears every inner cell. Only the first column, which nothing marked, keeps 4 and 8.",
        "The right result is `[[0, 0, 0], [4, 0, 7], [8, 0, 2]]`: clear the markers' own row and column last.",
      ],
    },
    {
      id: "naive-tick",
      type: "predict",
      title: "Updating lamps in place",
      subskills: ["encode-state"],
      prompt: [
        "A lamp is on in the next tick when exactly one of its four neighbours is on now. `tick_in_place` writes each new state as soon as it is worked out; `tick_copy` reads from a copy.",
        "Give the output without running the code.",
      ],
      program: py`
        def lit_around(b, r, c):
            lit = 0
            for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                if 0 <= nr < len(b) and 0 <= nc < len(b[0]):
                    lit += b[nr][nc]
            return lit

        def tick_in_place(b):
            for r in range(len(b)):
                for c in range(len(b[0])):
                    b[r][c] = 1 if lit_around(b, r, c) == 1 else 0

        def tick_copy(b):
            old = [row[:] for row in b]
            for r in range(len(b)):
                for c in range(len(b[0])):
                    b[r][c] = 1 if lit_around(old, r, c) == 1 else 0

        a = [[0, 1, 0, 0], [0, 0, 0, 1]]
        b = [[0, 1, 0, 0], [0, 0, 0, 1]]
        tick_in_place(a)
        tick_copy(b)
        print(a)
        print(b)
      `,
      expected: {
        kind: "prints",
        stdout: "[[1, 1, 1, 0], [1, 0, 0, 0]]\n[[1, 0, 1, 1], [0, 1, 1, 0]]\n",
      },
      explanation: [
        "`tick_copy` is the intended rule: every lamp reads the board as it was.",
        "`tick_in_place` turns (0, 0) on, because its one lit neighbour is (0, 1). Then (0, 1) reads the new (0, 0) as on, counts one lit neighbour and stays on, though on the old board it had none. From there each cell reads a mix of old and new values.",
      ],
    },
    {
      id: "lamp-tick",
      type: "trace",
      title: "tick with old and new in one cell",
      subskills: ["encode-state"],
      prompt: [
        "Each cell in `board` is a lamp (`1` on, `0` off) updated simultaneously from its four-way neighbours in place. Each cell keeps its old state as the value mod 2 and gets 2 added when its new state is on.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def tick(board):
            rows, cols = len(board), len(board[0])
            for r in range(rows):
                for c in range(cols):
                    lit = 0
                    for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                        if 0 <= nr < rows and 0 <= nc < cols:
                            lit += board[nr][nc] % 2
                    if lit == 1:
                        board[r][c] += 2
            for r in range(rows):
                for c in range(cols):
                    board[r][c] //= 2

        board = [[1, 0, 0],
                 [0, 0, 1],
                 [0, 1, 0]]
        tick(board)
        print(board)
      `,
      checkpoints: [
        {
          question: "What is `board` when the second pass starts, at line 11?",
          answer: "`[[1, 2, 2], [2, 0, 1], [2, 1, 0]]`",
          check: {
            kind: "value",
            expr: "board",
            expected: "[[1, 2, 2], [2, 0, 1], [2, 1, 0]]",
            at: { line: 11, hit: 1 },
          },
        },
        {
          question: "How many lit neighbours does (1, 1) count?",
          answer: "2: (1, 2) and (2, 1). So it stays off.",
          check: {
            kind: "value",
            expr: "lit",
            expected: "2",
            at: { line: 9, when: "(r, c) == (1, 1)" },
          },
        },
        {
          question:
            "When (1, 0) counts its neighbours, (0, 0) has already had its turn. What does `board[0][0] % 2` give then?",
          answer:
            "1. (0, 0) had no lit neighbour, so nothing was added and it still holds 1, which says on now and off next tick.",
          check: {
            kind: "value",
            expr: "board[0][0] % 2",
            expected: "1",
            at: { line: 9, when: "(r, c) == (1, 0)" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[[0, 1, 1], [1, 0, 0], [1, 0, 0]]`",
          check: { kind: "stdout", expected: "[[0, 1, 1], [1, 0, 0], [1, 0, 0]]\n" },
        },
        {
          question: "What would go wrong if line 8 read `board[nr][nc]` without `% 2`?",
          answer:
            "A neighbour already worked out may hold 2 or 3, so it would count as 2 or 3 lit lamps instead of its old 0 or 1, and the count would be wrong.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "plant-step",
      type: "implement",
      title: "step(field) in place",
      subskills: ["encode-state"],
      prompt: [
        "A field is a grid of plots, 1 for a plant and 0 for bare earth. In one step, bare earth gets a plant when at least two of its four neighbours hold one, and a plant dies when none of its four neighbours holds one. Every plot changes at the same moment.",
        "Write `step(field)`, which updates `field` in place and returns `None`. Aim for O(1) extra space: keep the old and the new state in each cell. The tests cannot check the space, but they do check the result.",
      ],
      starter: py`
        def step(field):
            pass
      `,
      tests: [
        {
          setup: "field = [[1, 0, 1], [0, 0, 0], [0, 1, 0]]\nout = step(field)",
          call: "out is None and field == [[0, 1, 0], [0, 0, 0], [0, 0, 0]]",
          expected: "True",
        },
        {
          setup: "field = [[0, 1], [1, 0]]\nout = step(field)",
          call: "field",
          expected: "[[1, 0], [0, 1]]",
        },
        {
          setup: "field = [[0, 1, 0], [1, 0, 0], [0, 0, 0]]\nstep(field)",
          call: "field",
          expected: "[[1, 0, 0], [0, 1, 0], [0, 0, 0]]",
        },
        { setup: "field = [[1]]\nstep(field)", call: "field", expected: "[[0]]" },
        {
          setup: "field = [[1, 1], [0, 0]]\nstep(field)",
          call: "field",
          expected: "[[1, 1], [0, 0]]",
        },
      ],
      reference: py`
        def step(field):
            rows, cols = len(field), len(field[0])
            for r in range(rows):
                for c in range(cols):
                    near = 0
                    for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                        if 0 <= nr < rows and 0 <= nc < cols:
                            near += field[nr][nc] % 2
                    new = field[r][c]
                    if field[r][c] == 0 and near >= 2:
                        new = 1
                    if field[r][c] == 1 and near == 0:
                        new = 0
                    field[r][c] += 2 * new
            for r in range(rows):
                for c in range(cols):
                    field[r][c] //= 2
      `,
      alsoAccepted: [
        py`
          def step(field):
              old = [row[:] for row in field]
              rows, cols = len(field), len(field[0])
              for r in range(rows):
                  for c in range(cols):
                      near = 0
                      for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                          if 0 <= nr < rows and 0 <= nc < cols:
                              near += old[nr][nc]
                      if old[r][c] == 0 and near >= 2:
                          field[r][c] = 1
                      elif old[r][c] == 1 and near == 0:
                          field[r][c] = 0
        `,
      ],
      wrong: [
        {
          why: "Writes each new state straight into the field, so plots later in the scan read neighbours that have already changed.",
          code: py`
            def step(field):
                rows, cols = len(field), len(field[0])
                for r in range(rows):
                    for c in range(cols):
                        near = 0
                        for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                            if 0 <= nr < rows and 0 <= nc < cols:
                                near += field[nr][nc]
                        if field[r][c] == 0 and near >= 2:
                            field[r][c] = 1
                        elif field[r][c] == 1 and near == 0:
                            field[r][c] = 0
          `,
        },
        {
          why: "Encodes both states but reads neighbours without `% 2`, so a neighbour already worked out counts as 2 or 3.",
          code: py`
            def step(field):
                rows, cols = len(field), len(field[0])
                for r in range(rows):
                    for c in range(cols):
                        near = 0
                        for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                            if 0 <= nr < rows and 0 <= nc < cols:
                                near += field[nr][nc]
                        new = field[r][c] % 2
                        if field[r][c] % 2 == 0 and near >= 2:
                            new = 1
                        if field[r][c] % 2 == 1 and near == 0:
                            new = 0
                        field[r][c] += 2 * new
                for r in range(rows):
                    for c in range(cols):
                        field[r][c] //= 2
          `,
        },
        {
          why: "Works out the new states but never runs the second pass, so the field is left holding the encoded values.",
          code: py`
            def step(field):
                rows, cols = len(field), len(field[0])
                for r in range(rows):
                    for c in range(cols):
                        near = 0
                        for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                            if 0 <= nr < rows and 0 <= nc < cols:
                                near += field[nr][nc] % 2
                        new = field[r][c]
                        if field[r][c] == 0 and near >= 2:
                            new = 1
                        if field[r][c] == 1 and near == 0:
                            new = 0
                        field[r][c] += 2 * new
          `,
        },
      ],
    },
    {
      id: "sign-hung-wrong",
      type: "scenario",
      title: "A sign hung the wrong way",
      subskills: ["transpose-reverse"],
      prompt: [
        "An electronic sign was screwed to the wall after being spun by 180 degrees, half a turn. `board` holds the characters it shows, as a list of rows that all have the same length. It has at least one row and one column, and it need not be square.",
        'Write `right_way_up(board)`, which spins the picture by 180 degrees so that people can read it. It is a turn, not a mirror image: a sheet of paper turned the same way would show the same thing. Change `board` itself, because the sign keeps reading that list, and return `None`. For example, a sign with the single row `["T", "O", "P"]` becomes `["P", "O", "T"]`.',
      ],
      starter: py`
        def right_way_up(board):
            pass
      `,
      tests: [
        {
          setup: py`
            board = [["a", "b", "c"], ["d", "e", "f"]]
            out = right_way_up(board)
          `,
          call: "(out, board)",
          expected: '(None, [["f", "e", "d"], ["c", "b", "a"]])',
        },
        {
          setup: py`
            board = [[1, 2], [3, 4]]
            right_way_up(board)
          `,
          call: "board",
          expected: "[[4, 3], [2, 1]]",
        },
        {
          setup: py`
            board = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
            right_way_up(board)
          `,
          call: "board",
          expected: "[[9, 8, 7], [6, 5, 4], [3, 2, 1]]",
        },
        {
          setup: py`
            board = [["x"], ["y"], ["z"], ["w"]]
            right_way_up(board)
          `,
          call: "board",
          expected: '[["w"], ["z"], ["y"], ["x"]]',
        },
        {
          setup: py`
            board = [["T", "O", "P"]]
            right_way_up(board)
          `,
          call: "board",
          expected: '[["P", "O", "T"]]',
        },
        {
          setup: py`
            board = [["q"]]
            right_way_up(board)
          `,
          call: "board",
          expected: '[["q"]]',
        },
      ],
      reference: py`
        def right_way_up(board):
            board.reverse()
            for row in board:
                row.reverse()
      `,
      alsoAccepted: [
        py`
          def right_way_up(board):
              board[:] = [row[::-1] for row in board[::-1]]
        `,
        py`
          def right_way_up(board):
              rows, cols = len(board), len(board[0])
              cells = rows * cols
              for i in range(cells // 2):
                  j = cells - 1 - i
                  a, b = divmod(i, cols)
                  c, d = divmod(j, cols)
                  board[a][b], board[c][d] = board[c][d], board[a][b]
        `,
        py`
          def right_way_up(board):
              old = [row[:] for row in board]
              rows, cols = len(board), len(board[0])
              for r in range(rows):
                  for c in range(cols):
                      board[r][c] = old[rows - 1 - r][cols - 1 - c]
        `,
      ],
      wrong: [
        {
          why: "Reverses the order of the rows only, which is a mirror image: the bottom row moves to the top but still reads forwards.",
          code: py`
            def right_way_up(board):
                board.reverse()
          `,
        },
        {
          why: "Reverses each row only, so the top row stays at the top.",
          code: py`
            def right_way_up(board):
                for row in board:
                    row.reverse()
          `,
        },
        {
          why: "Makes a quarter turn, a transpose and a reversal, so a board of 2 rows and 3 columns comes out with 3 rows and 2 columns.",
          code: py`
            def right_way_up(board):
                board[:] = [list(col)[::-1] for col in zip(*board)]
          `,
        },
        {
          why: "Builds the turned board under the same name, so the caller's list never changes.",
          code: py`
            def right_way_up(board):
                board = [row[::-1] for row in board[::-1]]
          `,
        },
        {
          why: "Swaps every cell with its partner on a walk over the whole board, so each pair is swapped twice and nothing moves.",
          code: py`
            def right_way_up(board):
                rows, cols = len(board), len(board[0])
                for r in range(rows):
                    for c in range(cols):
                        other = board[rows - 1 - r][cols - 1 - c]
                        board[rows - 1 - r][cols - 1 - c] = board[r][c]
                        board[r][c] = other
          `,
        },
        {
          why: "Swaps only the top half with the bottom half, so with an odd number of rows the middle row is left as it was.",
          code: py`
            def right_way_up(board):
                rows, cols = len(board), len(board[0])
                for r in range(rows // 2):
                    for c in range(cols):
                        other = board[rows - 1 - r][cols - 1 - c]
                        board[rows - 1 - r][cols - 1 - c] = board[r][c]
                        board[r][c] = other
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "matrix", type: "grid" }],
    programs: [
      {
        id: "spiral-fill",
        code: py`
          def spiral_fill(rows, cols):
              grid = [[0] * cols for _ in range(rows)]
              top, bottom, left, right = 0, rows - 1, 0, cols - 1
              n = 1
              while top <= bottom and left <= right:
                  for c in range(left, right + 1):
                      grid[top][c] = n
                      n += 1
                  top += 1
                  for r in range(top, bottom + 1):
                      grid[r][right] = n
                      n += 1
                  right -= 1
                  if top <= bottom:
                      for c in range(right, left - 1, -1):
                          grid[bottom][c] = n
                          n += 1
                      bottom -= 1
                  if left <= right:
                      for r in range(bottom, top - 1, -1):
                          grid[r][left] = n
                          n += 1
                      left += 1
              return grid
        `,
        bind: [
          {
            type: "grid",
            expr: "grid",
            pointers: [
              { name: "top-left", expr: "(top, left)" },
              { name: "bottom-right", expr: "(bottom, right)" },
            ],
            marks:
              '{(i, j): ("active" if grid[i][j] == n else "done") for i in range(len(grid)) for j in range(len(grid[0])) if grid[i][j]}',
          },
        ],
      },
      {
        id: "transpose",
        code: py`
          def transpose(m):
              n = len(m)
              for i in range(n):
                  for j in range(i + 1, n):
                      m[i][j], m[j][i] = m[j][i], m[i][j]
              return m
        `,
        bind: [
          {
            type: "grid",
            expr: "m",
            pointers: [
              { name: "a", expr: "(i, j)" },
              { name: "b", expr: "(j, i)" },
            ],
          },
        ],
      },
      {
        id: "clear-faults",
        code: py`
          def clear_faults(m):
              rows, cols = len(m), len(m[0])
              first_row = 0 in m[0]
              first_col = any(m[r][0] == 0 for r in range(rows))
              for r in range(1, rows):
                  for c in range(1, cols):
                      if m[r][c] == 0:
                          m[r][0] = 0
                          m[0][c] = 0
              for r in range(1, rows):
                  for c in range(1, cols):
                      if m[r][0] == 0 or m[0][c] == 0:
                          m[r][c] = 0
              if first_row:
                  for c in range(cols):
                      m[0][c] = 0
              if first_col:
                  for r in range(rows):
                      m[r][0] = 0
        `,
        bind: [
          {
            type: "grid",
            expr: "m",
            pointers: [{ name: "cell", expr: "(r, c)" }],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "spiral_fill(3, 4)",
        program: "spiral-fill",
        call: "spiral_fill(3, 4)",
        lines: "selected",
        steps: [
          {
            line: 3,
            caption: "The boundaries start at the edges: rows 0 to 2, columns 0 to 3.",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [0, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 3],
                  },
                ],
                marks: [],
              },
            ],
          },
          {
            line: 7,
            caption: "Top side: write 1 at (0, 0).",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 0, 0, 0],
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [0, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 3],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "active",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Top side: write 2 at (0, 1).",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 0, 0],
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [0, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 3],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
                    mark: "active",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Top side: write 3 at (0, 2).",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 0],
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [0, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 3],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
                    mark: "done",
                  },
                  {
                    cell: [0, 2],
                    mark: "active",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Top side: write 4 at (0, 3).",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [0, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 3],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
                    mark: "done",
                  },
                  {
                    cell: [0, 2],
                    mark: "done",
                  },
                  {
                    cell: [0, 3],
                    mark: "active",
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The top row is done, so `top` moves down to 1.",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [0, 0, 0, 0],
                  [0, 0, 0, 0],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 3],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Right side: write 5 at (1, 3).",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [0, 0, 0, 5],
                  [0, 0, 0, 0],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 3],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "active",
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Right side: write 6 at (2, 3).",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [0, 0, 0, 5],
                  [0, 0, 0, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 3],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "active",
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "The right column is done, so `right` moves left to 2.",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [0, 0, 0, 5],
                  [0, 0, 0, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "`top <= bottom`, so a bottom row is left to walk.",
            result: {
              expr: "top <= bottom",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [0, 0, 0, 5],
                  [0, 0, 0, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "Bottom side, right to left: write 7 at (2, 2).",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [0, 0, 0, 5],
                  [0, 0, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "active",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "Bottom side, right to left: write 8 at (2, 1).",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [0, 0, 0, 5],
                  [0, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "active",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "Bottom side, right to left: write 9 at (2, 0).",
            ask: {
              kind: "value",
              prompt: "Which number goes into (2, 0)?",
              answer: "9",
              check: {
                expr: "grid[2][0]",
                expected: "9",
              },
            },
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [0, 0, 0, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [2, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "active",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "The bottom row is done, so `bottom` moves up to 1.",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [0, 0, 0, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [1, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 19,
            caption: "`left <= right`, so a left column is left to walk.",
            result: {
              expr: "left <= right",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [0, 0, 0, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [1, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 21,
            caption: "Left side, going up: write 10 at (1, 0).",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [10, 0, 0, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 0],
                  },
                  {
                    name: "bottom-right",
                    cell: [1, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    mark: "active",
                  },
                  {
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 23,
            caption: "The left column is done, so `left` moves right to 1.",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [10, 0, 0, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 1],
                  },
                  {
                    name: "bottom-right",
                    cell: [1, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Top side: write 11 at (1, 1).",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [10, 11, 0, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 1],
                  },
                  {
                    name: "bottom-right",
                    cell: [1, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    mark: "active",
                  },
                  {
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Top side: write 12 at (1, 2).",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [10, 11, 12, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [1, 1],
                  },
                  {
                    name: "bottom-right",
                    cell: [1, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    mark: "active",
                  },
                  {
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The top row is done, so `top` moves down to 2.",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [10, 11, 12, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [2, 1],
                  },
                  {
                    name: "bottom-right",
                    cell: [1, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption:
              "The right side's range is empty, because `top` is past `bottom`, and `right` moves left to 1.",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [10, 11, 12, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [2, 1],
                  },
                  {
                    name: "bottom-right",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "`top` has passed `bottom`: no row is left, so the bottom side is skipped.",
            result: {
              expr: "top <= bottom",
              value: false,
            },
            ask: {
              kind: "choice",
              prompt: "Does the bottom side run on this turn?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "top <= bottom",
                expected: "False",
              },
            },
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [10, 11, 12, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [2, 1],
                  },
                  {
                    name: "bottom-right",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 19,
            caption: "`left <= right`, so a left column is left to walk.",
            result: {
              expr: "left <= right",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [10, 11, 12, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [2, 1],
                  },
                  {
                    name: "bottom-right",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 23,
            caption:
              "The range from `bottom` up to `top` is empty, so nothing is written, and `left` moves to 2.",
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [10, 11, 12, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [2, 2],
                  },
                  {
                    name: "bottom-right",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
          {
            line: 24,
            caption: "The boundaries have crossed, so the loop ends: 12 cells, each written once.",
            returns: [
              [1, 2, 3, 4],
              [10, 11, 12, 5],
              [9, 8, 7, 6],
            ],
            views: [
              {
                type: "grid",
                name: "grid",
                rows: [
                  [1, 2, 3, 4],
                  [10, 11, 12, 5],
                  [9, 8, 7, 6],
                ],
                pointers: [
                  {
                    name: "top-left",
                    cell: [2, 2],
                  },
                  {
                    name: "bottom-right",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "done",
                  },
                  {
                    cell: [0, 1],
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
                    cell: [1, 3],
                    mark: "done",
                  },
                  {
                    cell: [2, 0],
                    mark: "done",
                  },
                  {
                    cell: [2, 1],
                    mark: "done",
                  },
                  {
                    cell: [2, 2],
                    mark: "done",
                  },
                  {
                    cell: [2, 3],
                    mark: "done",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Transpose of a 4 by 4 board of letters",
        program: "transpose",
        call: 'transpose([["a", "b", "c", "d"], ["e", "f", "g", "h"], ["i", "j", "k", "l"], ["m", "n", "o", "p"]])',
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "The board before any swap.",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  ["a", "b", "c", "d"],
                  ["e", "f", "g", "h"],
                  ["i", "j", "k", "l"],
                  ["m", "n", "o", "p"],
                ],
                pointers: [
                  {
                    name: "a",
                    cell: null,
                  },
                  {
                    name: "b",
                    cell: null,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Swap (0, 1) with (1, 0): e and b trade places.",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  ["a", "e", "c", "d"],
                  ["b", "f", "g", "h"],
                  ["i", "j", "k", "l"],
                  ["m", "n", "o", "p"],
                ],
                pointers: [
                  {
                    name: "a",
                    cell: [0, 1],
                  },
                  {
                    name: "b",
                    cell: [1, 0],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Swap (0, 2) with (2, 0): i and c trade places.",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  ["a", "e", "i", "d"],
                  ["b", "f", "g", "h"],
                  ["c", "j", "k", "l"],
                  ["m", "n", "o", "p"],
                ],
                pointers: [
                  {
                    name: "a",
                    cell: [0, 2],
                  },
                  {
                    name: "b",
                    cell: [2, 0],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Swap (0, 3) with (3, 0): m and d trade places.",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  ["a", "e", "i", "m"],
                  ["b", "f", "g", "h"],
                  ["c", "j", "k", "l"],
                  ["d", "n", "o", "p"],
                ],
                pointers: [
                  {
                    name: "a",
                    cell: [0, 3],
                  },
                  {
                    name: "b",
                    cell: [3, 0],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Swap (1, 2) with (2, 1): j and g trade places.",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  ["a", "e", "i", "m"],
                  ["b", "f", "j", "h"],
                  ["c", "g", "k", "l"],
                  ["d", "n", "o", "p"],
                ],
                pointers: [
                  {
                    name: "a",
                    cell: [1, 2],
                  },
                  {
                    name: "b",
                    cell: [2, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Swap (1, 3) with (3, 1): n and h trade places.",
            ask: {
              kind: "choice",
              prompt: "Which letter lands at (1, 3)?",
              options: ["h", "n", "l"],
              answer: "n",
              check: {
                expr: "m[1][3]",
                expected: "'n'",
              },
            },
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  ["a", "e", "i", "m"],
                  ["b", "f", "j", "n"],
                  ["c", "g", "k", "l"],
                  ["d", "h", "o", "p"],
                ],
                pointers: [
                  {
                    name: "a",
                    cell: [1, 3],
                  },
                  {
                    name: "b",
                    cell: [3, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Swap (2, 3) with (3, 2): o and l trade places.",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  ["a", "e", "i", "m"],
                  ["b", "f", "j", "n"],
                  ["c", "g", "k", "o"],
                  ["d", "h", "l", "p"],
                ],
                pointers: [
                  {
                    name: "a",
                    cell: [2, 3],
                  },
                  {
                    name: "b",
                    cell: [3, 2],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption:
              "Each pair above the diagonal was swapped once, 6 swaps in all, and the diagonal a, f, k, p never moved.",
            returns: [
              ["a", "e", "i", "m"],
              ["b", "f", "j", "n"],
              ["c", "g", "k", "o"],
              ["d", "h", "l", "p"],
            ],
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  ["a", "e", "i", "m"],
                  ["b", "f", "j", "n"],
                  ["c", "g", "k", "o"],
                  ["d", "h", "l", "p"],
                ],
                pointers: [
                  {
                    name: "a",
                    cell: [3, 3],
                  },
                  {
                    name: "b",
                    cell: [3, 3],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "Markers on [[5, 3, 0], [2, 0, 6], [7, 4, 1]]",
        program: "clear-faults",
        call: "clear_faults([[5, 3, 0], [2, 0, 6], [7, 4, 1]])",
        lines: "selected",
        steps: [
          {
            line: 3,
            caption:
              "The first row holds a 0 of its own, so `first_row` is True: that row is cleared at the very end.",
            result: {
              expr: "first_row",
              value: true,
            },
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  [5, 3, 0],
                  [2, 0, 6],
                  [7, 4, 1],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "The first column has no 0, so `first_col` is False.",
            result: {
              expr: "first_col",
              value: false,
            },
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  [5, 3, 0],
                  [2, 0, 6],
                  [7, 4, 1],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: null,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "(1, 1) is 0: mark its row by writing 0 at (1, 0).",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  [5, 3, 0],
                  [0, 0, 6],
                  [7, 4, 1],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Mark its column by writing 0 at (0, 1).",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  [5, 0, 0],
                  [0, 0, 6],
                  [7, 4, 1],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "(1, 1): row 1 is marked, so it is cleared. It was 0 already.",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  [5, 0, 0],
                  [0, 0, 6],
                  [7, 4, 1],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "(1, 2): row 1 is marked, so clear it.",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  [5, 0, 0],
                  [0, 0, 0],
                  [7, 4, 1],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 2],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "(2, 1): column 1 is marked, so clear it.",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  [5, 0, 0],
                  [0, 0, 0],
                  [7, 0, 1],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption:
              "(2, 2): column 2 is marked by the 0 the first row held from the start, so clear it.",
            ask: {
              kind: "choice",
              prompt: "Is (2, 2) cleared?",
              options: ["Yes", "No"],
              answer: "Yes",
              check: {
                expr: "m[2][2]",
                expected: "0",
              },
            },
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  [5, 0, 0],
                  [0, 0, 0],
                  [7, 0, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 2],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "Now clear the first row, because `first_row` is True: (0, 0).",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  [0, 0, 0],
                  [0, 0, 0],
                  [7, 0, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 0],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "Clear (0, 1).",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  [0, 0, 0],
                  [0, 0, 0],
                  [7, 0, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "Clear (0, 2), which held the first row's own 0.",
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  [0, 0, 0],
                  [0, 0, 0],
                  [7, 0, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 2],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "Done. Only (2, 0), whose row and column held no 0, keeps its value.",
            returns: null,
            views: [
              {
                type: "grid",
                name: "m",
                rows: [
                  [0, 0, 0],
                  [0, 0, 0],
                  [7, 0, 0],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [2, 2],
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
      number: 54,
      title: "Spiral Matrix",
      url: "https://leetcode.com/problems/spiral-matrix/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Four boundaries that shrink after each side.",
    },
    {
      order: 2,
      number: 48,
      title: "Rotate Image",
      url: "https://leetcode.com/problems/rotate-image/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A rotation written as a transpose and a reversal.",
    },
  ],

  defence: [
    '"Walk me through your boundaries on a matrix with one row. Which checks stop a side from running twice?"',
    '"Why does your rotation need no second matrix, and what would change if the matrix were not square?"',
    '"What is the time complexity, and how many times is each cell read or written?"',
    '"Turn it the other way. Which single step of your solution changes?"',
  ],
} satisfies SubconceptInput;
