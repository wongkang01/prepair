// DSA-P2.5 Binary Search Trees: written from its outline in CURRICULUM.md.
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
  id: "dsa.binary-trees.binary-search-trees",
  code: "DSA-P2.5",
  track: "dsa",
  tier: "platinum",
  subtier: 2,
  pattern: "Binary Trees",
  name: "Binary Search Trees",
  summary:
    "Use the ordering rule of a binary search tree, which holds for whole subtrees, to search one path in O(h), read the values in sorted order with an inorder walk, skip subtrees that cannot hold an answer, and validate a tree by passing an allowed range down.",
  buildsOn: [
    "dsa.binary-trees.tree-traversals",
    "dsa.binary-trees.dfs-passing-values-down",
    "dsa.searching-and-sorting.binary-search-basics",
  ],
  followedBy: [],

  triggers: ["binary search tree", "values in sorted order", "k-th smallest", "within the range"],

  primer: {
    body: [
      {
        kind: "text",
        text: "A binary search tree keeps one rule at every node: every value in its left subtree is smaller than it, and every value in its right subtree is larger. The rule is about whole subtrees, not only about a node and its two children.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          #       60
          #      /  \
          #    30    80
          #      \
          #       65    fine as a child of 30, but it sits left of 60: not a BST
        `,
      },
      {
        kind: "text",
        text: "To look for a value, compare it with the node: equal means found, smaller means go left, larger means go right. Each comparison rules out a whole subtree, so a search follows one path from the root and costs O(h). An insert walks the same path and hangs the new node where the path runs off the tree.",
      },
      {
        kind: "text",
        text: "An inorder traversal of a binary search tree lists its values in increasing order. Why that holds is worth writing in your own notes.",
      },
      {
        kind: "text",
        text: "The rule also tells a walk where not to go. When every value you want is larger than a node, nothing in that node's left subtree can be one of them.",
      },
      {
        kind: "text",
        text: "To check that a tree obeys the rule, pass down the open interval each node must lie in. The root may hold anything. Its left child must stay below the root, its right child above it, and each step down narrows the interval again.",
      },
    ],
    links: [
      {
        title: "Validate Binary Search Tree",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/validate-binary-search-tree",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "whole-subtree",
        title: "The rule for subtrees",
        statement:
          "State the BST property for a whole subtree, not only for a parent and its children.",
        opening:
          '"A tree has 56 at the root and 34 as its left child, and 34 has a right child 59. Every parent is in the right order with its own children. Is it a binary search tree?"',
        level4:
          '"No. The rule is about whole subtrees: everything in the left subtree of 56 must be smaller than 56, and 59 is not, even though it is a correct right child for 34. The practical failure is that a search for 59 goes right at the root and never finds it. Checking with a range passed down catches it in one O(n) pass with O(h) stack; comparing each parent with its children is also O(n) but gives the wrong verdict here. With repeated values I would also need a stated rule, such as equal values go right."',
        belowLevel4:
          "The player checks each node against its two children only and calls the tree valid.",
      },
      {
        id: "search-cost",
        title: "Search in O(h)",
        statement: "Search by going left or right, and give the cost as O(h).",
        opening:
          '"The keys 110, 120, 130 and so on up to 190 are inserted in increasing order into an empty binary search tree. How many comparisons does a search for 190 make, and what would a better insertion order give?"',
        level4:
          '"Every insert goes right, so the tree is a chain and the search compares 190 with all nine keys. A search is O(h), and here h is n - 1, so it is O(n). Inserting the middle key first and then the middles of each half gives a tree of height 3, so any search makes at most 4 comparisons: O(log n). The cost is always O(h); the insertion order decides h. A self-balancing tree keeps h at O(log n) whatever the order. A sorted list with binary search also finds a key in O(log n), but each insert into it is O(n)."',
        belowLevel4: "The player says a binary search tree search is always O(log n).",
      },
      {
        id: "inorder-sorted",
        title: "Inorder is sorted",
        statement: "Explain why an inorder traversal of a BST is sorted and use it.",
        opening:
          '"Why does an inorder traversal of a binary search tree come out sorted? Use that to merge two binary search trees into one sorted list."',
        level4:
          '"Inorder lists the whole left subtree, then the node, then the whole right subtree. Everything on the left is smaller than the node and everything on the right is larger, and the same holds inside each subtree, so by induction the list increases. For the merge I take each tree\'s inorder list, O(n) and O(m), and merge them with two pointers, O(n + m) in all. Sorting the joined values instead would be O((n + m) log(n + m)), so the order the trees already keep saves the sort. With an explicit stack per tree I could walk both in step and hold only O(h) nodes each."',
        belowLevel4:
          "The player knows the list comes out sorted but cannot say why, or sorts it again before using it.",
      },
      {
        id: "prune",
        title: "Skip a subtree",
        statement: "Skip a whole subtree when the BST property shows it cannot contain an answer.",
        opening:
          '"A binary search tree holds 2,000 product prices. You want every price from £74 to £79. Which subtrees can you skip, and what does the walk cost?"',
        level4:
          '"At a node below 74, its whole left subtree is below 74 too, so I skip it and go right only. At a node above 79 I skip its right subtree. Otherwise I report the node and go both ways. The walk only enters nodes on the two boundary paths plus the k prices in range, so it is O(h + k) instead of O(n) for a full traversal. If the tree had no ordering rule, no subtree could be skipped and I would have to visit all 2,000."',
        belowLevel4:
          "The player walks the whole tree and filters, or skips in the wrong direction.",
      },
      {
        id: "validate-range",
        title: "Validate with a range",
        statement: "Validate a BST by passing an allowed range down.",
        opening:
          '"Validate a binary search tree whose values may repeat, where an equal value must go to the right. What range does each child get, and which comparisons are strict?"',
        level4:
          '"Each call gets a lower and an upper bound, and the root starts with none. A node passes when lower <= value < upper: it may equal the lower bound, because an equal value is allowed in a right subtree, but it must stay strictly below the upper bound. The left child gets (lower, value) and the right child gets (value, upper), and the tree fails as soon as one node fails. One pass, O(n) time and O(h) stack. Checking that the inorder list never decreases is not enough here: an equal value placed on the left also gives a non-decreasing list."',
        belowLevel4:
          "The player passes ranges but tightens the wrong bound on one side, or uses strict comparisons on both ends.",
        followUps: [
          {
            when: "The player suggests comparing each node with its parent only.",
            ask: '"Take a right child of the root\'s left child. Which ancestors must it be compared with, and which one does your check miss?"',
          },
        ],
      },
    ],
  },

  drills: [
    {
      id: "search-and-insert",
      type: "trace",
      title: "find and insert on shelf numbers",
      subskills: ["search-cost"],
      prompt: [
        "`find` returns the values it compares on the way down. `insert` returns the root of the tree with `x` added.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        def find(node, x):
            steps = []
            while node is not None:
                steps.append(node.val)
                if x == node.val:
                    return steps
                if x < node.val:
                    node = node.left
                else:
                    node = node.right
            return steps

        def insert(node, x):
            if node is None:
                return Node(x)
            if x < node.val:
                node.left = insert(node.left, x)
            else:
                node.right = insert(node.right, x)
            return node

        root = None
        for v in [31, 17, 44, 9, 23, 38, 52]:
            root = insert(root, v)
        print(find(root, 23))
        print(find(root, 41))
        root = insert(root, 20)
        print(find(root, 20))
      `),
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[31, 17, 23]`, then `[31, 44, 38]`, then `[31, 17, 23, 20]`.",
          check: { kind: "stdout", expected: "[31, 17, 23]\n[31, 44, 38]\n[31, 17, 23, 20]\n" },
        },
        {
          question:
            "The search for 41 fails. If 41 were inserted, which node would it hang from, on which side, and how does the failed search show that?",
          answer:
            "From 38, on its right: the search ran off the tree there, and an insert follows the same path.",
          check: { kind: "judged" },
        },
        {
          question: "How many times does line 22 compare `x` with a node while 20 is inserted?",
          answer: "3: against 31, 17 and 23, the same path a search for 20 takes.",
          check: { kind: "runs", line: 22, when: "x == 20", expected: 3 },
        },
        {
          question: "Once 20 is in the tree, what is the value of its parent?",
          answer: "23.",
          check: {
            kind: "value",
            expr: "root.left.right.val if root.left.right.left.val == 20 else None",
            expected: "23",
          },
        },
        {
          question: "Is 20 the left child of that parent?",
          answer: "Yes: 20 is smaller than 23.",
          check: {
            kind: "value",
            expr: "root.left.right.left is not None and root.left.right.left.val == 20",
            expected: "True",
          },
        },
        {
          question: "How many `insert` frames are active when `Node(20)` is created?",
          format: "Count, a whole number",
          answer: "4: the calls for 31, 17 and 23, and the call on the empty left child of 23.",
          check: {
            kind: "value",
            expr: 'call_stack().count("insert")',
            expected: "4",
            at: { line: 21, when: "x == 20" },
          },
        },
        {
          question:
            "For a tree of height h, counted in edges from the root to the deepest node, how many values can one search compare `x` with at most, and why no more?",
          answer:
            "h + 1, one per level, because each comparison sends the search into one child and it never comes back.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "sorted-inserts",
      type: "trace",
      title: "Seven keys inserted in order",
      subskills: ["search-cost"],
      prompt: [
        "`chain` is built by inserting 1 to 7 in increasing order. `bushy` holds the same keys with 4 at the root.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        def insert(node, x):
            if node is None:
                return Node(x)
            if x < node.val:
                node.left = insert(node.left, x)
            else:
                node.right = insert(node.right, x)
            return node

        def comparisons(node, x):
            count = 0
            while node is not None:
                count += 1
                if x == node.val:
                    return count
                node = node.left if x < node.val else node.right
            return count

        chain = None
        for k in [1, 2, 3, 4, 5, 6, 7]:
            chain = insert(chain, k)
        bushy = Node(4, Node(2, Node(1), Node(3)), Node(6, Node(5), Node(7)))
        print(comparisons(chain, 7), comparisons(bushy, 7))
      `),
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`7 3`",
          check: { kind: "stdout", expected: "7 3\n" },
        },
        {
          question: "How many times does line 10 run while 7 is inserted into `chain`?",
          answer: "6: the new key is compared with every key already in the chain.",
          check: { kind: "runs", line: 10, when: "x == 7", expected: 6 },
        },
        {
          question: "How many times does line 10 run while the whole of `chain` is built?",
          answer: "21: 0 + 1 + 2 + 3 + 4 + 5 + 6.",
          check: { kind: "runs", line: 10, expected: 21 },
        },
        {
          question:
            "For n keys inserted in increasing order, give the height of the tree in edges and, in Big-O, the cost of one search and of building the whole tree.",
          answer:
            "The height is n - 1. One search is O(n), and building the tree is O(n squared), from 0 + 1 + ... + (n - 1) comparisons.",
          check: { kind: "judged" },
        },
        {
          question: "Give an insertion order of the keys 1 to 7 that builds `bushy`.",
          answer:
            "4 first, then 2 and 6, then 1, 3, 5 and 7, in any order within each level. Each key must arrive after its parent.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "parent-child-only",
      type: "predict",
      title: "looks_ordered on two trees",
      subskills: ["whole-subtree"],
      prompt: [
        "`looks_ordered(node)` is meant to say whether a tree of different numbers is a binary search tree.",
        "Give the output without running the code.",
      ],
      program: withNode(py`
        def looks_ordered(node):
            if node is None:
                return True
            if node.left is not None and node.left.val >= node.val:
                return False
            if node.right is not None and node.right.val <= node.val:
                return False
            return looks_ordered(node.left) and looks_ordered(node.right)

        t1 = Node(21, Node(12, Node(6), Node(27)), Node(33))
        t2 = Node(21, Node(12, Node(6), Node(15)), Node(33, Node(35)))
        print(looks_ordered(t1), looks_ordered(t2))
      `),
      expected: { kind: "prints", stdout: "True False\n" },
      explanation: [
        "Neither tree is a binary search tree. In `t1`, 27 sits in the left subtree of 21 but is larger than 21, so a search for 27 turns right at the root and never finds it.",
        "The function compares each node with its own children and nothing else. 27 is a correct right child for 12, so `t1` passes. In `t2`, 35 is the left child of 33 and larger than it, a fault between a parent and its child, which is the one kind this check can see.",
      ],
    },
    {
      id: "untightened-bound",
      type: "predict",
      title: "valid on two trees",
      subskills: ["validate-range"],
      prompt: [
        '`valid(node, low, high)` is meant to check that every value lies inside the range its ancestors allow. `float("inf")` is larger than any number.',
        "Give the output without running the code.",
      ],
      program: withNode(py`
        def valid(node, low, high):
            if node is None:
                return True
            if not (low < node.val < high):
                return False
            return valid(node.left, low, node.val) and valid(node.right, low, high)

        inf = float("inf")
        a = Node(11, Node(4, None, Node(14)), Node(16))
        b = Node(11, Node(4), Node(16, Node(7), Node(21)))
        print(valid(a, -inf, inf), valid(b, -inf, inf))
      `),
      expected: { kind: "prints", stdout: "False True\n" },
      explanation: [
        "Neither tree is a binary search tree, but only the first is caught.",
        "In `a`, the left call lowers the upper bound to 11. 4 passes it on to its right child, and 14 is outside (-inf, 11), so the answer is `False`.",
        "In `b`, 7 sits in the right subtree of 11 and should be rejected. But the right call passes `low` on unchanged, so 16 gets the range (-inf, inf) and 7 gets (-inf, 16), which it fits. The right call must raise the lower bound to the node's value.",
      ],
    },
    {
      id: "misplaced",
      type: "implement",
      title: "misplaced(root) with a range passed down",
      subskills: ["validate-range", "whole-subtree"],
      prompt: [
        "A binary search tree of shelf codes was edited by hand, and some codes may now sit where a search would never find them. A node's allowed range comes from its ancestors: it must be larger than every ancestor that has it in its right subtree, and smaller than every ancestor that has it in its left subtree. The codes are distinct.",
        'Write `misplaced(root)`, which returns a sorted list of the codes that lie outside their allowed range. Pass the range down as you go; `float("inf")` is larger than any number.',
      ],
      starter: withNode(py`
        def misplaced(root):
            pass
      `),
      tests: [
        { call: "misplaced(None)", expected: "[]" },
        { call: "misplaced(Node(5))", expected: "[]" },
        {
          call: "misplaced(Node(8, Node(3, Node(1), Node(6)), Node(13, None, Node(14))))",
          expected: "[]",
        },
        { call: "misplaced(Node(8, Node(3, None, Node(9)), Node(13)))", expected: "[9]" },
        { call: "misplaced(Node(8, Node(3), Node(13, Node(7), Node(16))))", expected: "[7]" },
        {
          call: "misplaced(Node(8, Node(3, None, Node(12, Node(11))), Node(21)))",
          expected: "[11, 12]",
        },
      ],
      reference: withNode(py`
        def misplaced(root):
            out = []

            def walk(node, low, high):
                if node is None:
                    return
                if not low < node.val < high:
                    out.append(node.val)
                walk(node.left, low, min(high, node.val))
                walk(node.right, max(low, node.val), high)

            walk(root, float("-inf"), float("inf"))
            return sorted(out)
      `),
      wrong: [
        {
          why: "Compares each node with its parent only, so 9 under 3 passes although it sits left of 8.",
          code: withNode(py`
            def misplaced(root):
                out = []

                def walk(node, parent, side):
                    if node is None:
                        return
                    if side == "left" and node.val > parent:
                        out.append(node.val)
                    if side == "right" and node.val < parent:
                        out.append(node.val)
                    walk(node.left, node.val, "left")
                    walk(node.right, node.val, "right")

                walk(root, None, None)
                return sorted(out)
          `),
        },
        {
          why: "Narrows to the node's own value even when that widens the range, so 11, below the misplaced 12, gets (3, 12) instead of (3, 8).",
          code: withNode(py`
            def misplaced(root):
                out = []

                def walk(node, low, high):
                    if node is None:
                        return
                    if not low < node.val < high:
                        out.append(node.val)
                    walk(node.left, low, node.val)
                    walk(node.right, node.val, high)

                walk(root, float("-inf"), float("inf"))
                return sorted(out)
          `),
        },
        {
          why: "Swaps the bounds, giving the left child a lower bound and the right child an upper one, so a correct tree is full of misplaced codes.",
          code: withNode(py`
            def misplaced(root):
                out = []

                def walk(node, low, high):
                    if node is None:
                        return
                    if not low < node.val < high:
                        out.append(node.val)
                    walk(node.left, max(low, node.val), high)
                    walk(node.right, low, min(high, node.val))

                walk(root, float("-inf"), float("inf"))
                return sorted(out)
          `),
        },
      ],
    },
    {
      id: "at-most",
      type: "implement",
      title: "at_most(root, x) down one path",
      subskills: ["prune", "search-cost"],
      prompt: [
        "A binary search tree holds the sizes a shoe shop has in stock. Write `at_most(root, x)`, which returns the largest size that is at most `x`, or `None` when every size is larger.",
        "Follow one path from the root, as a search does. A hidden test counts how many child links your code reads on a tree of 63 nodes and allows at most 20.",
      ],
      starter: withNode(py`
        def at_most(root, x):
            pass
      `),
      tests: [
        { call: "at_most(None, 5)", expected: "None" },
        {
          setup: "t = Node(60, Node(35, Node(12), Node(48)), Node(81, Node(70), Node(93)))",
          call: "[at_most(t, x) for x in [50, 70, 11, 100, 65]]",
          expected: "[48, 70, None, 93, 60]",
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

            def build(lo, hi):
                if lo > hi:
                    return None
                mid = (lo + hi) // 2
                return Counted(mid, build(lo, mid - 1), build(mid + 1, hi))

            t = build(1, 63)
            reads[0] = 0
          `,
          call: "(at_most(t, 40), reads[0] <= 20)",
          expected: "(40, True)",
        },
      ],
      reference: withNode(py`
        def at_most(root, x):
            best = None
            node = root
            while node is not None:
                if node.val == x:
                    return x
                if node.val < x:
                    best = node.val
                    node = node.right
                else:
                    node = node.left
            return best
      `),
      alsoAccepted: [
        withNode(py`
          def at_most(root, x):
              if root is None:
                  return None
              if root.val > x:
                  return at_most(root.left, x)
              found = at_most(root.right, x)
              return root.val if found is None else found
        `),
      ],
      wrong: [
        {
          why: "Walks the whole tree and keeps the best value, which gives the right answers but reads every child link, 126 on the counted tree.",
          code: withNode(py`
            def at_most(root, x):
                if root is None:
                    return None
                best = at_most(root.left, x)
                if root.val <= x and (best is None or root.val > best):
                    best = root.val
                other = at_most(root.right, x)
                if other is not None and (best is None or other > best):
                    best = other
                return best
          `),
        },
        {
          why: "Forgets the candidate when it moves right, so it returns only an exact match.",
          code: withNode(py`
            def at_most(root, x):
                node = root
                while node is not None:
                    if node.val == x:
                        return x
                    if node.val < x:
                        node = node.right
                    else:
                        node = node.left
                return None
          `),
        },
        {
          why: "Moves left when the node is smaller than `x`, so it heads away from every candidate.",
          code: withNode(py`
            def at_most(root, x):
                best = None
                node = root
                while node is not None:
                    if node.val == x:
                        return x
                    if node.val < x:
                        best = node.val
                        node = node.left
                    else:
                        node = node.right
                return best
          `),
        },
      ],
    },
    {
      id: "count-between",
      type: "trace",
      title: "count_between on fifteen multiples of 3",
      subskills: ["prune"],
      prompt: [
        "The tree holds the multiples of 3 from 3 to 45, perfectly balanced: 24 at the root, 12 and 36 below it, then 6, 18, 30 and 42, then the eight leaves. `count_between` counts the values from `low` to `high`, both included.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        def count_between(node, low, high):
            if node is None:
                return 0
            if node.val < low:
                return count_between(node.right, low, high)
            if node.val > high:
                return count_between(node.left, low, high)
            return 1 + count_between(node.left, low, high) + count_between(node.right, low, high)

        root = Node(24, Node(12, Node(6, Node(3), Node(9)), Node(18, Node(15), Node(21))),
                    Node(36, Node(30, Node(27), Node(33)), Node(42, Node(39), Node(45))))
        print(count_between(root, 14, 25))
      `),
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`4`: 15, 18, 21 and 24.",
          check: { kind: "stdout", expected: "4\n" },
        },
        {
          question: "How many calls to `count_between` are made, counting calls on `None`?",
          answer:
            "13. A full traversal of 15 nodes would make 31: one per node and one per empty child.",
          check: { kind: "runs", line: 8, expected: 13 },
        },
        {
          question: "How many nodes does line 10 compare?",
          answer: "8: 24, 12, 18, 15, 21, 36, 30 and 27.",
          check: { kind: "runs", line: 10, expected: 8 },
        },
        {
          question: "Which nodes are never entered, and why can each group be skipped?",
          answer:
            "6 with 3 and 9: they are left of 12, which is already below 14. 33, and 42 with 39 and 45: they are right of 30 or 36, which are already above 25.",
          check: { kind: "judged" },
        },
        {
          question: "Which line returns from the call on 12?",
          format: "Line number",
          answer:
            "Line 11: 12 is below 14, so the call hands back what its right subtree counts, 3.",
          check: {
            kind: "value",
            expr: "11",
            expected: "11",
            at: { line: 11, when: "node.val == 12" },
          },
        },
        {
          question:
            "For a tree of height h with k values in the range, bound the number of nodes entered in Big-O, and say where each term comes from.",
          answer:
            "O(h + k): the walk follows the two boundary paths down, at most h + 1 nodes each, and enters every node in range once.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "closest-gap",
      type: "implement",
      title: "closest_gap(root) on arrival minutes",
      subskills: ["inorder-sorted"],
      prompt: [
        "A binary search tree holds the arrival minutes of trains at a station, at least two of them, all different.",
        "Write `closest_gap(root)`, which returns the smallest difference between any two arrival minutes. Use the order the tree already keeps, and do not use `sorted` or `sort`.",
      ],
      starter: withNode(py`
        def closest_gap(root):
            pass
      `),
      forbidden: ["sorted", "sort"],
      tests: [
        { call: "closest_gap(Node(8, Node(3)))", expected: "5" },
        {
          call: "closest_gap(Node(66, Node(29, None, Node(62)), Node(95, Node(69))))",
          expected: "3",
        },
        {
          call: "closest_gap(Node(17, Node(5, Node(1), Node(16)), Node(23, Node(18))))",
          expected: "1",
        },
        { call: "closest_gap(Node(1, None, Node(4, None, Node(6))))", expected: "2" },
      ],
      reference: withNode(py`
        def closest_gap(root):
            vals = []

            def walk(node):
                if node is None:
                    return
                walk(node.left)
                vals.append(node.val)
                walk(node.right)

            walk(root)
            return min(vals[i + 1] - vals[i] for i in range(len(vals) - 1))
      `),
      wrong: [
        {
          why: "Compares each node only with its children, so it misses 66 against 69, a root against its grandchild.",
          code: withNode(py`
            def closest_gap(root):
                gaps = []

                def walk(node):
                    if node is None:
                        return
                    for child in (node.left, node.right):
                        if child is not None:
                            gaps.append(abs(node.val - child.val))
                    walk(node.left)
                    walk(node.right)

                walk(root)
                return min(gaps)
          `),
        },
        {
          why: "Lists the values in preorder, which is not sorted, so neighbours in the list are not neighbours in value.",
          code: withNode(py`
            def closest_gap(root):
                vals = []

                def walk(node):
                    if node is None:
                        return
                    vals.append(node.val)
                    walk(node.left)
                    walk(node.right)

                walk(root)
                return min(abs(vals[i + 1] - vals[i]) for i in range(len(vals) - 1))
          `),
        },
      ],
    },
    {
      id: "inorder-dip",
      type: "predict",
      title: "Inorder before and after an edit",
      subskills: ["inorder-sorted", "whole-subtree"],
      prompt: ["Give the output without running the code."],
      program: withNode(py`
        def insert(node, x):
            if node is None:
                return Node(x)
            if x < node.val:
                node.left = insert(node.left, x)
            else:
                node.right = insert(node.right, x)
            return node

        def inorder(node, out):
            if node is None:
                return out
            inorder(node.left, out)
            out.append(node.val)
            inorder(node.right, out)
            return out

        root = None
        for v in [14, 7, 22, 3, 11, 19]:
            root = insert(root, v)
        print(inorder(root, []))
        root.left.right.val = 16
        print(inorder(root, []))
      `),
      expected: {
        kind: "prints",
        stdout: "[3, 7, 11, 14, 19, 22]\n[3, 7, 16, 14, 19, 22]\n",
      },
      explanation: [
        "Whatever order the keys were inserted in, the inorder list of a binary search tree is sorted.",
        "The edit changes 11, the right child of 7, to 16. That is still fine next to 7, but it now sits left of 14 while being larger, and the inorder list shows it as the one place where the values go down.",
      ],
    },
    {
      id: "everyone-behind-me",
      type: "scenario",
      title: "The players behind you",
      subskills: ["prune", "inorder-sorted"],
      prompt: [
        "A game keeps the scores of its players in a binary search tree. The scores are all different.",
        "Write `scores_below(root, score)`, which shows a player who is behind them. It returns a list of every score in the tree that is lower than `score`, highest first. `score` itself is never in the list, and it may or may not be in the tree. When there is no lower score, or the tree is empty (`None`), return `[]`.",
        "The real tree is large, so do not read parts of it that cannot matter. A hidden test uses a tree of 63 nodes and a `score` with only three scores below it. It counts how often your code reads a `left` or a `right`, and allows at most 60 reads.",
      ],
      starter: withNode(py`
        def scores_below(root, score):
            pass
      `),
      tests: [
        { call: "scores_below(None, 10)", expected: "[]" },
        {
          setup: "t = Node(52, Node(24, Node(13), Node(37)), Node(78, Node(61), Node(90)))",
          call: "scores_below(t, 61)",
          expected: "[52, 37, 24, 13]",
        },
        {
          setup: "t = Node(52, Node(24, Node(13), Node(37)), Node(78, Node(61), Node(90)))",
          call: "scores_below(t, 40)",
          expected: "[37, 24, 13]",
        },
        {
          setup: "t = Node(52, Node(24, Node(13), Node(37)), Node(78, Node(61), Node(90)))",
          call: "(scores_below(t, 13), scores_below(t, 200))",
          expected: "([], [90, 78, 61, 52, 37, 24, 13])",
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

            def build(lo, hi):
                if lo > hi:
                    return None
                mid = (lo + hi) // 2
                return Counted(mid, build(lo, mid - 1), build(mid + 1, hi))

            t = build(1, 63)
            reads[0] = 0
          `,
          call: "(scores_below(t, 4), reads[0] <= 60)",
          expected: "([3, 2, 1], True)",
        },
      ],
      reference: withNode(py`
        def scores_below(root, score):
            if root is None:
                return []
            if root.val >= score:
                return scores_below(root.left, score)
            return scores_below(root.right, score) + [root.val] + scores_below(root.left, score)
      `),
      alsoAccepted: [
        withNode(py`
          def scores_below(root, score):
              found = []

              def walk(node):
                  if node is None:
                      return
                  walk(node.left)
                  if node.val < score:
                      found.append(node.val)
                      walk(node.right)

              walk(root)
              return found[::-1]
        `),
        withNode(py`
          def scores_below(root, score):
              found = []
              todo = [root]
              while todo:
                  node = todo.pop()
                  if node is None:
                      continue
                  todo.append(node.left)
                  if node.val < score:
                      found.append(node.val)
                      todo.append(node.right)
              return sorted(found, reverse=True)
        `),
      ],
      wrong: [
        {
          why: "Walks the whole tree and filters, which gives the right scores but reads all 126 child links of the counted tree.",
          code: withNode(py`
            def scores_below(root, score):
                if root is None:
                    return []
                here = [root.val] if root.val < score else []
                return scores_below(root.right, score) + here + scores_below(root.left, score)
          `),
        },
        {
          why: "Goes left before right, so the scores come out lowest first.",
          code: withNode(py`
            def scores_below(root, score):
                if root is None:
                    return []
                if root.val >= score:
                    return scores_below(root.left, score)
                return scores_below(root.left, score) + [root.val] + scores_below(root.right, score)
          `),
        },
        {
          why: "Skips the wrong side: below a node that is too high it goes right, where every score is higher still, and loses the low ones on the left.",
          code: withNode(py`
            def scores_below(root, score):
                if root is None:
                    return []
                if root.val >= score:
                    return scores_below(root.right, score)
                return scores_below(root.right, score) + [root.val] + scores_below(root.left, score)
          `),
        },
        {
          why: "Keeps a score equal to `score`, so the player is listed as behind themselves.",
          code: withNode(py`
            def scores_below(root, score):
                if root is None:
                    return []
                if root.val > score:
                    return scores_below(root.left, score)
                return scores_below(root.right, score) + [root.val] + scores_below(root.left, score)
          `),
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "tree", type: "tree" }],
    programs: [
      {
        id: "search",
        code: py`
          def search(node, x):
              low, high = None, None
              while node is not None:
                  if x == node.val:
                      return node
                  if x < node.val:
                      high = node.val
                      node = node.left
                  else:
                      low = node.val
                      node = node.right
              return None
        `,
        bind: [
          {
            type: "tree",
            shape: "binary",
            expr: "root",
            pointers: [{ name: "node", expr: "node" }],
          },
        ],
      },
      {
        id: "count-between",
        code: py`
          def count_between(node, low, high):
              if node is None:
                  return 0
              if node.val < low:
                  return count_between(node.right, low, high)
              if node.val > high:
                  return count_between(node.left, low, high)
              return 1 + count_between(node.left, low, high) + count_between(node.right, low, high)
        `,
        bind: [
          {
            type: "tree",
            shape: "binary",
            expr: "root",
            pointers: [{ name: "node", expr: "node" }],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "Search for 49",
        program: "search",
        setup: py`
          class Node:
              def __init__(self, val, left=None, right=None):
                  self.val = val
                  self.left = left
                  self.right = right

          root = Node(62, Node(28, Node(14), Node(41, Node(35), Node(49))), Node(85, Node(73), Node(97)))
        `,
        call: "search(root, 49)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Search for 49, starting at the root with no bounds: any value could be here.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    note: "any value",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                  },
                  {
                    id: "t9",
                    value: 97,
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
            ],
          },
          {
            line: 3,
            caption: "`node` is 62, so the loop goes on.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    note: "any value",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                  },
                  {
                    id: "t9",
                    value: 97,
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
            ],
          },
          {
            line: 4,
            caption: "49 is not 62.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    note: "any value",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                  },
                  {
                    id: "t9",
                    value: 97,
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
            ],
            result: {
              expr: "x == node.val",
              value: false,
            },
          },
          {
            line: 6,
            caption: "49 < 62, so it can only be on the left.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    note: "any value",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                  },
                  {
                    id: "t9",
                    value: 97,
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
            ],
            result: {
              expr: "x < node.val",
              value: true,
            },
          },
          {
            line: 7,
            caption: "49 can only be below 62 from here on: `high` = 62.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    note: "below 62",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                  },
                  {
                    id: "t9",
                    value: 97,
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
            ],
          },
          {
            line: 8,
            caption: "Move to 28. 62's right subtree is ruled out; 49 can only be below 62.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    note: "below 62",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`node` is 28, so the loop goes on.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    note: "below 62",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "49 is not 28.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    note: "below 62",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
            result: {
              expr: "x == node.val",
              value: false,
            },
          },
          {
            line: 6,
            caption: "49 > 28, so it can only be on the right.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    note: "below 62",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
            result: {
              expr: "x < node.val",
              value: false,
            },
            ask: {
              kind: "choice",
              prompt: "Which way does the search go from 28?",
              options: ["Left", "Right"],
              answer: "Right",
              check: {
                expr: "x < node.val",
                expected: "False",
              },
            },
          },
          {
            line: 10,
            caption: "49 can only be above 28 from here on: `low` = 28.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    note: "between 28 and 62",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption:
              "Move to 41. 28's left subtree is ruled out; 49 can only be between 28 and 62.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    note: "between 28 and 62",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`node` is 41, so the loop goes on.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    note: "between 28 and 62",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "49 is not 41.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    note: "between 28 and 62",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
            result: {
              expr: "x == node.val",
              value: false,
            },
          },
          {
            line: 6,
            caption: "49 > 41, so it can only be on the right.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    note: "between 28 and 62",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
            result: {
              expr: "x < node.val",
              value: false,
            },
          },
          {
            line: 10,
            caption: "49 can only be above 41 from here on: `low` = 41.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    note: "between 41 and 62",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption:
              "Move to 49. 41's left subtree is ruled out; 49 can only be between 41 and 62.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                    note: "between 41 and 62",
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t7",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`node` is 49, so the loop goes on.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                    note: "between 41 and 62",
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t7",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Found 49.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                    note: "between 41 and 62",
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t7",
                  },
                ],
              },
            ],
            result: {
              expr: "x == node.val",
              value: true,
            },
          },
          {
            line: 5,
            caption: "Return the node holding 49: 4 comparisons, one per level.",
            returns: "<Node object>",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                    mark: "found",
                    note: "between 41 and 62",
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t7",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Search for 30, which is missing",
        program: "search",
        setup: py`
          class Node:
              def __init__(self, val, left=None, right=None):
                  self.val = val
                  self.left = left
                  self.right = right

          root = Node(62, Node(28, Node(14), Node(41, Node(35), Node(49))), Node(85, Node(73), Node(97)))
        `,
        call: "search(root, 30)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Search for 30, starting at the root with no bounds: any value could be here.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    note: "any value",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                  },
                  {
                    id: "t9",
                    value: 97,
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
            ],
          },
          {
            line: 3,
            caption: "`node` is 62, so the loop goes on.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    note: "any value",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                  },
                  {
                    id: "t9",
                    value: 97,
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
            ],
          },
          {
            line: 4,
            caption: "30 is not 62.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    note: "any value",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                  },
                  {
                    id: "t9",
                    value: 97,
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
            ],
            result: {
              expr: "x == node.val",
              value: false,
            },
          },
          {
            line: 6,
            caption: "30 < 62, so it can only be on the left.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    note: "any value",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                  },
                  {
                    id: "t9",
                    value: 97,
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
            ],
            result: {
              expr: "x < node.val",
              value: true,
            },
          },
          {
            line: 7,
            caption: "30 can only be below 62 from here on: `high` = 62.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    note: "below 62",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                  },
                  {
                    id: "t9",
                    value: 97,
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
            ],
          },
          {
            line: 8,
            caption: "Move to 28. 62's right subtree is ruled out; 30 can only be below 62.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    note: "below 62",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`node` is 28, so the loop goes on.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    note: "below 62",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "30 is not 28.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    note: "below 62",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
            result: {
              expr: "x == node.val",
              value: false,
            },
          },
          {
            line: 6,
            caption: "30 > 28, so it can only be on the right.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    note: "below 62",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
            result: {
              expr: "x < node.val",
              value: false,
            },
          },
          {
            line: 10,
            caption: "30 can only be above 28 from here on: `low` = 28.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    note: "between 28 and 62",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption:
              "Move to 41. 28's left subtree is ruled out; 30 can only be between 28 and 62.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    note: "between 28 and 62",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`node` is 41, so the loop goes on.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    note: "between 28 and 62",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "30 is not 41.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    note: "between 28 and 62",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
            result: {
              expr: "x == node.val",
              value: false,
            },
          },
          {
            line: 6,
            caption: "30 < 41, so it can only be on the left.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    note: "between 28 and 62",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
            result: {
              expr: "x < node.val",
              value: true,
            },
            ask: {
              kind: "choice",
              prompt: "Which way does the search go from 41?",
              options: ["Left", "Right"],
              answer: "Left",
              check: {
                expr: "x < node.val",
                expected: "True",
              },
            },
          },
          {
            line: 7,
            caption: "30 can only be below 41 from here on: `high` = 41.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    note: "between 28 and 41",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption:
              "Move to 35. 41's right subtree is ruled out; 30 can only be between 28 and 41.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                    note: "between 28 and 41",
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`node` is 35, so the loop goes on.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                    note: "between 28 and 41",
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "30 is not 35.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                    note: "between 28 and 41",
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
                  },
                ],
              },
            ],
            result: {
              expr: "x == node.val",
              value: false,
            },
          },
          {
            line: 6,
            caption: "30 < 35, so it can only be on the left.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                    note: "between 28 and 41",
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
                  },
                ],
              },
            ],
            result: {
              expr: "x < node.val",
              value: true,
            },
          },
          {
            line: 7,
            caption: "30 can only be below 35 from here on: `high` = 35.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                    note: "between 28 and 35",
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Step left from 35 onto an empty child. 35's right subtree is ruled out.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`node` is None: the search has run off the tree.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption:
              "Return None. 30 is not in the tree; an insert of 30 would hang it where the search fell off.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 62,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 28,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 85,
                    children: ["t8", "t9"],
                    mark: "dim",
                  },
                  {
                    id: "t4",
                    value: 14,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 41,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 35,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t7",
                    value: 49,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t8",
                    value: 73,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t9",
                    value: 97,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "Count from 33 to 68",
        program: "count-between",
        setup: py`
          class Node:
              def __init__(self, val, left=None, right=None):
                  self.val = val
                  self.left = left
                  self.right = right

          root = Node(58, Node(26, Node(13), Node(39)), Node(77, Node(64), Node(91)))
        `,
        call: "count_between(root, 33, 68)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Count the values from 33 to 68, starting at the root, 58.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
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
            ],
          },
          {
            line: 4,
            caption: "58 is not below 33.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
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
            ],
            result: {
              expr: "node.val < low",
              value: false,
            },
          },
          {
            line: 6,
            caption: "58 is not above 68 either, so it counts.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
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
            ],
            result: {
              expr: "node.val > high",
              value: false,
            },
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 1,
              },
            ],
            caption: "Call on 26, the left child of 58.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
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
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 4,
              },
            ],
            caption: "26 < 33: its whole left subtree is smaller still, so skip it.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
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
            ],
            result: {
              expr: "node.val < low",
              value: true,
            },
            ask: {
              kind: "choice",
              prompt: "Could anything in 26's left subtree be counted?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "node.val < low",
                expected: "True",
              },
            },
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 5,
              },
              {
                function: "count_between",
                line: 1,
              },
            ],
            caption: "Call on 39, the right child of 26.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 5,
              },
              {
                function: "count_between",
                line: 4,
              },
            ],
            caption: "39 is not below 33.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
            result: {
              expr: "node.val < low",
              value: false,
            },
          },
          {
            line: 6,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 5,
              },
              {
                function: "count_between",
                line: 6,
              },
            ],
            caption: "39 is not above 68 either, so it counts.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
            result: {
              expr: "node.val > high",
              value: false,
            },
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 5,
              },
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 1,
              },
            ],
            caption: "Call on the empty left child of 39.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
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
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 5,
              },
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 3,
              },
            ],
            caption: "An empty subtree counts 0.",
            returns: 0,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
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
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 5,
              },
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 1,
              },
            ],
            caption: "Call on the empty right child of 39.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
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
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 5,
              },
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 3,
              },
            ],
            caption: "An empty subtree counts 0.",
            returns: 0,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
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
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 5,
              },
              {
                function: "count_between",
                line: 8,
              },
            ],
            caption: "39 returns 1 + 0 + 0 = 1.",
            returns: 1,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 5,
              },
            ],
            caption: "26 hands up what its right side counted: 1.",
            returns: 1,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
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
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 1,
              },
            ],
            caption: "Call on 77, the right child of 58.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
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
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 4,
              },
            ],
            caption: "77 is not below 33.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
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
            ],
            result: {
              expr: "node.val < low",
              value: false,
            },
          },
          {
            line: 6,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 6,
              },
            ],
            caption: "77 > 68: skip its whole right subtree.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
            ],
            result: {
              expr: "node.val > high",
              value: true,
            },
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 7,
              },
              {
                function: "count_between",
                line: 1,
              },
            ],
            caption: "Call on 64, the left child of 77.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 7,
              },
              {
                function: "count_between",
                line: 4,
              },
            ],
            caption: "64 is not below 33.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
                  },
                ],
              },
            ],
            result: {
              expr: "node.val < low",
              value: false,
            },
          },
          {
            line: 6,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 7,
              },
              {
                function: "count_between",
                line: 6,
              },
            ],
            caption: "64 is not above 68 either, so it counts.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                    mark: "found",
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
                  },
                ],
              },
            ],
            result: {
              expr: "node.val > high",
              value: false,
            },
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 7,
              },
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 1,
              },
            ],
            caption: "Call on the empty left child of 64.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                    mark: "found",
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 7,
              },
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 3,
              },
            ],
            caption: "An empty subtree counts 0.",
            returns: 0,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                    mark: "found",
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 7,
              },
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 1,
              },
            ],
            caption: "Call on the empty right child of 64.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                    mark: "found",
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 7,
              },
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 3,
              },
            ],
            caption: "An empty subtree counts 0.",
            returns: 0,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                    mark: "found",
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 7,
              },
              {
                function: "count_between",
                line: 8,
              },
            ],
            caption: "64 returns 1 + 0 + 0 = 1.",
            returns: 1,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "count_between",
                line: 8,
              },
              {
                function: "count_between",
                line: 7,
              },
            ],
            caption: "77 hands up what its left side counted: 1.",
            returns: 1,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "58 returns 1 + 1 + 1 = 3.",
            returns: 3,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 58,
                    children: ["t2", "t3"],
                    note: 3,
                    mark: "found",
                  },
                  {
                    id: "t2",
                    value: 26,
                    children: ["t4", "t5"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 77,
                    children: ["t6", "t7"],
                    note: 1,
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 13,
                    children: [null, null],
                    mark: "dim",
                  },
                  {
                    id: "t5",
                    value: 39,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t6",
                    value: 64,
                    children: [null, null],
                    note: 1,
                    mark: "found",
                  },
                  {
                    id: "t7",
                    value: 91,
                    children: [null, null],
                    mark: "dim",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t1",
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
      number: 235,
      title: "Lowest Common Ancestor of a Binary Search Tree",
      url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "Going left or right by comparing values.",
    },
    {
      order: 2,
      number: 98,
      title: "Validate Binary Search Tree",
      url: "https://leetcode.com/problems/validate-binary-search-tree/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "An allowed range passed down, which mixes in the previous subconcept.",
    },
    {
      order: 3,
      number: 230,
      title: "Kth Smallest Element in a BST",
      url: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Inorder traversal read as sorted order.",
    },
  ],

  exercises: [],

  defence: [
    '"State the rule your code relies on. Is it about a node and its children, or about more than that?"',
    '"What is the cost of your search or walk in terms of h, and what tree shape makes h equal to n?"',
    '"Which subtrees does your code never enter, and how do you know nothing in them could matter?"',
    '"Why is the inorder list sorted, and what would it look like if one node were out of place?"',
  ],
} satisfies SubconceptInput;
