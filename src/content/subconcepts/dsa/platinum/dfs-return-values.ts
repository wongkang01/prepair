// DSA-P2.2 DFS Return Values: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

/** The node class every program in this file uses. A program's own code starts on line 7. */
const NODE = py`
  class Node:
      def __init__(self, val, left=None, right=None):
          self.val = val
          self.left = left
          self.right = right
`;

/** Prefixes a program with the node class and a blank line. */
function withNode(code: string): string {
  return `${NODE}\n${code}`;
}

export default {
  id: "dsa.binary-trees.dfs-return-values",
  code: "DSA-P2.2",
  track: "dsa",
  tier: "platinum",
  subtier: 2,
  pattern: "Binary Trees",
  name: "DFS Return Values",
  summary:
    "Answer a question about a whole tree by having each call return the answer for its subtree, combine its children's answers, and, when the question wants a best over all nodes, record that best separately from what it returns.",
  buildsOn: [
    "dsa.binary-trees.tree-traversals",
    "dsa.recursion.recursion-fundamentals",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: ["dsa.binary-trees.dfs-passing-values-down", "dsa.binary-trees.level-order-bfs"],

  triggers: [
    "height",
    "depth",
    "are the two trees the same",
    "longest path between any two nodes",
    "balanced",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Many tree questions are answered bottom up. A call takes one node, asks the same question of the subtree on each side, and combines the two answers with the node's own value. Whatever it returns is the answer for its whole subtree.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          def smallest(node):
              if node is None:
                  return float("inf")
              return min(node.val, smallest(node.left), smallest(node.right))
        `,
      },
      {
        kind: "text",
        text: "The empty tree is the base case, and its value is a choice. Pick the value the combining step can swallow without changing the answer: infinity for a minimum, because `min` never picks it. Then a leaf needs no line of its own.",
      },
      {
        kind: "text",
        text: "A call returns only after both of its children have, so answers appear in postorder: leaves first, the root last.",
      },
      {
        kind: "text",
        text: "Some questions want the best value over every node, not the value at the root. Then each call does two jobs: it returns what its parent needs, and it compares what it computed at its own node with a best-so-far variable. Those two numbers are often different, so keep them in different names.",
      },
      {
        kind: "text",
        text: "Two trees can be walked together: each call takes one node from each and recurses on the pairs of children that should match. One pass that does constant work per call is O(n) time and O(h) stack. Calling a whole-subtree helper from every node repeats work; count how much before you write it that way.",
      },
    ],
    links: [
      {
        title: "Return Values",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/return-values",
      },
      {
        title: "Maximum Depth of Binary Tree",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/maximum-depth-of-binary-tree",
      },
      {
        title: "Diameter of a Binary Tree",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/diameter-of-a-binary-tree",
      },
      {
        title: "Calculate Tilt",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/calculate-tilt",
      },
      {
        title: "Longest Univalue Path",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/longest-univalue-path",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "child-answers",
        title: "Answer from children",
        statement: "Phrase the answer for a node in terms of the answers its children return.",
        opening:
          '"How many nodes in a tree have exactly one child? Say what one call returns and how it builds that from what its two children return."',
        level4:
          '"A call returns the count for its own subtree. It adds the counts its two children return, then adds one more if exactly one of its children is missing. The empty tree returns 0, so a leaf comes out as 0 with no line of its own. Every node is visited once, so it is O(n) time and O(h) stack, and on a chain of n nodes the stack is n deep. I would not collect the nodes in a list and count afterwards: the returned count already carries everything the parent needs."',
        belowLevel4:
          "The player describes walking the tree and counting into a global, and cannot say what one call returns to its parent.",
      },
      {
        id: "empty-value",
        title: "The empty-tree value",
        statement:
          "Choose the value returned for an empty subtree so that the combining step needs no special case.",
        opening:
          '"A function returns the product of every value in a tree. What should it return for an empty tree, and what happens if it returns 0?"',
        level4:
          '"It should return 1, because multiplying by 1 changes nothing. With 0, every leaf has two empty children, so every product collapses to 0. The rule is to return the identity of the combining step: 0 for a sum, 1 for a product, minus infinity for a maximum, -1 for a height counted in edges. Some questions have no such value. Counting leaves is one: a leaf and a node with one child both have missing children, so the leaf needs its own case. It is still one O(n) pass."',
        belowLevel4:
          "The player adds a leaf check to every function by habit, or picks the empty value by trying numbers until one example works.",
      },
      {
        id: "trace-up",
        title: "Values on the way up",
        statement: "Trace the values returned up the tree, from the leaves to the root.",
        opening:
          '"`f(node)` returns 0 for an empty tree, and otherwise `node.val - f(node.left) - f(node.right)`. The root is 43, its children are 26 and 37, and 37 has a left child 33. What does each call return, and in what order?"',
        level4:
          '"26 is a leaf, so it returns 26 first. Then 33 returns 33, then 37 returns 37 minus 33, which is 4, and last the root returns 43 minus 26 minus 4, which is 13. They come back in postorder, because a call returns only after both of its children have. Three node frames are on the stack while 33 is handled. Preorder would list 43, 26, 37, 33, but a value cannot be returned before its children\'s values exist."',
        belowLevel4:
          "The player gives the values in preorder, or computes the root's value before its children's.",
      },
      {
        id: "two-trees",
        title: "Two trees at once",
        statement: "Recurse on two trees at once to compare structure.",
        opening:
          '"Two trees are given. Say whether they have the same shape and every node of the second holds twice the value of the matching node of the first."',
        level4:
          '"One function takes a node from each tree. If both are None it returns True. If exactly one is None the shapes differ, so False. Otherwise the second value must equal twice the first, and then I recurse on the two left children and the two right children and join them with `and`, which stops at the first mismatch. That is O(n) for the smaller tree and O(h) stack. The order of the base cases matters: checking `a is None` alone first would call two trees equal when only the second has a node there."',
        belowLevel4:
          "The player serialises both trees into lists and compares the lists, or forgets the case where exactly one side is empty.",
      },
      {
        id: "return-vs-best",
        title: "Return against best",
        statement:
          "Separate what a call returns to its parent from what it contributes to a best-so-far answer.",
        opening:
          '"At each node, take the absolute difference between the sum of its left subtree and the sum of its right subtree. Find the largest such difference in the tree. What does each call return, and what does it record?"',
        level4:
          '"Each call returns the sum of its own subtree, because that is what its parent needs to work out its own difference. It records the difference between its two children\'s sums in a best-so-far variable, using max. Those are different numbers: returning the difference would hand the parent something it cannot use. An empty subtree returns 0. One pass, O(n) time and O(h) stack. The answer can come from any node, not only the root, which is why it lives outside the return value."',
        belowLevel4:
          "The player returns the best value up the tree, or keeps the best only at the root.",
      },
      {
        id: "recompute-cost",
        title: "Recomputing costs O(n^2)",
        statement:
          "Explain why recomputing height at every node is O(n^2) and the combined version is O(n).",
        opening:
          '"A program fills in a `size` field on every node by calling a separate `size(node)` helper at each node. What does that cost on a chain of 2,000 nodes, and how would you make it O(n)?"',
        level4:
          "\"The helper visits the whole subtree below the node it is given. On a chain those subtrees have 2,000, 1,999 and so on down to 1 nodes, so the total is n(n + 1) / 2, about two million visits: O(n squared). On a balanced tree it is O(n log n), because each node is counted once per ancestor. The fix is one postorder pass where each call returns its subtree size, 1 plus its children's sizes, and writes it on the node on the way out: O(n). On that chain the recursion is 2,000 frames deep, past Python's default limit, so I would use an explicit stack there.\"",
        belowLevel4:
          "The player says the helper is O(n) so the whole thing is O(n), or cannot say which tree shape is the worst case.",
      },
    ],
  },

  drills: [
    {
      id: "heaviest-trace",
      type: "trace",
      title: "heaviest on seven nodes",
      subskills: ["trace-up", "child-answers"],
      prompt: [
        "`heaviest(node)` returns the largest total of values on a path from `node` down to a leaf. Every value is positive.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        def heaviest(node):
            if node is None:
                return 0
            left = heaviest(node.left)
            right = heaviest(node.right)
            return node.val + max(left, right)

        root = Node(5, Node(3, Node(9), Node(4, Node(7))), Node(8, None, Node(1)))
        print(heaviest(root))
      `),
      checkpoints: [
        {
          question: "List the values returned from line 12, in the order the calls return.",
          answer:
            "9, 7, 11, 14, 1, 9, 19: node 9, node 7, node 4, node 3, node 1, node 8, the root.",
          check: {
            kind: "value",
            expr: "node.val + max(left, right)",
            expected: "[9, 7, 11, 14, 1, 9, 19]",
            at: { line: 12, hit: "all" },
          },
        },
        {
          question: "What are `left` and `right` in the frame for node 3 when it reaches line 12?",
          answer: "`left` is 9 and `right` is 11.",
          check: {
            kind: "value",
            expr: "(left, right)",
            expected: "(9, 11)",
            at: { line: 12, when: "node.val == 3" },
          },
        },
        {
          question: "How many `heaviest` frames are on the stack at the deepest point of the run?",
          answer: "5: the root, 3, 4, 7, and the empty left child of 7.",
          check: {
            kind: "value",
            expr: 'call_stack().count("heaviest")',
            expected: "5",
            at: { line: 9, hit: "deepest" },
          },
        },
        {
          question: "How many times does line 9 run?",
          answer: "8. The tree has 7 nodes and 8 empty children.",
          check: { kind: "runs", line: 9, expected: 8 },
        },
        {
          question: "What is printed?",
          answer: "`19`",
          check: { kind: "stdout", expected: "19\n" },
        },
        {
          question:
            "Node 8 has no left child, so its frame gets `left = 0`. Why is 0 safe here, and when would it give a wrong answer?",
          answer:
            "Every value is positive, so a real path always beats 0 and `max` picks the real child. With negative values, 0 would let a path end at a node that has one child, which is not a leaf. The empty value would then have to be minus infinity, and a leaf would need its own case returning its value.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "empty-returns-one",
      type: "predict",
      title: "total with the wrong empty value",
      subskills: ["empty-value"],
      prompt: [
        "`total(node)` is meant to return the sum of every value in the tree.",
        "Give the output without running the code.",
      ],
      program: withNode(py`
        def total(node):
            if node is None:
                return 1
            return node.val + total(node.left) + total(node.right)

        root = Node(6, Node(2), Node(5, None, Node(3)))
        print(total(root))
        print(total(Node(10)))
      `),
      expected: { kind: "prints", stdout: "21\n12\n" },
      explanation: [
        "The four values sum to 16, and every empty child adds 1. The tree has 5 empty children, so the result is 21.",
        "A single node has two empty children, so `Node(10)` gives 12.",
        "A tree of n nodes always has n + 1 empty children, so the error grows with the tree.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints the true sums.",
          line: 9,
          replacement: "return 0",
          expected: { kind: "prints", stdout: "16\n10\n" },
        },
      ],
    },
    {
      id: "leaves-need-a-case",
      type: "predict",
      title: "Counting leaves with no leaf case",
      subskills: ["empty-value", "child-answers"],
      prompt: [
        "`leaves(node)` is meant to count the nodes that have no children.",
        "Give the output without running the code.",
      ],
      program: withNode(py`
        def leaves(node):
            if node is None:
                return 0
            return leaves(node.left) + leaves(node.right)

        root = Node(7, Node(0, Node(2)), Node(4, Node(1), Node(9)))
        print(leaves(root))
      `),
      expected: { kind: "prints", stdout: "0\n" },
      explanation: [
        "The only value any call ever creates is the 0 from line 9, so every sum is 0.",
        "No empty value fixes it. Whatever value c the empty tree returns, the result is c times the number of empty children, 7c here, and node 0, which has one child, contributes c just like a leaf's missing side does. A leaf needs its own case.",
      ],
      followUps: [
        {
          question:
            "Replace line 10 with a leaf case followed by the same return, so that it prints `3`.",
          line: 10,
          replacement:
            "if node.left is None and node.right is None:\n    return 1\nreturn leaves(node.left) + leaves(node.right)",
          expected: { kind: "prints", stdout: "3\n" },
        },
      ],
    },
    {
      id: "weigh-order",
      type: "predict",
      title: "Printing as each call returns",
      subskills: ["trace-up"],
      prompt: ["Give the output without running the code."],
      program: withNode(py`
        def weigh(node):
            if node is None:
                return 0
            s = node.val + weigh(node.left) + weigh(node.right)
            print(node.val, s)
            return s

        weigh(Node(8, Node(1, None, Node(6)), Node(3, Node(2))))
      `),
      expected: { kind: "prints", stdout: "6 6\n1 7\n2 2\n3 5\n8 20\n" },
      explanation: [
        "A node prints only after both of its calls have returned, so the lines come out in postorder: 6, 1, 2, 3, then the root 8.",
        "Each line shows the node and the sum of its subtree: 1 gets 6 from its right child, 3 gets 2 from its left child, and the root adds 7 and 5 to its own 8.",
      ],
    },
    {
      id: "drop-combine",
      type: "implement",
      title: "The combining line of drop",
      subskills: ["child-answers", "empty-value"],
      prompt: [
        "A hanging mobile is stored as a binary tree. `drop(node)` returns the number of strings on the longest way down from `node` to a piece with nothing below it: a piece hanging alone has a drop of 0.",
        "The base case is written: the empty tree returns -1. Replace `pass` with the line that combines the children's answers.",
      ],
      starter: withNode(py`
        def drop(node):
            if node is None:
                return -1
            pass
      `),
      tests: [
        { call: "drop(None)", expected: "-1" },
        { call: "drop(Node(1))", expected: "0" },
        { call: "drop(Node(1, Node(2)))", expected: "1" },
        { call: "drop(Node(1, Node(2, None, Node(3)), Node(4)))", expected: "2" },
        { call: "drop(Node(1, Node(2), Node(3, Node(4, Node(5)))))", expected: "3" },
      ],
      reference: withNode(py`
        def drop(node):
            if node is None:
                return -1
            return 1 + max(drop(node.left), drop(node.right))
      `),
      alsoAccepted: [
        withNode(py`
          def drop(node):
              if node is None:
                  return -1
              left = drop(node.left)
              right = drop(node.right)
              if left > right:
                  return left + 1
              return right + 1
        `),
      ],
      wrong: [
        {
          why: "Forgets the string from `node` to its child, so every answer stays -1.",
          code: withNode(py`
            def drop(node):
                if node is None:
                    return -1
                return max(drop(node.left), drop(node.right))
          `),
        },
        {
          why: "Adds the two branches instead of taking the longer one, so a lone piece gets 1 + (-1) + (-1) = -1.",
          code: withNode(py`
            def drop(node):
                if node is None:
                    return -1
                return 1 + drop(node.left) + drop(node.right)
          `),
        },
        {
          why: "Follows only the left side, so a longer right side is never seen.",
          code: withNode(py`
            def drop(node):
                if node is None:
                    return -1
                return 1 + drop(node.left)
          `),
        },
      ],
    },
    {
      id: "gap-best",
      type: "implement",
      title: "The update of the best in widest_gap",
      subskills: ["return-vs-best"],
      prompt: [
        "The gap at a node is the absolute difference between the drops of its left and right subtrees, where an empty subtree has a drop of -1 and a lone node 0. `widest_gap(root)` returns the largest gap at any node, or 0 for an empty tree.",
        "The inner `drop` already returns the right value to its parent. Replace `pass` with the line that updates `best`. `nonlocal best` lets the inner function assign to the `best` of the outer one.",
      ],
      starter: withNode(py`
        def widest_gap(root):
            best = 0

            def drop(node):
                nonlocal best
                if node is None:
                    return -1
                left = drop(node.left)
                right = drop(node.right)
                pass
                return 1 + max(left, right)

            drop(root)
            return best
      `),
      tests: [
        { call: "widest_gap(None)", expected: "0" },
        { call: "widest_gap(Node(1))", expected: "0" },
        { call: "widest_gap(Node(1, Node(2)))", expected: "1" },
        { call: "widest_gap(Node(1, None, Node(2, None, Node(3))))", expected: "2" },
        {
          call: "widest_gap(Node(1, Node(2, Node(3, Node(4))), Node(5, Node(6), Node(7))))",
          expected: "2",
        },
      ],
      reference: withNode(py`
        def widest_gap(root):
            best = 0

            def drop(node):
                nonlocal best
                if node is None:
                    return -1
                left = drop(node.left)
                right = drop(node.right)
                best = max(best, abs(left - right))
                return 1 + max(left, right)

            drop(root)
            return best
      `),
      alsoAccepted: [
        withNode(py`
          def widest_gap(root):
              best = 0

              def drop(node):
                  nonlocal best
                  if node is None:
                      return -1
                  left = drop(node.left)
                  right = drop(node.right)
                  if abs(left - right) > best:
                      best = abs(left - right)
                  return 1 + max(left, right)

              drop(root)
              return best
        `),
      ],
      wrong: [
        {
          why: "Overwrites `best` at every node, so only the root's gap survives: the last test's widest gap is at node 2, not the root.",
          code: withNode(py`
            def widest_gap(root):
                best = 0

                def drop(node):
                    nonlocal best
                    if node is None:
                        return -1
                    left = drop(node.left)
                    right = drop(node.right)
                    best = abs(left - right)
                    return 1 + max(left, right)

                drop(root)
                return best
          `),
        },
        {
          why: "Drops the `abs`, so a tree that leans right has only negative differences and the answer stays 0.",
          code: withNode(py`
            def widest_gap(root):
                best = 0

                def drop(node):
                    nonlocal best
                    if node is None:
                        return -1
                    left = drop(node.left)
                    right = drop(node.right)
                    best = max(best, left - right)
                    return 1 + max(left, right)

                drop(root)
                return best
          `),
        },
      ],
    },
    {
      id: "gap-returned",
      type: "predict",
      title: "Returning the gap instead of the drop",
      subskills: ["return-vs-best"],
      prompt: [
        "This `widest_gap` has one line changed from a correct version: the inner `drop` returns the gap at its node instead of its drop. `nonlocal best` lets the inner function assign to the `best` of the outer one.",
        "Give the output without running the code. The correct version prints `3`, then `2`.",
      ],
      program: withNode(py`
        def widest_gap(root):
            best = 0

            def drop(node):
                nonlocal best
                if node is None:
                    return -1
                left = drop(node.left)
                right = drop(node.right)
                best = max(best, abs(left - right))
                return abs(left - right)

            drop(root)
            return best

        print(widest_gap(Node(4, Node(9, Node(5, Node(3), Node(7)), Node(1)))))
        print(widest_gap(Node(8, Node(3, Node(1, Node(6))), Node(2))))
      `),
      expected: { kind: "prints", stdout: "1\n2\n" },
      explanation: [
        "In the first tree, nodes 3, 7 and 1 have a gap of 0, so they return 0 where they should return a drop of 0: the same number, by luck. Node 5 then returns its gap 0 instead of its drop 1, so node 9 sees two children that look equal and returns 0 instead of 2.",
        "The root then sees 0 on the left and -1 on the right, a gap of 1, where the real gap is 3.",
        "In the second tree the wrong numbers happen to give the right answer. A bug that passes one test can fail the next, so trace what each call returns, not only the final answer.",
      ],
      followUps: [
        {
          question: "Change one line so that both answers are right.",
          line: 17,
          replacement: "return 1 + max(left, right)",
          expected: { kind: "prints", stdout: "3\n2\n" },
        },
      ],
    },
    {
      id: "best-total-trace",
      type: "trace",
      title: "best_total with a best so far",
      subskills: ["return-vs-best", "trace-up"],
      prompt: [
        "A charity's fundraising teams form a binary tree. Each node holds one team's takings for the week, which can be a loss. A team's total is its own takings plus those of every team below it. `best_total(root)` returns the largest total of any team.",
        "`nonlocal best` lets the inner function assign to the `best` of the outer one. Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        def best_total(root):
            best = float("-inf")

            def total(node):
                nonlocal best
                if node is None:
                    return 0
                s = node.val + total(node.left) + total(node.right)
                best = max(best, s)
                return s

            total(root)
            return best

        root = Node(-3, Node(8, Node(-2), Node(5)), Node(4, None, Node(-6)))
        print(best_total(root))
      `),
      checkpoints: [
        {
          question: "List the values returned from line 16, in the order the calls return.",
          answer: "-2, 5, 11, -6, -2, 6: nodes -2, 5, 8, -6, 4 and the root, -3.",
          check: {
            kind: "value",
            expr: "s",
            expected: "[-2, 5, 11, -6, -2, 6]",
            at: { line: 16, hit: "all" },
          },
        },
        {
          question: "What is `best` just after each node finishes, in the order the calls return?",
          answer: "-2, 5, 11, 11, 11, 11.",
          check: {
            kind: "value",
            expr: "best",
            expected: "[-2, 5, 11, 11, 11, 11]",
            at: { line: 16, hit: "all" },
          },
        },
        {
          question:
            "When the call on 4 finishes, what does it return to its parent, and what is `best`?",
          answer: "It returns -2, its own 4 plus the -6 below it, and `best` stays 11.",
          check: {
            kind: "value",
            expr: "(s, best)",
            expected: "(-2, 11)",
            at: { line: 16, when: "node.val == 4" },
          },
        },
        {
          question: "What is printed?",
          answer: "`11`",
          check: { kind: "stdout", expected: "11\n" },
        },
        {
          question: "Why does `total` return `s` and not `best`?",
          answer:
            "The parent needs the full total of each child's subtree to work out its own. `best` may come from a different branch, as 11 does here, and adding it would count teams that are not below the parent.",
          check: { kind: "judged" },
        },
        {
          question:
            "Line 8 is changed to `best = 0`. What would a tree in which every team made a loss print?",
          answer:
            "0, a total no team has. With minus infinity the first real total always replaces it, so the least bad total comes back.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "recompute-count",
      type: "trace",
      title: "total_gap with a helper at every node",
      subskills: ["recompute-cost"],
      prompt: [
        "`total_gap(node)` adds up the gap at every node, calling the helper `drop` on both children of each node. The tree is a chain of six nodes, each the left child of the one before.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        def drop(node):
            if node is None:
                return -1
            return 1 + max(drop(node.left), drop(node.right))

        def total_gap(node):
            if node is None:
                return 0
            here = abs(drop(node.left) - drop(node.right))
            return here + total_gap(node.left) + total_gap(node.right)

        chain = None
        for v in [6, 5, 4, 3, 2, 1]:
            chain = Node(v, chain)
        print(total_gap(chain))
      `),
      checkpoints: [
        {
          question: "What is `here` at the root, node 1?",
          answer: "5: its left subtree has a drop of 4 and its right side is empty, -1.",
          check: {
            kind: "value",
            expr: "here",
            expected: "5",
            at: { line: 15, moment: "after", when: "node.val == 1" },
          },
        },
        {
          question: "What is printed?",
          answer: "`15`: the gaps are 5, 4, 3, 2, 1 and 0.",
          check: { kind: "stdout", expected: "15\n" },
        },
        {
          question: "How many times does line 8, the first line of `drop`, run?",
          answer:
            "42. At the node with k nodes below it, `drop` makes 2k + 1 calls on the left and 1 on the right, and k runs from 5 down to 0.",
          check: { kind: "runs", line: 8, expected: 42 },
        },
        {
          question: "How many times does line 15 run?",
          answer: "6, once for each node.",
          check: { kind: "runs", line: 15, expected: 6 },
        },
        {
          question:
            "For a chain of n nodes, how many calls does `drop` make in total, and what is that in Big-O?",
          answer:
            "n(n + 1): 42 for 6 nodes, 110 for 10. That is O(n squared), because every node pays for a walk over everything below it.",
          check: { kind: "judged" },
        },
        {
          question:
            "Rewrite the idea so each call returns its drop and its subtree's total together. How many calls does that make on this chain?",
          answer:
            "13: one per node and one per empty child, 2n + 1. Each call returns a pair, the parent adds its own gap to the two totals, and the whole run is O(n).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "mirror-trace",
      type: "trace",
      title: "mirror on two pairs of trees",
      subskills: ["two-trees"],
      prompt: [
        "`mirror(a, b)` says whether tree `b` is tree `a` flipped left to right, with the same values.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        def mirror(a, b):
            if a is None and b is None:
                return True
            if a is None or b is None:
                return False
            if a.val != b.val:
                return False
            return mirror(a.left, b.right) and mirror(a.right, b.left)

        x = Node(2, Node(7, None, Node(4)), Node(5))
        y = Node(2, Node(5), Node(7, Node(4)))
        z = Node(2, Node(5), Node(7, None, Node(4)))
        print(mirror(x, y))
        print(mirror(x, z))
      `),
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`True`, then `False`.",
          check: { kind: "stdout", expected: "True\nFalse\n" },
        },
        {
          question: "How many times does line 8 run in the whole program?",
          answer:
            "12: 9 calls for `x` against `y`, one per pair of matching positions, and 3 for `x` against `z`.",
          check: { kind: "runs", line: 8, expected: 12 },
        },
        {
          question:
            "In the second call, line 11 is the first to return `False`. What are `a` and `b.val` there?",
          answer:
            "`None` and 4: the empty left child of 7 in `x` against the 4 on the right of 7 in `z`, so one side is empty and the other is not.",
          check: {
            kind: "value",
            expr: "(a, b.val)",
            expected: "(None, 4)",
            at: { line: 11 },
          },
        },
        {
          question: "How many times does line 12 compare two values in the whole program?",
          answer:
            "6: four pairs of nodes in the first call and two in the second. The 5s are never compared in the second call, because the left half returned `False` and `and` never evaluates its right side.",
          check: { kind: "runs", line: 12, expected: 6 },
        },
        {
          question:
            "Why must the test for both being `None` come before the test for either being `None`?",
          answer:
            "Line 10 is true when both are empty, so it would return `False` for two empty subtrees that do match.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "fits-inside",
      type: "implement",
      title: "fits_inside(a, b)",
      subskills: ["two-trees"],
      prompt: [
        "A florist arranges flowers on a wire frame shaped like a binary tree. A design `a` fits on frame `b` when every position that holds a node in `a` also holds a node in `b`. Values do not matter.",
        "Write `fits_inside(a, b)`, which returns `True` when `a` fits on `b`. An empty design fits any frame.",
      ],
      starter: withNode(py`
        def fits_inside(a, b):
            pass
      `),
      tests: [
        { call: "fits_inside(None, None)", expected: "True" },
        { call: "fits_inside(None, Node(1))", expected: "True" },
        { call: "fits_inside(Node(1), None)", expected: "False" },
        { call: "fits_inside(Node(1, Node(2)), Node(5, Node(6), Node(7)))", expected: "True" },
        { call: "fits_inside(Node(1, None, Node(2)), Node(5, Node(6)))", expected: "False" },
        {
          call: "fits_inside(Node(1, Node(2, None, Node(3))), Node(1, Node(2, Node(3)), Node(4)))",
          expected: "False",
        },
      ],
      reference: withNode(py`
        def fits_inside(a, b):
            if a is None:
                return True
            if b is None:
                return False
            return fits_inside(a.left, b.left) and fits_inside(a.right, b.right)
      `),
      wrong: [
        {
          why: "Requires the same shape on both sides, so a small design on a larger frame is rejected.",
          code: withNode(py`
            def fits_inside(a, b):
                if a is None or b is None:
                    return a is None and b is None
                return fits_inside(a.left, b.left) and fits_inside(a.right, b.right)
          `),
        },
        {
          why: "Checks only the two roots and never recurses, so a design that sticks out lower down passes.",
          code: withNode(py`
            def fits_inside(a, b):
                return a is None or b is not None
          `),
        },
        {
          why: "Pairs the left of `a` with the right of `b`, which tests a mirror image instead.",
          code: withNode(py`
            def fits_inside(a, b):
                if a is None:
                    return True
                if b is None:
                    return False
                return fits_inside(a.left, b.right) and fits_inside(a.right, b.left)
          `),
        },
      ],
    },
    {
      id: "up-or-down",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["child-answers", "return-vs-best", "two-trees"],
      prompt: [
        "Each statement is shown without a label.",
        "Decide whether the information flows up from children, down from ancestors, or neither. Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A quiz app stores its follow-up questions as a binary tree. The designer needs the height of the tree to size the progress bar.",
          answer: "Up: DFS return values",
          subconcept: "dsa.binary-trees.dfs-return-values",
          why: '"Height" of a subtree is built from the heights its two children return.',
        },
        {
          text: "Two copies of a decision tree were saved a day apart, and someone may have reworded the labels since. The reviewer asks: are the two trees the same shape, labels aside?",
          answer: "Up: DFS return values",
          subconcept: "dsa.binary-trees.dfs-return-values",
          why: '"Are the two trees the same" shape: one call takes a node from each tree and returns whether the two subtrees match.',
        },
        {
          text: "A relay network is wired as a binary tree. Report the longest path between any two nodes, counted in stations rather than links.",
          answer: "Up: DFS return values",
          subconcept: "dsa.binary-trees.dfs-return-values",
          why: '"Longest path between any two nodes": each call returns its longest branch to its parent and records the path that joins its two branches as a best so far.',
        },
        {
          text: "A shop's category tree loads slowly when one side is much deeper than the other. Report whether the tree is balanced at every node.",
          answer: "Up: DFS return values",
          subconcept: "dsa.binary-trees.dfs-return-values",
          why: '"Balanced" at every node needs each subtree\'s height, returned up together with a verdict.',
        },
        {
          text: "A puzzle book's hint tree must not go deeper than five levels. Report the depth of the deepest hint.",
          answer: "Up: DFS return values",
          accept: ["Neither: level-order BFS"],
          subconcept: "dsa.binary-trees.dfs-return-values",
          why: 'The "depth" of the whole tree is a height: the deepest point below each node comes back from its children.',
        },
        {
          text: "A menu stored as a tree is drawn with an indent for each item. Work out the depth of the node for every item.",
          answer: "Down: passing values down",
          subconcept: "dsa.binary-trees.dfs-passing-values-down",
          why: '"Depth of the node" is known only from above: each call passes its own depth plus one to its children, DSA-P2.3.',
        },
        {
          text: "In a company tree, flag each employee whose salary is larger than every ancestor's in the chain of managers above them.",
          answer: "Down: passing values down",
          subconcept: "dsa.binary-trees.dfs-passing-values-down",
          why: '"Larger than every ancestor" needs the largest value on the path so far, passed down, DSA-P2.3.',
        },
        {
          text: "Print a family tree level by level, oldest generation first, one line per generation.",
          answer: "Neither: level-order BFS",
          subconcept: "dsa.binary-trees.level-order-bfs",
          why: '"Level by level" is a queue that handles one level at a time, DSA-P2.6.',
        },
        {
          text: "Buses leave at minutes kept in a binary search tree. Give the last bus that leaves at or before minute 75.",
          answer: "Neither: one search path in a BST",
          subconcept: "dsa.binary-trees.binary-search-trees",
          why: '"Binary search tree" with one target follows a single path, left or right at each node, and gathers nothing from whole subtrees, DSA-P2.5.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "tree", type: "tree" },
      { id: "stack", type: "frames" },
    ],
    programs: [
      {
        id: "heaviest",
        code: py`
          def heaviest(node):
              if node is None:
                  return 0
              left = heaviest(node.left)
              right = heaviest(node.right)
              return node.val + max(left, right)
        `,
        bind: [
          {
            type: "tree",
            shape: "binary",
            expr: "root",
            pointers: [{ name: "node", expr: "node" }],
          },
          { type: "frames", names: ["left", "right"] },
        ],
      },
      {
        id: "widest-gap",
        code: py`
          def widest_gap(root):
              best = 0

              def drop(node):
                  nonlocal best
                  if node is None:
                      return -1
                  left = drop(node.left)
                  right = drop(node.right)
                  best = max(best, abs(left - right))
                  return 1 + max(left, right)

              drop(root)
              return best
        `,
        bind: [
          {
            type: "tree",
            shape: "binary",
            expr: "tree",
            pointers: [{ name: "node", expr: "node" }],
          },
          { type: "frames", names: ["best", "left", "right"] },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "heaviest on five nodes",
        program: "heaviest",
        setup: py`
          class Node:
              def __init__(self, val, left=None, right=None):
                  self.val = val
                  self.left = left
                  self.right = right

          root = Node(2, Node(6, None, Node(1)), Node(4, Node(5)))
        `,
        call: "heaviest(root)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Start at the root, 2: it is not empty.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t1",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 1,
              },
            ],
            caption: "Call on 6, the left child of 2: push a frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 1,
              },
            ],
            caption: "Call on the empty left child of 6.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 3,
              },
            ],
            caption: "An empty tree returns 0.",
            returns: 0,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 4,
              },
            ],
            caption: "6 gets 0 back from its left side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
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
            line: 1,
            event: "call",
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 1,
              },
            ],
            caption: "Call on 1, the right child of 6: push a frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 1,
              },
            ],
            caption: "Call on the empty left child of 1.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 3,
              },
            ],
            caption: "An empty tree returns 0.",
            returns: 0,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 4,
              },
            ],
            caption: "1 gets 0 back from its left side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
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
            line: 1,
            event: "call",
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 1,
              },
            ],
            caption: "Call on the empty right child of 1.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 3,
              },
            ],
            caption: "An empty tree returns 0.",
            returns: 0,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 5,
              },
            ],
            caption: "1 gets 0 back from its right side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                      {
                        name: "right",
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
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 6,
              },
            ],
            caption: "1 returns 1 + max(0, 0) = 1.",
            returns: 1,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                      {
                        name: "right",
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
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 5,
              },
            ],
            caption: "6 gets 1 back from its right side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                      {
                        name: "right",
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
            stack: [
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 6,
              },
            ],
            caption: "6 returns 6 + max(0, 1) = 7.",
            returns: 7,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                      {
                        name: "right",
                        value: 1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
            ask: {
              kind: "value",
              prompt: "What does the call on 6 return?",
              answer: "7",
              check: {
                expr: "node.val + max(left, right)",
                expected: "7",
              },
            },
          },
          {
            line: 4,
            caption: "2 gets 7 back from its left side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t1",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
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
            line: 1,
            event: "call",
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 1,
              },
            ],
            caption: "Call on 4, the right child of 2: push a frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 1,
              },
            ],
            caption: "Call on 5, the left child of 4: push a frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 1,
              },
            ],
            caption: "Call on the empty left child of 5.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 3,
              },
            ],
            caption: "An empty tree returns 0.",
            returns: 0,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 4,
              },
            ],
            caption: "5 gets 0 back from its left side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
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
            line: 1,
            event: "call",
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 1,
              },
            ],
            caption: "Call on the empty right child of 5.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 3,
              },
            ],
            caption: "An empty tree returns 0.",
            returns: 0,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 5,
              },
            ],
            caption: "5 gets 0 back from its right side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                      {
                        name: "right",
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
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 4,
              },
              {
                function: "heaviest",
                line: 6,
              },
            ],
            caption: "5 returns 5 + max(0, 0) = 5.",
            returns: 5,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    note: 5,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 0,
                      },
                      {
                        name: "right",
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
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 4,
              },
            ],
            caption: "4 gets 5 back from its left side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    note: 5,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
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
            line: 1,
            event: "call",
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 1,
              },
            ],
            caption: "Call on the empty right child of 4.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    note: 5,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 5,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 3,
              },
            ],
            caption: "An empty tree returns 0.",
            returns: 0,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    note: 5,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 5,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 5,
              },
            ],
            caption: "4 gets 0 back from its right side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    note: 5,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 5,
                      },
                      {
                        name: "right",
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
            stack: [
              {
                function: "heaviest",
                line: 5,
              },
              {
                function: "heaviest",
                line: 6,
              },
            ],
            caption: "4 returns 4 + max(5, 0) = 9.",
            returns: 9,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    note: 9,
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    note: 5,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                    ],
                  },
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 5,
                      },
                      {
                        name: "right",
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
            caption: "2 gets 9 back from its right side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    note: 9,
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    note: 5,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t1",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                      {
                        name: "right",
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
            caption: "2 returns 2 + max(7, 9) = 11.",
            returns: 11,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 2,
                    children: ["t2", "t3"],
                    note: 11,
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 6,
                    children: [null, "t4"],
                    note: 7,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 4,
                    children: ["t5", null],
                    note: 9,
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 5,
                    children: [null, null],
                    note: 5,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t1",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "heaviest",
                    vars: [
                      {
                        name: "left",
                        value: 7,
                      },
                      {
                        name: "right",
                        value: 9,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
            ask: {
              kind: "value",
              prompt: "What does the call on 2 return?",
              answer: "11",
              check: {
                expr: "node.val + max(left, right)",
                expected: "11",
              },
            },
          },
        ],
      },
      {
        id: "B",
        label: "widest_gap on five nodes",
        program: "widest-gap",
        setup: py`
          class Node:
              def __init__(self, val, left=None, right=None):
                  self.val = val
                  self.left = left
                  self.right = right

          tree = Node(1, Node(2, Node(3, None, Node(4))), Node(5))
        `,
        call: "widest_gap(tree)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "`best` starts at 0. Every `drop` frame shares this one variable.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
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
            caption: "Define the inner function `drop`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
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
            event: "call",
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 4,
              },
            ],
            caption: "Call `drop` on the root, 1.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t1",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            event: "call",
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 4,
              },
            ],
            caption: "Call on 2, the left child of 1.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            event: "call",
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 4,
              },
            ],
            caption: "Call on 3, the left child of 2.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            event: "call",
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 4,
              },
            ],
            caption: "Call on the empty left child of 3.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 7,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 7,
              },
            ],
            caption: "An empty tree returns -1.",
            returns: -1,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 8,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
            ],
            caption: "3 gets a drop of -1 from its left side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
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
            event: "call",
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 4,
              },
            ],
            caption: "Call on 4, the right child of 3.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            event: "call",
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 4,
              },
            ],
            caption: "Call on the empty left child of 4.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 7,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 7,
              },
            ],
            caption: "An empty tree returns -1.",
            returns: -1,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 8,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 8,
              },
            ],
            caption: "4 gets a drop of -1 from its left side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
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
            event: "call",
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 4,
              },
            ],
            caption: "Call on the empty right child of 4.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 7,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 7,
              },
            ],
            caption: "An empty tree returns -1.",
            returns: -1,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 9,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 9,
              },
            ],
            caption: "4 gets a drop of -1 from its right side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                      {
                        name: "right",
                        value: -1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 10,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 10,
              },
            ],
            caption: "The gap at 4 is 0, so `best` stays 0.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                      {
                        name: "right",
                        value: -1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 11,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 11,
              },
            ],
            caption: "4 returns 1 + max(-1, -1) = 0 to its parent, not its gap.",
            returns: 0,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                      {
                        name: "right",
                        value: -1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
            ],
            caption: "3 gets a drop of 0 from its right side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 0,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                      {
                        name: "right",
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
            line: 10,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 10,
              },
            ],
            caption: "The gap at 3 is |-1 - (0)| = 1, a new best.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                      {
                        name: "right",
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
            line: 11,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 11,
              },
            ],
            caption: "3 returns 1 + max(-1, 0) = 1 to its parent, not its gap.",
            returns: 1,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                      {
                        name: "right",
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
            line: 8,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 8,
              },
            ],
            caption: "2 gets a drop of 1 from its left side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                      {
                        name: "left",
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
            event: "call",
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 4,
              },
            ],
            caption: "Call on the empty right child of 2.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                      {
                        name: "left",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 7,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 7,
              },
            ],
            caption: "An empty tree returns -1.",
            returns: -1,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                      {
                        name: "left",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 9,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 9,
              },
            ],
            caption: "2 gets a drop of -1 from its right side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 1,
                      },
                      {
                        name: "left",
                        value: 1,
                      },
                      {
                        name: "right",
                        value: -1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 10,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 10,
              },
            ],
            caption: "The gap at 2 is |1 - (-1)| = 2, a new best.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 1,
                      },
                      {
                        name: "right",
                        value: -1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
            ask: {
              kind: "value",
              prompt: "What is `best` once this line has run?",
              answer: "2",
              check: {
                expr: "best",
                expected: "2",
              },
            },
          },
          {
            line: 11,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 11,
              },
            ],
            caption: "2 returns 1 + max(1, -1) = 2 to its parent, not its gap.",
            returns: 2,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 1,
                      },
                      {
                        name: "right",
                        value: -1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 8,
              },
            ],
            caption: "1 gets a drop of 2 from its left side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t1",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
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
            line: 4,
            event: "call",
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 4,
              },
            ],
            caption: "Call on 5, the right child of 1.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 4,
            event: "call",
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 4,
              },
            ],
            caption: "Call on the empty left child of 5.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 7,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 8,
              },
              {
                function: "drop",
                line: 7,
              },
            ],
            caption: "An empty tree returns -1.",
            returns: -1,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 8,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 8,
              },
            ],
            caption: "5 gets a drop of -1 from its left side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: -1,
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
            event: "call",
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 4,
              },
            ],
            caption: "Call on the empty right child of 5.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 7,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 7,
              },
            ],
            caption: "An empty tree returns -1.",
            returns: -1,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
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
            line: 9,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 9,
              },
            ],
            caption: "5 gets a drop of -1 from its right side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                      {
                        name: "right",
                        value: -1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 10,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 10,
              },
            ],
            caption: "The gap at 5 is 0, so `best` stays 2.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                      {
                        name: "right",
                        value: -1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 11,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 9,
              },
              {
                function: "drop",
                line: 11,
              },
            ],
            caption: "5 returns 1 + max(-1, -1) = 0 to its parent, not its gap.",
            returns: 0,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: -1,
                      },
                      {
                        name: "right",
                        value: -1,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 9,
              },
            ],
            caption: "1 gets a drop of 0 from its right side.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t1",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 2,
                      },
                      {
                        name: "right",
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
            line: 10,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 10,
              },
            ],
            caption: "The gap at 1 is 2, so `best` stays 2.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t1",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 2,
                      },
                      {
                        name: "right",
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
            line: 11,
            stack: [
              {
                function: "widest_gap",
                line: 13,
              },
              {
                function: "drop",
                line: 11,
              },
            ],
            caption: "The root returns its drop, 3, but nobody uses it.",
            returns: 3,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t1",
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "drop",
                    vars: [
                      {
                        name: "best",
                        value: 2,
                      },
                      {
                        name: "left",
                        value: 2,
                      },
                      {
                        name: "right",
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
            line: 13,
            caption: "`drop(root)` has finished; its return value is thrown away.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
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
            line: 14,
            caption: "Return `best`, 2: the widest gap is at node 2, not the root.",
            returns: 2,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 1,
                    children: ["t2", "t3"],
                    note: 3,
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", null],
                    note: 2,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 3,
                    children: [null, "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 4,
                    children: [null, null],
                    note: 0,
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
              {
                type: "frames",
                frames: [
                  {
                    name: "widest_gap",
                    vars: [
                      {
                        name: "best",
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
    ],
  },

  problems: [
    {
      order: 1,
      number: 104,
      title: "Maximum Depth of Binary Tree",
      url: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
      difficulty: "easy",
      lists: ["NC", "TI"],
      reason: "One value returned up from each child.",
    },
    {
      order: 2,
      number: 100,
      title: "Same Tree",
      url: "https://leetcode.com/problems/same-tree/",
      difficulty: "easy",
      lists: ["NC", "TI"],
      reason: "Recursion on two trees at once.",
    },
    {
      order: 3,
      number: 543,
      title: "Diameter of Binary Tree",
      url: "https://leetcode.com/problems/diameter-of-binary-tree/",
      difficulty: "easy",
      lists: ["NC"],
      reason: "One value returned to the parent and a different value kept as the best so far.",
    },
  ],

  exercises: [
    {
      id: "count-nodes",
      kind: "code",
      title: "count_nodes(root)",
      subskills: ["child-answers", "empty-value"],
      statement: [
        "A bonsai grower records each branching point of a tree as a node of a binary tree.",
        "Write `count_nodes(root)`, which returns the number of nodes in the tree. The empty tree has 0.",
      ],
      starter: withNode(py`
        def count_nodes(root):
            pass
      `),
      tests: [
        { call: "count_nodes(None)", expected: "0" },
        { call: "count_nodes(Node(3))", expected: "1" },
        { call: "count_nodes(Node(3, Node(1)))", expected: "2" },
        {
          call: "count_nodes(Node(1, Node(2, Node(4), Node(5)), Node(3, None, Node(6))))",
          expected: "6",
        },
        {
          call: "count_nodes(Node(1, None, Node(2, None, Node(3, None, Node(4)))))",
          expected: "4",
        },
      ],
      reference: withNode(py`
        def count_nodes(root):
            if root is None:
                return 0
            return 1 + count_nodes(root.left) + count_nodes(root.right)
      `),
      wrong: [
        {
          why: "Returns 1 for the empty tree, so it counts the empty children too: 2n + 1 in all.",
          code: withNode(py`
            def count_nodes(root):
                if root is None:
                    return 1
                return 1 + count_nodes(root.left) + count_nodes(root.right)
          `),
        },
        {
          why: "Counts only the leaves, because the node itself is added only when it has no children.",
          code: withNode(py`
            def count_nodes(root):
                if root is None:
                    return 0
                if root.left is None and root.right is None:
                    return 1
                return count_nodes(root.left) + count_nodes(root.right)
          `),
        },
      ],
    },
    {
      id: "is-balanced",
      kind: "code",
      title: "is_balanced(root) in one pass",
      subskills: ["recompute-cost", "return-vs-best"],
      statement: [
        "A tree is balanced when, at every node, the heights of the left and right subtrees differ by at most 1. The empty tree is balanced.",
        "Write `is_balanced(root)` in one pass: a helper returns the height of its subtree and whether that subtree is balanced, together, so no node's height is ever worked out twice. A hidden test counts how many times your code reads `left` and `right`, and allows at most four reads per node.",
      ],
      starter: withNode(py`
        def is_balanced(root):
            pass
      `),
      tests: [
        { call: "is_balanced(None)", expected: "True" },
        { call: "is_balanced(Node(1))", expected: "True" },
        { call: "is_balanced(Node(1, Node(2, Node(3))))", expected: "False" },
        {
          call: "is_balanced(Node(1, Node(2, Node(3, Node(4))), Node(5, Node(6, Node(7)))))",
          expected: "False",
        },
        {
          call: "is_balanced(Node(1, Node(2, Node(4), Node(5)), Node(3, Node(6))))",
          expected: "True",
        },
        {
          setup: py`
            reads = [0]

            class Counted(Node):
                @property
                def left(self):
                    reads[0] += 1
                    return self._left

                @left.setter
                def left(self, v):
                    self._left = v

                @property
                def right(self):
                    reads[0] += 1
                    return self._right

                @right.setter
                def right(self, v):
                    self._right = v

            def full(d):
                return None if d == 0 else Counted(d, full(d - 1), full(d - 1))

            t = full(6)
            reads[0] = 0
          `,
          call: "(is_balanced(t), reads[0] <= 4 * 63)",
          expected: "(True, True)",
        },
      ],
      reference: withNode(py`
        def is_balanced(root):
            def walk(node):
                if node is None:
                    return 0, True
                left_h, left_ok = walk(node.left)
                right_h, right_ok = walk(node.right)
                ok = left_ok and right_ok and abs(left_h - right_h) <= 1
                return 1 + max(left_h, right_h), ok

            return walk(root)[1]
      `),
      alsoAccepted: [
        withNode(py`
          def is_balanced(root):
              def height(node):
                  if node is None:
                      return 0
                  left = height(node.left)
                  if left == -1:
                      return -1
                  right = height(node.right)
                  if right == -1 or abs(left - right) > 1:
                      return -1
                  return 1 + max(left, right)

              return height(root) != -1
        `),
      ],
      wrong: [
        {
          why: "Recomputes the height of both children at every node, so it reads far more than four links per node: O(n log n) on this full tree and O(n squared) on a chain.",
          code: withNode(py`
            def height(node):
                if node is None:
                    return 0
                return 1 + max(height(node.left), height(node.right))

            def is_balanced(root):
                if root is None:
                    return True
                if abs(height(root.left) - height(root.right)) > 1:
                    return False
                return is_balanced(root.left) and is_balanced(root.right)
          `),
        },
        {
          why: "Checks the heights only at the root, so a tree that is lopsided inside but even at the top passes.",
          code: withNode(py`
            def is_balanced(root):
                def height(node):
                    if node is None:
                        return 0
                    return 1 + max(height(node.left), height(node.right))

                if root is None:
                    return True
                return abs(height(root.left) - height(root.right)) <= 1
          `),
        },
        {
          why: "Treats a difference of exactly 1 as unbalanced, so a tree with one short side fails.",
          code: withNode(py`
            def is_balanced(root):
                def walk(node):
                    if node is None:
                        return 0, True
                    left_h, left_ok = walk(node.left)
                    right_h, right_ok = walk(node.right)
                    ok = left_ok and right_ok and left_h == right_h
                    return 1 + max(left_h, right_h), ok

                return walk(root)[1]
          `),
        },
      ],
    },
  ],

  defence: [
    '"What does one call return to its parent, and why is that enough for the parent?"',
    '"What does your function return for an empty tree, and what would break if it returned something else?"',
    '"What are the time and the stack space, and what tree shape makes the stack deepest?"',
    '"Where does the best answer get recorded, and why is it not the value you return?"',
  ],
} satisfies SubconceptInput;
