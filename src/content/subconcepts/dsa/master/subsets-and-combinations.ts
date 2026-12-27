// DSA-M2.1 Backtracking: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.backtracking.subsets-and-combinations",
  code: "DSA-M2.1",
  track: "dsa",
  tier: "master",
  subtier: 1,
  pattern: "Backtracking",
  name: "Backtracking",
  summary:
    "List every valid answer by making one choice at a time, exploring it, and undoing it: subsets with a start index, arrangements with a used set, and paths on a grid with cells marked and unmarked.",
  buildsOn: [
    "dsa.recursion.recursion-fundamentals",
    "dsa.binary-trees.dfs-passing-values-down",
    "dsa.grids.grid-flood-fill",
  ],
  followedBy: [],

  triggers: [
    "all subsets",
    "all arrangements",
    "generate every valid",
    "spell the word by moving through the grid",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Backtracking builds each answer one choice at a time and undoes every choice once it has been explored. The choices form a solution-space tree: the root is the empty answer, each edge adds one choice, and each node is a partial answer, the path of choices from the root. The search is a depth-first walk of that tree.",
      },
      {
        kind: "text",
        text: "The loop body has three parts around the recursive call. Choose: append the element to the path. Explore: recurse. Un-choose: pop it, so the path is back to the parent node before the next sibling is tried.",
      },
      {
        kind: "text",
        text: "When order does not matter, pass a start index and only choose elements after the last one chosen. When order matters, loop over every element and skip the ones in a used set, adding on choose and removing on un-choose.",
      },
      {
        kind: "text",
        text: 'On a grid, mark a cell when the path enters it and unmark it when the call ends. The mark means "on the current path", not "visited for good".',
      },
      {
        kind: "text",
        text: "Skip a choice as soon as no completion of the path could be valid; that is pruning. A list of every answer is large, so exponential time is expected. A question that asks only how many answers there are, or for the best one, usually suits dynamic programming instead.",
      },
    ],
    links: [
      {
        title: "Backtracking Overview",
        url: "https://www.hellointerview.com/learn/code/backtracking/overview",
      },
      {
        title: "Solution Space Trees",
        url: "https://www.hellointerview.com/learn/code/backtracking/solution-space-trees",
      },
      {
        title: "Subsets",
        url: "https://www.hellointerview.com/learn/code/backtracking/subsets",
      },
      {
        title: "Combination Sum",
        url: "https://www.hellointerview.com/learn/code/backtracking/combination-sum",
        note: "how the start index and a running total prune the tree",
      },
      {
        title: "Generate Parentheses",
        url: "https://www.hellointerview.com/learn/code/backtracking/generate-parentheses",
        note: "pruning on counts before recursing",
      },
      {
        title: "Word Search",
        url: "https://www.hellointerview.com/learn/code/backtracking/word-search",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "solution-tree",
        title: "Solution-space tree",
        statement:
          "Describe the solution-space tree and say what a node, an edge and a leaf stand for.",
        opening:
          '"Draw the tree your search explores for all subsets of {5, 8, 9}. What is a node, an edge and a leaf?"',
        level4:
          '"Each node is a partial answer, the choices made so far, with the empty path at the root. Each edge is one more choice: here, adding an element later in the list than the last one chosen. A leaf is a node with no choices left. For subsets every node is an answer, so the tree has 8 nodes for 8 subsets. For arrangements only the leaves at depth n are answers. The search walks this tree depth first, and the call stack at any moment is the path from the root to the current node, so it is at most n deep."',
        belowLevel4:
          "The player can write the code but cannot say what a node stands for, or draws the call graph instead of the tree of choices.",
      },
      {
        id: "choose-unchoose",
        title: "Choose and un-choose",
        statement: "Write choose, explore, un-choose around the recursive call.",
        opening:
          '"You list every pair of colours from red, teal and gold. Say the loop body of your backtracking function out loud. What is the path just after red and teal is recorded and the un-choose step runs, and why does that step have to be there?"',
        level4:
          '"Choose: append the colour to the path, and mark it used if I track that. Explore: recurse. Un-choose: pop it and unmark it, so the path is exactly what it was before this choice and the next sibling starts from the same parent. After red and teal is recorded, the pop takes teal off, the path is back to red alone, and the loop chooses gold next. Every branch shares one list, so without the pop gold lands on top of teal, the path is three long, and red and teal is the only pair ever recorded. When I record an answer I append a copy, `path[:]`, because the list keeps changing; recording the list itself leaves three empty lists at the end. Passing `path + [x]` down avoids the un-choose, at the cost of copying the path on every call."',
        belowLevel4: "The player forgets the pop, or records `path` without copying it.",
        followUps: [
          {
            when: "The player says copying the path before recording it is unnecessary.",
            ask: '"Run your code on [1, 2] and print the result. What do you see?"',
          },
        ],
      },
      {
        id: "start-index-and-used",
        title: "Start index or used set",
        statement:
          "Use a start index so that each combination is produced once, and a used set when order matters.",
        opening:
          '"Every choice of three toppings out of six, then every way six runners can fill a three-step podium. What changes in the loop?"',
        level4:
          '"For toppings order does not matter, so cheese then ham is the same choice as ham then cheese. I pass a start index and only choose elements after the last one chosen, so each combination comes out once, in one order: 6 choose 3, which is 20. For the podium order matters, so any runner not yet on it may go next. I loop over every runner and skip those in a used set, adding on choose and removing on un-choose: 6 times 5 times 4, which is 120. In general, all subsets give 2 to the n answers and all arrangements n factorial. If the input had repeated values I would sort it and skip an element equal to the one before it at the same depth."',
        belowLevel4:
          "The player uses a used set for subsets and gets each subset in every order, or a start index for arrangements and loses most of them.",
      },
      {
        id: "grid-marking",
        title: "Marking grid cells",
        statement: "Backtrack on a grid by marking a cell on entry and unmarking it on exit.",
        opening:
          '"List every path of four side-by-side cells in a grid of positive numbers whose cells add up to 20, using each cell at most once per path. How do you stop a path reusing a cell?"',
        level4:
          '"I mark the cell when the path enters it, in a set of cells on the path or by overwriting it with a sentinel, so no step can land on it again. When the call ends, whatever it found, I unmark it. The mark means on the current path, not visited for good: another path may need that cell, and if I leave it marked, a failed branch can block a later one that would succeed. The extra space is the recursion, O(L) deep for a path of length L. The time is O(rows times cols times 3 to the L), because after the first step each cell has at most three new directions. I also prune as soon as the running total passes 20."',
        belowLevel4:
          "The player uses a visited set that is never cleared, or does not restore the cell on every way out of the call.",
      },
      {
        id: "pruning",
        title: "Pruning",
        statement: "Prune a branch as soon as it cannot lead to a valid answer.",
        opening:
          '"A cable car takes at most 140 kg. Five climbers weigh 82, 64, 71, 58 and 90 kg, and your search lists every group that may ride together. It builds all 32 groups, the empty one included, and then throws away those over the limit. How do you make it faster without changing the answer?"',
        level4:
          '"I test each climber before I recurse and skip them when the running total would pass 140. A pruned branch then costs O(1) instead of a whole subtree. Sorting first helps: in the order 58, 64, 71, 82, 90, once one climber is too heavy every later one is too, so I break out of the loop. Then every call is a group that fits: 10 calls for the 10 groups, against 32 calls when I build everything and filter. The same idea cuts a letter that does not match the next one in a word. Pruning leaves the worst-case bound alone, 2 to the n when everyone fits at once, but when every surviving path is an answer, the work drops to about the number of answers times n."',
        belowLevel4:
          "The player filters complete candidates at the leaves, or prunes with a test that also removes valid answers.",
      },
      {
        id: "output-size",
        title: "Output size",
        statement:
          "Estimate the size of the output, and explain the exponential or factorial bound.",
        opening:
          '"A door lock takes a four-digit code with no digit used twice. Before you write any code to list them all: how many codes are there, and what does that tell you about the running time?"',
        level4:
          '"10 choices for the first digit, then 9, 8 and 7: 5,040 codes, because order matters. If it did not, it would be 10 choose 4, which is 210. In general, all subsets of n elements: 2 to the n, since each element is in or out. All arrangements: n factorial. Combinations of size k: n choose k. Each answer takes O(n) to copy, so subsets cost O(n times 2 to the n) and arrangements O(n times n factorial). No method that lists every answer can take less time than writing them out, so exponential time is expected here. The extra space, apart from the output, is the path and the stack, O(n). For n = 20, subsets are about a million and fine; arrangements are about 2 times 10 to the 18 and are not."',
        belowLevel4:
          "The player gives a polynomial bound, or cannot say why listing every answer cannot be faster.",
      },
    ],
  },

  drills: [
    {
      id: "committees",
      type: "trace",
      title: "Committees of two from four people",
      subskills: ["solution-tree", "choose-unchoose"],
      prompt: [
        "`committees(people, size)` lists every group of exactly `size` people, each group once.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def committees(people, size):
            out = []
            path = []
            calls = 0

            def backtrack(start):
                nonlocal calls
                calls += 1
                if len(path) == size:
                    out.append(path[:])
                    return
                for i in range(start, len(people)):
                    path.append(people[i])
                    backtrack(i + 1)
                    path.pop()

            backtrack(0)
            return out, calls


        groups, calls = committees(["ann", "bo", "cy", "di"], 2)
        print(groups)
        print(len(groups), calls)
      `,
      checkpoints: [
        {
          question: "What is `path` each time line 9 runs, in order?",
          answer:
            '`[]`, `["ann"]`, `["ann", "bo"]`, `["ann", "cy"]`, `["ann", "di"]`, `["bo"]`, `["bo", "cy"]`, `["bo", "di"]`, `["cy"]`, `["cy", "di"]`, `["di"]`.',
          check: {
            kind: "value",
            expr: "path",
            expected:
              '[[], ["ann"], ["ann", "bo"], ["ann", "cy"], ["ann", "di"], ["bo"], ["bo", "cy"], ["bo", "di"], ["cy"], ["cy", "di"], ["di"]]',
            at: { line: 9, hit: "all" },
          },
        },
        {
          question: 'How many calls to `backtrack` are active when `path` is `["bo", "di"]`?',
          answer: "Three: the root, the call for bo, and the call for di.",
          check: {
            kind: "value",
            expr: 'call_stack().count("backtrack")',
            expected: "3",
            at: { line: 9, when: 'path == ["bo", "di"]' },
          },
        },
        {
          question: "What is `path` just after `path.pop()` runs for the first time?",
          answer: '`["ann"]`',
          check: {
            kind: "value",
            expr: "path",
            expected: '["ann"]',
            at: { line: 15, moment: "after", hit: 1 },
          },
        },
        {
          question: "What is printed?",
          answer:
            "`[['ann', 'bo'], ['ann', 'cy'], ['ann', 'di'], ['bo', 'cy'], ['bo', 'di'], ['cy', 'di']]`, then `6 11`.",
          check: {
            kind: "stdout",
            expected:
              "[['ann', 'bo'], ['ann', 'cy'], ['ann', 'di'], ['bo', 'cy'], ['bo', 'di'], ['cy', 'di']]\n6 11\n",
          },
        },
        {
          question:
            "In the tree this search walks, what does a node stand for, what does an edge stand for, and which leaf is not an answer?",
          answer:
            'A node is the group chosen so far. An edge adds one person who comes later in the list than the last one chosen. `["di"]` is a leaf but not an answer: nobody comes after di, so the group can never reach two.',
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "podiums",
      type: "trace",
      title: "Podiums of two from three runners",
      subskills: ["start-index-and-used", "choose-unchoose"],
      prompt: [
        "`podiums(runners, k)` lists every way to fill a podium of `k` steps, where first-then-second differs from second-then-first.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def podiums(runners, k):
            out = []
            path = []
            used = set()

            def backtrack():
                if len(path) == k:
                    out.append("-".join(path))
                    return
                for x in runners:
                    if x in used:
                        continue
                    used.add(x)
                    path.append(x)
                    backtrack()
                    path.pop()
                    used.remove(x)

            backtrack()
            return out


        print(podiums(["kai", "lu", "mo"], 2))
      `,
      checkpoints: [
        {
          question:
            "What are `used` and `path` just after `used.remove(x)` runs for the first time?",
          answer: '`used` is `{"kai"}` and `path` is `["kai"]`.',
          check: {
            kind: "value",
            expr: "(sorted(used), path)",
            expected: '(["kai"], ["kai"])',
            accept: ["({'kai'}, ['kai'])"],
            at: { line: 17, moment: "after", hit: 1 },
          },
        },
        {
          question: 'When `path` is `["lu"]`, which runners does the loop skip on line 12?',
          answer: "Only `lu`.",
          check: {
            kind: "value",
            expr: "x",
            expected: '["lu"]',
            accept: ["'lu'"],
            at: { line: 12, when: 'path == ["lu"]', hit: "all" },
          },
        },
        {
          question: "How many times does the test `x in used` on line 11 run in the whole search?",
          answer:
            "12: three times in the first call, and three times in each of the three calls one deep. The calls two deep return before the loop.",
          check: { kind: "runs", line: 11, expected: 12 },
        },
        {
          question: "What is printed?",
          answer: "`['kai-lu', 'kai-mo', 'lu-kai', 'lu-mo', 'mo-kai', 'mo-lu']`",
          check: {
            kind: "stdout",
            expected: "['kai-lu', 'kai-mo', 'lu-kai', 'lu-mo', 'mo-kai', 'mo-lu']\n",
          },
        },
        {
          question:
            "Why does this loop start from the first runner every time instead of passing a `start` index?",
          answer:
            "Order matters on a podium, so kai-lu and lu-kai are different answers, and lu must be able to come before kai. The used set stops a runner appearing twice in one podium instead.",
          check: { kind: "judged" },
        },
        {
          question: "What would go wrong if `used.remove(x)` were deleted?",
          answer:
            "A runner used in one branch would stay used, so after kai-lu no sibling could take lu or mo again, and only `kai-lu` would be recorded.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "path-without-copy",
      type: "predict",
      title: "Recording the path itself",
      subskills: ["choose-unchoose"],
      prompt: ["Give the output without running the code."],
      program: py`
        def committees(people, size):
            out = []
            path = []

            def backtrack(start):
                if len(path) == size:
                    out.append(path)
                    return
                for i in range(start, len(people)):
                    path.append(people[i])
                    backtrack(i + 1)
                    path.pop()

            backtrack(0)
            return out


        print(committees(["u", "v", "w"], 2))
      `,
      expected: { kind: "prints", stdout: "[[], [], []]\n" },
      explanation: [
        "`out` holds three references to the same list. Every append is undone by a pop, so when the search ends that one list is empty, and all three entries show it.",
      ],
      followUps: [
        {
          question:
            "Change one line so that the program prints `[['u', 'v'], ['u', 'w'], ['v', 'w']]`.",
          line: 7,
          replacement: "out.append(path[:])",
          expected: { kind: "prints", stdout: "[['u', 'v'], ['u', 'w'], ['v', 'w']]\n" },
        },
      ],
    },
    {
      id: "marks-left-behind",
      type: "predict",
      title: "A spelling count that never unmarks",
      subskills: ["grid-marking"],
      prompt: [
        "`count_spellings(grid, word)` should count the paths that spell `word` by stepping between side-by-side cells, using each cell at most once per path. The unmark line has been left out.",
        "Give the output without running the code.",
      ],
      program: py`
        def count_spellings(grid, word):
            rows, cols = len(grid), len(grid[0])
            on_path = set()

            def walk(r, c, i):
                if grid[r][c] != word[i] or (r, c) in on_path:
                    return 0
                if i == len(word) - 1:
                    return 1
                on_path.add((r, c))
                total = 0
                for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if 0 <= nr < rows and 0 <= nc < cols:
                        total += walk(nr, nc, i + 1)
                return total

            return sum(walk(r, c, 0) for r in range(rows) for c in range(cols))


        print(count_spellings(["NON", "ONO"], "NON"))
      `,
      expected: { kind: "prints", stdout: "4\n" },
      explanation: [
        "Every cell a path passes through before the last letter stays in `on_path` for good, so each later search finds fewer usable cells.",
        "With `on_path.remove((r, c))` before `return total`, the program prints 10: every N can start a path, and each one has two or three O neighbours.",
      ],
      followUps: [
        {
          question: "Change line 15 so that the count is right.",
          line: 15,
          replacement: "on_path.remove((r, c))\nreturn total",
          expected: { kind: "prints", stdout: "10\n" },
        },
      ],
    },
    {
      id: "count-the-answers",
      type: "predict",
      title: "Answers and calls for menus and queues",
      subskills: ["output-size", "solution-tree"],
      prompt: [
        "`menus` counts every set of dishes that can be ordered from a list, including none. `queues` counts every order in which people can stand in a line. Each returns the number of answers and the number of calls.",
        "Give the output without running the code.",
      ],
      program: py`
        def menus(dishes):
            answers, calls = 0, 0

            def backtrack(start, path):
                nonlocal answers, calls
                calls += 1
                answers += 1
                for i in range(start, len(dishes)):
                    backtrack(i + 1, path + [dishes[i]])

            backtrack(0, [])
            return answers, calls


        def queues(people):
            answers, calls = 0, 0

            def backtrack(path, left):
                nonlocal answers, calls
                calls += 1
                if not left:
                    answers += 1
                for i in range(len(left)):
                    backtrack(path + [left[i]], left[:i] + left[i + 1:])

            backtrack([], people)
            return answers, calls


        print(menus("pqrst"))
        print(queues("pqrs"))
      `,
      expected: { kind: "prints", stdout: "(32, 32)\n(24, 65)\n" },
      explanation: [
        "Every node of the menus tree is an answer, so there are 2 to the 5, 32, answers and 32 calls.",
        "Only the leaves of the queues tree are answers: 4 factorial, 24. The calls are every node: 1 + 4 + 12 + 24 + 24 = 65.",
        "Both functions pass a new list down instead of choosing and un-choosing, so nothing needs to be undone or copied.",
      ],
    },
    {
      id: "pick-sum",
      type: "implement",
      title: "The choose loop in pick_sum",
      subskills: ["choose-unchoose", "start-index-and-used"],
      prompt: [
        "`pick_sum(prices, target)` takes distinct positive prices and returns every group of different prices that adds up to exactly `target`. Each group appears once; the order of the groups, and of the prices inside a group, does not matter.",
        "Everything is written except the body of the loop. Replace `pass` with choose, explore and un-choose.",
      ],
      starter: py`
        def pick_sum(prices, target):
            out = []
            path = []

            def backtrack(start, total):
                if total == target:
                    out.append(path[:])
                    return
                for i in range(start, len(prices)):
                    pass

            backtrack(0, 0)
            return out
      `,
      tests: [
        {
          call: "sorted(sorted(g) for g in pick_sum([2, 3, 5, 7], 10))",
          expected: "[[2, 3, 5], [3, 7]]",
        },
        {
          call: "sorted(sorted(g) for g in pick_sum([1, 2, 3, 4], 5))",
          expected: "[[1, 4], [2, 3]]",
        },
        { call: "pick_sum([4, 6], 3)", expected: "[]" },
        { call: "pick_sum([5], 5)", expected: "[[5]]" },
      ],
      reference: py`
        def pick_sum(prices, target):
            out = []
            path = []

            def backtrack(start, total):
                if total == target:
                    out.append(path[:])
                    return
                for i in range(start, len(prices)):
                    if total + prices[i] > target:
                        continue
                    path.append(prices[i])
                    backtrack(i + 1, total + prices[i])
                    path.pop()

            backtrack(0, 0)
            return out
      `,
      alsoAccepted: [
        py`
          def pick_sum(prices, target):
              out = []
              path = []

              def backtrack(start, total):
                  if total == target:
                      out.append(path[:])
                      return
                  for i in range(start, len(prices)):
                      path.append(prices[i])
                      backtrack(i + 1, total + prices[i])
                      path.pop()

              backtrack(0, 0)
              return out
        `,
      ],
      wrong: [
        {
          why: "Recurses with `i` instead of `i + 1`, so the same price can be picked again.",
          code: py`
            def pick_sum(prices, target):
                out = []
                path = []

                def backtrack(start, total):
                    if total == target:
                        out.append(path[:])
                        return
                    for i in range(start, len(prices)):
                        if total + prices[i] > target:
                            continue
                        path.append(prices[i])
                        backtrack(i, total + prices[i])
                        path.pop()

                backtrack(0, 0)
                return out
          `,
        },
        {
          why: "Starts every loop at 0 and skips prices already in the path, so each group comes out once for every order of its prices.",
          code: py`
            def pick_sum(prices, target):
                out = []
                path = []

                def backtrack(start, total):
                    if total == target:
                        out.append(path[:])
                        return
                    for i in range(len(prices)):
                        if prices[i] in path or total + prices[i] > target:
                            continue
                        path.append(prices[i])
                        backtrack(i + 1, total + prices[i])
                        path.pop()

                backtrack(0, 0)
                return out
          `,
        },
        {
          why: "Never pops, so each choice stays in the path for every later sibling.",
          code: py`
            def pick_sum(prices, target):
                out = []
                path = []

                def backtrack(start, total):
                    if total == target:
                        out.append(path[:])
                        return
                    for i in range(start, len(prices)):
                        if total + prices[i] > target:
                            continue
                        path.append(prices[i])
                        backtrack(i + 1, total + prices[i])

                backtrack(0, 0)
                return out
          `,
        },
      ],
    },
    {
      id: "no-double-b",
      type: "implement",
      title: "no_double_b(n) with pruning",
      subskills: ["pruning"],
      prompt: [
        'Write `no_double_b(n)`, which returns a list of every string of length n made of the letters "a" and "b" in which no two "b"s are next to each other, in any order.',
        "Cut a branch as soon as it breaks the rule, instead of building every string and filtering at the end.",
      ],
      starter: py`
        def no_double_b(n):
            pass
      `,
      tests: [
        { call: "sorted(no_double_b(1))", expected: '["a", "b"]' },
        { call: "sorted(no_double_b(3))", expected: '["aaa", "aab", "aba", "baa", "bab"]' },
        { call: "sorted(no_double_b(0))", expected: '[""]' },
        { call: "len(no_double_b(12))", expected: "377" },
      ],
      reference: py`
        def no_double_b(n):
            out = []
            path = []

            def backtrack():
                if len(path) == n:
                    out.append("".join(path))
                    return
                for ch in "ab":
                    if ch == "b" and path and path[-1] == "b":
                        continue
                    path.append(ch)
                    backtrack()
                    path.pop()

            backtrack()
            return out
      `,
      alsoAccepted: [
        py`
          def no_double_b(n):
              out = []

              def grow(s):
                  if len(s) == n:
                      out.append(s)
                      return
                  grow(s + "a")
                  if not s.endswith("b"):
                      grow(s + "b")

              grow("")
              return out
        `,
      ],
      wrong: [
        {
          why: "Prunes on the first letter instead of the last one, so it removes valid strings and keeps invalid ones.",
          code: py`
            def no_double_b(n):
                out = []
                path = []

                def backtrack():
                    if len(path) == n:
                        out.append("".join(path))
                        return
                    for ch in "ab":
                        if ch == "b" and path and path[0] == "b":
                            continue
                        path.append(ch)
                        backtrack()
                        path.pop()

                backtrack()
                return out
          `,
        },
        {
          why: "Never pops, so each choice stays in the path for every later sibling.",
          code: py`
            def no_double_b(n):
                out = []
                path = []

                def backtrack():
                    if len(path) == n:
                        out.append("".join(path))
                        return
                    for ch in "ab":
                        if ch == "b" and path and path[-1] == "b":
                            continue
                        path.append(ch)
                        backtrack()

                backtrack()
                return out
          `,
        },
      ],
    },
    {
      id: "what-pruning-saves",
      type: "trace",
      title: "Calls with and without the cut",
      subskills: ["pruning", "output-size"],
      prompt: [
        "`strings(n, prune)` lists the strings of a and b with no two b side by side. With `prune` False it builds every string and filters at the end; with `prune` True it cuts a branch as soon as it breaks the rule.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def strings(n, prune):
            out = []
            path = []

            def grow():
                if len(path) == n:
                    if "bb" not in "".join(path):
                        out.append("".join(path))
                    return
                for ch in "ab":
                    if prune and ch == "b" and path and path[-1] == "b":
                        continue
                    path.append(ch)
                    grow()
                    path.pop()

            grow()
            return out


        print(len(strings(4, False)), len(strings(4, True)))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`8 8`: the cut changes the work, not the answer.",
          check: { kind: "stdout", expected: "8 8\n" },
        },
        {
          question: "How many calls to `grow` does the search without the cut make?",
          answer: "31: 1 + 2 + 4 + 8 + 16, every string of length 0 to 4.",
          check: { kind: "runs", line: 6, when: "not prune", expected: 31 },
        },
        {
          question: "How many calls does the search with the cut make?",
          answer:
            "19: 1 + 2 + 3 + 5 + 8, one for each string of length 0 to 4 that has no bb in it.",
          check: { kind: "runs", line: 6, when: "prune", expected: 19 },
        },
        {
          question:
            "How do the two call counts grow with n, and what is the time of each search, counting the output?",
          answer:
            "Without the cut the calls are 2 to the (n + 1) minus 1, so O(n times 2 to the n). With the cut each level has as many calls as there are valid strings of that length, which grow like the Fibonacci numbers, about 1.6 to the n, so the work is O(n times the number of answers).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "spelling-paths",
      type: "trace",
      title: "Counting the ways to spell TOTO",
      subskills: ["grid-marking", "pruning"],
      prompt: [
        "`count_spellings(grid, word)` counts the paths that spell `word` by stepping between side-by-side cells, using each cell at most once per path. A call returns 0 at once when its cell has the wrong letter or is already on the path.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def count_spellings(grid, word):
            rows, cols = len(grid), len(grid[0])
            on_path = set()

            def walk(r, c, i):
                if grid[r][c] != word[i] or (r, c) in on_path:
                    return 0
                if i == len(word) - 1:
                    return 1
                on_path.add((r, c))
                total = 0
                for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if 0 <= nr < rows and 0 <= nc < cols:
                        total += walk(nr, nc, i + 1)
                on_path.remove((r, c))
                return total

            return sum(walk(r, c, 0) for r in range(rows) for c in range(cols))


        print(count_spellings(["TOT", "OTO"], "TOTO"))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`14`",
          check: { kind: "stdout", expected: "14\n" },
        },
        {
          question: "What is `on_path` when the first path reaches its last letter?",
          answer: "`{(0, 0), (1, 0), (1, 1)}`: T, O and T, with the final O not marked.",
          check: {
            kind: "value",
            expr: "on_path",
            expected: "{(0, 0), (1, 0), (1, 1)}",
            at: { line: 9, when: "i == 3", hit: 1 },
          },
        },
        {
          question: "What is `on_path` once every search has finished?",
          answer: "Empty: every cell added on entry is removed on exit.",
          check: {
            kind: "value",
            expr: "len(on_path)",
            expected: "0",
            accept: ["set()"],
            at: { line: 18, moment: "after" },
          },
        },
        {
          question: "How many of the six starting calls get past the test on line 6?",
          answer:
            "3: the cells holding T, at (0, 0), (0, 2) and (1, 1). The other three return 0 at once.",
          check: { kind: "runs", line: 8, when: "i == 0", expected: 3 },
        },
        {
          question:
            "The path T (0, 0), O (1, 0), T (1, 1) has the O at (1, 0) next to its last T. Why is stepping back onto it not counted as a spelling?",
          answer:
            "(1, 0) is still in `on_path`, so line 6 returns 0. A path may use each cell once; the mark is removed only when the call for (1, 0) ends.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "all-or-count",
      type: "trigger",
      title: "Eight unlabelled statements",
      subskills: ["start-index-and-used", "output-size"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A pizza shop wants all subsets of its seven toppings that cost under 6 pounds in total, to print on a menu.",
          answer: "Backtracking",
          subconcept: "dsa.backtracking.subsets-and-combinations",
          why: '"All subsets" with a cost limit: a start index, because order does not matter, and a cut once the total passes 6.',
        },
        {
          text: "List all arrangements of eight runners on a three-step podium.",
          answer: "Backtracking",
          subconcept: "dsa.backtracking.subsets-and-combinations",
          why: '"All arrangements": order matters, so a used set, stopping at depth three.',
        },
        {
          text: "Generate every valid seating plan for six guests at a round table where two named guests never sit side by side.",
          answer: "Backtracking",
          subconcept: "dsa.backtracking.subsets-and-combinations",
          why: '"Generate every valid" plan, pruning a seat as soon as it puts the two guests together.',
        },
        {
          text: "On a phone keypad, count the ways to spell the word by moving through the grid between side-by-side keys, using each key at most once.",
          answer: "Backtracking",
          subconcept: "dsa.backtracking.subsets-and-combinations",
          why: '"Spell the word by moving through the grid": a path search that marks each key on entry and unmarks it on exit.',
        },
        {
          text: "A machine takes coins of 10, 20 and 50 pence. Give the number of ways to make the amount of 1 pound, using each coin as often as you like.",
          answer: "Knapsack DP",
          subconcept: "dsa.dynamic-programming.knapsack-dp",
          why: '"Number of ways to make the amount" asks for a count, not the ways, so unbounded knapsack, DSA-M3.4.',
        },
        {
          text: "A ferry toll of 30 crowns is paid at a gate that takes coins of 4, 15 and 22 crowns. Pay it in the fewest coins.",
          answer: "Decision DP on a sequence",
          accept: ["Knapsack DP"],
          subconcept: "dsa.dynamic-programming.decision-dp-on-a-sequence",
          why: '"Fewest coins" asks for the best answer only, a minimum over the last coin, DSA-M3.1. Greedy is no shortcut: 22, 4 and 4 is three coins, where 15 and 15 is two.',
        },
        {
          text: "Say whether a list of parcel weights can be split into two equal halves for two vans.",
          answer: "Knapsack DP",
          subconcept: "dsa.dynamic-programming.knapsack-dp",
          why: '"Split into two equal halves" is a yes or no question about a subset sum, DSA-M3.4. No subset has to be listed.',
        },
        {
          text: "A robot may only move right or down. Give the number of paths from the top-left of a warehouse floor to the loading bay at the bottom-right.",
          answer: "Two-dimensional DP",
          subconcept: "dsa.dynamic-programming.grid-dp",
          why: '"Number of paths from the top-left" with "only move right or down" is grid DP, DSA-M3.2. The paths are never listed.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "tree", type: "tree" },
      { id: "path", type: "grid" },
    ],
    programs: [
      {
        id: "committees",
        code: py`
          def committees(people, size):
              out = []
              path = []

              def backtrack(start):
                  if len(path) == size:
                      out.append(path[:])
                      return
                  for i in range(start, len(people)):
                      path.append(people[i])
                      backtrack(i + 1)
                      path.pop()

              backtrack(0)
              return out
        `,
        bind: [
          { type: "tree", shape: "calls", function: "backtrack", expr: "path[:]" },
          { type: "grid", expr: "[people, path]" },
        ],
      },
      {
        id: "podiums",
        code: py`
          def podiums(runners, k):
              out = []
              path = []
              used = set()

              def backtrack():
                  if len(path) == k:
                      out.append(path[:])
                      return
                  for x in runners:
                      if x in used:
                          continue
                      used.add(x)
                      path.append(x)
                      backtrack()
                      path.pop()
                      used.remove(x)

              backtrack()
              return out
        `,
        bind: [
          { type: "tree", shape: "calls", function: "backtrack", expr: "path[:]" },
          { type: "grid", expr: "[runners, path]" },
        ],
      },
      {
        id: "spellings-from",
        code: py`
          def spellings_from(grid, word, r0, c0):
              rows, cols = len(grid), len(grid[0])
              on_path = set()

              def walk(r, c, i):
                  if grid[r][c] != word[i] or (r, c) in on_path:
                      return 0
                  if i == len(word) - 1:
                      return 1
                  on_path.add((r, c))
                  total = 0
                  for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                      if 0 <= nr < rows and 0 <= nc < cols:
                          total += walk(nr, nc, i + 1)
                  on_path.remove((r, c))
                  return total

              return walk(r0, c0, 0)
        `,
        bind: [
          { type: "tree", shape: "calls", function: "walk", expr: 'f"{grid[r][c]} ({r}, {c})"' },
          {
            type: "grid",
            expr: "[list(row) for row in grid]",
            pointers: [{ name: "cell", expr: "(r, c)" }],
            marks: '{cell: "active" for cell in on_path}',
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'Committees of two from "a", "b" and "c"',
        program: "committees",
        call: 'committees(["a", "b", "c"], 2)',
        lines: "selected",
        steps: [
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 5,
              },
            ],
            caption: "The root: an empty group.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [["a", "b", "c"], []],
                pointers: [],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 5,
              },
            ],
            caption: "Choose a. The tree grows a node for the group [a].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [["a", "b", "c"], ["a"]],
                pointers: [],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 5,
              },
            ],
            caption: "Choose b after a. The group [a, b] has two people.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [
                  ["a", "b", "c"],
                  ["a", "b"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 7,
              },
            ],
            caption: "Record a copy of [a, b].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [
                  ["a", "b", "c"],
                  ["a", "b"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 12,
              },
            ],
            caption: "Un-choose b: back to the node [a].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [["a", "b", "c"], ["a"]],
                pointers: [],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 5,
              },
            ],
            caption: "Choose c after a.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["a", "c"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [
                  ["a", "b", "c"],
                  ["a", "c"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 7,
              },
            ],
            caption: "Record a copy of [a, c].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["a", "c"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [
                  ["a", "b", "c"],
                  ["a", "c"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 12,
              },
            ],
            caption: "Un-choose c: back to [a].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["a", "c"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [["a", "b", "c"], ["a"]],
                pointers: [],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 12,
              },
            ],
            caption: "Un-choose a: back to the root.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["a", "c"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [["a", "b", "c"], []],
                pointers: [],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 5,
              },
            ],
            caption: "Choose b. Only people after a are tried now.",
            ask: {
              kind: "choice",
              prompt: "Can the group [b, a] ever appear?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "start",
                expected: "2",
              },
            },
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["a", "c"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["b"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [["a", "b", "c"], ["b"]],
                pointers: [],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 5,
              },
            ],
            caption: "Choose c after b.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["a", "c"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["b"],
                    children: ["c6"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: ["b", "c"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [
                  ["a", "b", "c"],
                  ["b", "c"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 7,
              },
            ],
            caption: "Record a copy of [b, c].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["a", "c"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["b"],
                    children: ["c6"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: ["b", "c"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [
                  ["a", "b", "c"],
                  ["b", "c"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 12,
              },
            ],
            caption: "Un-choose c: back to [b].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["a", "c"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["b"],
                    children: ["c6"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: ["b", "c"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [["a", "b", "c"], ["b"]],
                pointers: [],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 12,
              },
            ],
            caption: "Un-choose b: back to the root.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["a", "c"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["b"],
                    children: ["c6"],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: ["b", "c"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [["a", "b", "c"], []],
                pointers: [],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 11,
              },
              {
                function: "backtrack",
                line: 5,
              },
            ],
            caption:
              "Choose c. Nobody comes after c, so this node is a leaf that is not an answer.",
            ask: {
              kind: "value",
              prompt: "How many people are left to choose from in this call?",
              answer: "0",
              check: {
                expr: "len(people) - start",
                expected: "0",
              },
            },
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["a", "c"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["b"],
                    children: ["c6"],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: ["b", "c"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["c"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [["a", "b", "c"], ["c"]],
                pointers: [],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "committees",
                line: 14,
              },
              {
                function: "backtrack",
                line: 12,
              },
            ],
            caption: "Un-choose c. The search is over, with three groups.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["a"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["a", "b"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["a", "c"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["b"],
                    children: ["c6"],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: ["b", "c"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["c"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[people, path]",
                rows: [["a", "b", "c"], []],
                pointers: [],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: 'Podiums of two from "x", "y" and "z"',
        program: "podiums",
        call: 'podiums(["x", "y", "z"], 2)',
        lines: "selected",
        steps: [
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 6,
              },
            ],
            caption: "The root: an empty podium.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], []],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 6,
              },
            ],
            caption: "Choose x for first place.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], ["x"]],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 6,
              },
            ],
            caption: "Choose y for second place: x is in the used set, so it was skipped.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [
                  ["x", "y", "z"],
                  ["x", "y"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 8,
              },
            ],
            caption: "Record a copy of [x, y].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [
                  ["x", "y", "z"],
                  ["x", "y"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 16,
              },
            ],
            caption: "Un-choose y: back to [x], and y is free again.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], ["x"]],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 6,
              },
            ],
            caption: "Choose z for second place.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [
                  ["x", "y", "z"],
                  ["x", "z"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 8,
              },
            ],
            caption: "Record a copy of [x, z].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [
                  ["x", "y", "z"],
                  ["x", "z"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 16,
              },
            ],
            caption: "Un-choose z: back to [x].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], ["x"]],
                pointers: [],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 16,
              },
            ],
            caption: "Un-choose x: back to the root, with nothing used.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], []],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 6,
              },
            ],
            caption: "Choose y for first place.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], ["y"]],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 6,
              },
            ],
            caption: "Choose x for second place. Order matters, so x is tried again.",
            ask: {
              kind: "choice",
              prompt: "Which runner goes second first, now that y is first?",
              options: ["x", "y", "z"],
              answer: "x",
              check: {
                expr: "path[-1]",
                expected: "'x'",
              },
            },
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [
                  ["x", "y", "z"],
                  ["y", "x"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 8,
              },
            ],
            caption: "Record a copy of [y, x].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [
                  ["x", "y", "z"],
                  ["y", "x"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 16,
              },
            ],
            caption: "Un-choose x: back to [y].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], ["y"]],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 6,
              },
            ],
            caption: "Choose z for second place.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["y", "z"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [
                  ["x", "y", "z"],
                  ["y", "z"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 8,
              },
            ],
            caption: "Record a copy of [y, z].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["y", "z"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [
                  ["x", "y", "z"],
                  ["y", "z"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 16,
              },
            ],
            caption: "Un-choose z: back to [y].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["y", "z"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], ["y"]],
                pointers: [],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 16,
              },
            ],
            caption: "Un-choose y: back to the root.",
            ask: {
              kind: "value",
              prompt: "How many podiums have been recorded so far?",
              answer: "4",
              check: {
                expr: "len(out)",
                expected: "4",
              },
            },
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6", "c7"],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["y", "z"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], []],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 6,
              },
            ],
            caption: "Choose z for first place.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6", "c7"],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["y", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: ["z"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], ["z"]],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 6,
              },
            ],
            caption: "Choose x for second place.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6", "c7"],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["y", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: ["z"],
                    children: ["c9"],
                    mark: "active",
                  },
                  {
                    id: "c9",
                    value: ["z", "x"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [
                  ["x", "y", "z"],
                  ["z", "x"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 8,
              },
            ],
            caption: "Record a copy of [z, x].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6", "c7"],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["y", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: ["z"],
                    children: ["c9"],
                    mark: "active",
                  },
                  {
                    id: "c9",
                    value: ["z", "x"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [
                  ["x", "y", "z"],
                  ["z", "x"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 16,
              },
            ],
            caption: "Un-choose x: back to [z].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6", "c7"],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["y", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: ["z"],
                    children: ["c9"],
                    mark: "active",
                  },
                  {
                    id: "c9",
                    value: ["z", "x"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], ["z"]],
                pointers: [],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 6,
              },
            ],
            caption: "Choose y for second place.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6", "c7"],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["y", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: ["z"],
                    children: ["c9", "c10"],
                    mark: "active",
                  },
                  {
                    id: "c9",
                    value: ["z", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c10",
                    value: ["z", "y"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [
                  ["x", "y", "z"],
                  ["z", "y"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 8,
              },
            ],
            caption: "Record a copy of [z, y].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6", "c7"],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["y", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: ["z"],
                    children: ["c9", "c10"],
                    mark: "active",
                  },
                  {
                    id: "c9",
                    value: ["z", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c10",
                    value: ["z", "y"],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [
                  ["x", "y", "z"],
                  ["z", "y"],
                ],
                pointers: [],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 15,
              },
              {
                function: "backtrack",
                line: 16,
              },
            ],
            caption: "Un-choose y: back to [z].",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6", "c7"],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["y", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: ["z"],
                    children: ["c9", "c10"],
                    mark: "active",
                  },
                  {
                    id: "c9",
                    value: ["z", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c10",
                    value: ["z", "y"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], ["z"]],
                pointers: [],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "podiums",
                line: 19,
              },
              {
                function: "backtrack",
                line: 16,
              },
            ],
            caption: "Un-choose z. The search is over, with six podiums.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [],
                    children: ["c2", "c5", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: ["x"],
                    children: ["c3", "c4"],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: ["x", "y"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: ["x", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: ["y"],
                    children: ["c6", "c7"],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: ["y", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: ["y", "z"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: ["z"],
                    children: ["c9", "c10"],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: ["z", "x"],
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "c10",
                    value: ["z", "y"],
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[runners, path]",
                rows: [["x", "y", "z"], []],
                pointers: [],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: 'Spell "CAT" from the top-left cell',
        program: "spellings-from",
        call: 'spellings_from(["CAT", "ATC"], "CAT", 0, 0)',
        lines: "selected",
        steps: [
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption: "Start on C at (0, 0), the first letter.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 0],
                  },
                ],
                marks: [],
              },
            ],
          },
          {
            line: 10,
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 10,
              },
            ],
            caption: "Mark (0, 0): it is on the path now.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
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
                    mark: "active",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption: "Step down to (1, 0), which holds A.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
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
                ],
              },
            ],
          },
          {
            line: 10,
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 10,
              },
            ],
            caption: "Mark (1, 0).",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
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
                    cell: [1, 0],
                    mark: "active",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption:
              "Step up to (0, 0). It holds C, not T, and it is on the path, so the call returns 0.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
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
                    mark: "active",
                  },
                  {
                    cell: [1, 0],
                    mark: "active",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption: "Step right to (1, 1), which holds T.",
            ask: {
              kind: "choice",
              prompt: "Does (1, 1) hold the next letter?",
              options: ["Yes", "No"],
              answer: "Yes",
              check: {
                expr: "grid[r][c] == word[i]",
                expected: "True",
              },
            },
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: "T (1, 1)",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "active",
                  },
                  {
                    cell: [1, 0],
                    mark: "active",
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 9,
              },
            ],
            caption: "T is the last letter: one spelling found.",
            returns: 1,
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "active",
                  },
                  {
                    cell: [1, 0],
                    mark: "active",
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 15,
              },
            ],
            caption: "Unmark (1, 0): this path is finished, and another may use the cell.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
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
                ],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption: "Step right from (0, 0) to (0, 1), which holds A.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3", "c4"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: "A (0, 1)",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 1],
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
            line: 10,
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 10,
              },
            ],
            caption: "Mark (0, 1).",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3", "c4"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: "A (0, 1)",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 1],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "active",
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
            line: 5,
            event: "call",
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption: "Step down to (1, 1), which holds T.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3", "c4"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: "A (0, 1)",
                    children: ["c6"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: "T (1, 1)",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "active",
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
            line: 9,
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 9,
              },
            ],
            caption: "A second spelling.",
            returns: 1,
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3", "c4"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: "A (0, 1)",
                    children: ["c6"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [1, 1],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "active",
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
            line: 5,
            event: "call",
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption: "Step right to (0, 2), which holds T.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3", "c4"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: "A (0, 1)",
                    children: ["c6", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: "T (0, 2)",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "active",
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
            line: 9,
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 9,
              },
            ],
            caption: "A third spelling.",
            returns: 1,
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3", "c4"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: "A (0, 1)",
                    children: ["c6", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: "T (0, 2)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 2],
                  },
                ],
                marks: [
                  {
                    cell: [0, 0],
                    mark: "active",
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
            line: 5,
            event: "call",
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption: "Step left to (0, 0), which is on the path, so the call returns 0.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3", "c4"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: "A (0, 1)",
                    children: ["c6", "c7", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: "T (0, 2)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: "C (0, 0)",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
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
                    mark: "active",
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
            line: 15,
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 14,
              },
              {
                function: "walk",
                line: 15,
              },
            ],
            caption: "Unmark (0, 1).",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3", "c4"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: "A (0, 1)",
                    children: ["c6", "c7", "c8"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: "T (0, 2)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 1],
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
            line: 15,
            stack: [
              {
                function: "spellings_from",
                line: 18,
              },
              {
                function: "walk",
                line: 15,
              },
            ],
            caption: "Unmark (0, 0). Every mark has been undone, and the answer is 3.",
            ask: {
              kind: "value",
              prompt: "How many cells are marked once this step is done?",
              answer: "0",
              check: {
                expr: "len(on_path)",
                expected: "0",
              },
            },
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: "C (0, 0)",
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: "A (1, 0)",
                    children: ["c3", "c4"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: "A (0, 1)",
                    children: ["c6", "c7", "c8"],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: "T (1, 1)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: "T (0, 2)",
                    children: [],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: "C (0, 0)",
                    children: [],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "grid",
                name: "[list(row) for row in grid]",
                rows: [
                  ["C", "A", "T"],
                  ["A", "T", "C"],
                ],
                pointers: [
                  {
                    name: "cell",
                    cell: [0, 0],
                  },
                ],
                marks: [],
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
      number: 78,
      title: "Subsets",
      url: "https://leetcode.com/problems/subsets/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "Include or exclude each element.",
    },
    {
      order: 2,
      number: 46,
      title: "Permutations",
      url: "https://leetcode.com/problems/permutations/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A used set restored on the way back, because order matters.",
    },
    {
      order: 3,
      number: 79,
      title: "Word Search",
      url: "https://leetcode.com/problems/word-search/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Backtracking on a grid with cells marked and unmarked.",
    },
  ],

  defence: [
    '"What does a node of your solution-space tree stand for, and how many nodes are there?"',
    '"What is the time and space complexity, counting the output?"',
    '"Why do you record a copy of the path and not the path itself?"',
    '"The question now asks only how many valid answers there are. What would you do differently?"',
  ],
} satisfies SubconceptInput;
