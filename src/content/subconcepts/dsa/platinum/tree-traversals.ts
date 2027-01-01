// DSA-P2.1 Tree Traversals: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.binary-trees.tree-traversals",
  code: "DSA-P2.1",
  track: "dsa",
  tier: "platinum",
  subtier: 1,
  pattern: "Binary Trees",
  name: "Tree Traversals",
  summary:
    "Visit every node of a binary tree in preorder, inorder or postorder, with recursion or with an explicit stack, and use two of the orders to rebuild a tree.",
  buildsOn: [
    "dsa.recursion.recursion-fundamentals",
    "dsa.abstract-data-types.stack-and-queue-adts",
    "dsa.object-oriented-programming.classes-and-instances",
  ],
  followedBy: [
    "dsa.binary-trees.dfs-return-values",
    "dsa.binary-trees.dfs-passing-values-down",
    "dsa.binary-trees.binary-search-trees",
    "dsa.binary-trees.level-order-bfs",
    "dsa.tries.prefix-trees",
    "dsa.array-patterns.heap-basics",
  ],

  triggers: [
    "visit every node",
    "preorder",
    "inorder",
    "postorder",
    "build the tree from its traversals",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A depth-first traversal visits every node of a binary tree by going as far down one branch as it can before backing up. Written with recursion, it has a base case for an empty tree and three steps: visit the node, traverse the left subtree, traverse the right subtree. Where the visit sits names the order. Preorder visits before both calls, inorder between them, postorder after both.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          #     A
          #    / \
          #   B   C
          # preorder A B C, inorder B A C, postorder B C A
        `,
      },
      {
        kind: "text",
        text: "Each node is called once, so a traversal takes O(n) time. While a node is being visited, the call stack holds a frame for every node on the path from the root down to it, so the extra space is O(h), where h is the height of the tree.",
      },
      {
        kind: "text",
        text: "Any recursive traversal can be rewritten with a list used as a stack: push the work still to do, and pop the next piece. The last item pushed is the first popped, so push the work you want done later first.",
      },
      {
        kind: "text",
        text: "Preorder starts with the root. Inorder puts the root between everything in its left subtree and everything in its right subtree. So the first preorder value names the root, and finding that value in the inorder list tells you which values belong to each side.",
      },
    ],
    links: [
      {
        title: "Depth-First Search Introduction",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/introduction",
      },
      {
        title: "Depth-First Search Fundamentals",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/fundamentals",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "three-orders",
        title: "Where the visit sits",
        statement:
          "Write the three depth-first orders and say where the visit sits relative to the two recursive calls.",
        opening:
          '"An expression tree has `*` at the root, `+` as its left child and `7` as its right child, and the `+` has children `2` and `9`. Write the three traversals and say where the visit goes in each. Which one would you use to feed a calculator that needs both operands before their operator?"',
        level4:
          '"All three have the same base case, return on an empty node, and the same two calls, left then right. Preorder visits before both calls, inorder between them, postorder after both. The calculator needs postorder: a node is visited only once both of its subtrees are done, so each operator comes after both of its operands, as in `2 9 + 7 *`. Each is O(n) time and O(h) stack."',
        belowLevel4:
          "The player can recite the three names but writes the visit in the wrong place for one of them, or mixes up which order puts the root last.",
      },
      {
        id: "list-orders",
        title: "List the visit order",
        statement: "List the visit order for a given tree in each of the three orders.",
        opening:
          '"The root is 50. Its left child is 30, with children 20 and 40. Its right child is 70, which has only a right child, 80. Give all three orders."',
        level4:
          '"Preorder: 50, 30, 20, 40, 70, 80. Inorder: 20, 30, 40, 50, 70, 80. Postorder: 20, 40, 30, 80, 70, 50. I check each one: preorder starts with the root, postorder ends with it, and in inorder the root sits after its whole left subtree. 70 has no left child, so in inorder it comes straight after 50, before 80. This tree happens to keep smaller values on the left, which is why the inorder list is sorted."',
        belowLevel4:
          "The player gets a balanced tree right but slips on a node with one child, or treats a missing child as if it were not there in the wrong place.",
      },
      {
        id: "stack-at-node",
        title: "Call stack mid-traversal",
        statement: "Give the call stack at any point of a traversal.",
        opening:
          "\"A recursive preorder runs on a tree where J is the root, K is J's left child, L is K's right child, and M is L's left child. When M is visited, what is on the call stack?\"",
        level4:
          '"Four frames, outermost first: the call for J, then K, then L, then M. They are exactly the nodes on the path from the root to M. J is paused in its left call, K in its right call because M is below K on the right, and L in its left call. Nothing on the stack is a sibling of the path. The depth is the depth of M plus one, so the stack is never deeper than the height of the tree plus one for an empty child."',
        belowLevel4:
          "The player lists nodes that have already been visited and returned, instead of only the path from the root.",
      },
      {
        id: "explicit-stack",
        title: "Explicit stack",
        statement: "Rewrite a recursive traversal with an explicit stack.",
        opening:
          '"Your recursive inorder crashes on a tree that is one chain of 50,000 left children. Rewrite it with an explicit stack. What do you push, and when do you visit?"',
        level4:
          '"I keep a pointer `node` and a list as the stack. While `node` is not None, I push it and move to its left child, so the stack holds the left spine. When I cannot go left, I pop a node, visit it, and move to its right child, then repeat while the pointer or the stack is non-empty. Each node is pushed and popped once, so it is O(n) time, and the stack holds at most the height, O(h), but on the heap, so the 50,000 deep chain no longer hits Python\'s frame limit."',
        belowLevel4:
          "The player can write the stack loop for preorder only, or visits a node when it is pushed instead of when it is popped.",
      },
      {
        id: "cost",
        title: "O(n) time, O(h) space",
        statement: "State O(n) time and O(h) space, and the two extremes of h.",
        opening:
          '"A traversal runs on a tree of 4,095 nodes. What are its time and stack space if the tree is perfectly balanced, and if every node has only a right child?"',
        level4:
          '"Time is O(n) either way: every node is called once, plus one call for each empty child, 8,191 calls in all. Space is the depth of the stack, O(h). Balanced, 4,095 is 2 to the 12th minus 1, so the tree has 12 levels and the stack is about 13 frames, O(log n). As a chain the height is 4,095, so the stack is O(n), and in Python the recursive version raises RecursionError long before that. For a chain I would use an explicit stack, which still holds O(h) items but not as frames."',
        belowLevel4:
          "The player gives O(n) space without saying when, or says a traversal is O(log n) time.",
      },
      {
        id: "rebuild",
        title: "Rebuild from two orders",
        statement:
          "Rebuild a tree from its preorder and inorder lists by taking the root from one and splitting the other around it.",
        opening:
          '"Preorder is 5, 9, 2, 7, 4 and inorder is 2, 9, 5, 4, 7. Draw the tree and give its postorder."',
        level4:
          '"The first preorder value, 5, is the root. In the inorder list, 2 and 9 are left of 5 and 4 and 7 are right of it, so the left subtree has two nodes and the next two preorder values, 9 and 2, are its preorder. Its root is 9, and 2 is left of 9 in inorder, so 2 is the left child of 9. The right side has preorder 7, 4, so 7 is its root, with 4 as its left child. The postorder is 2, 9, 4, 7, 5. This only works when the values are distinct; with repeats, finding the root in the inorder list is ambiguous. Finding the root by scanning is O(n) per node, so O(n squared) at worst."',
        belowLevel4:
          "The player finds the root but splits the preorder list by the wrong counts, or cannot say why preorder alone is not enough.",
      },
    ],
  },

  drills: [
    {
      id: "visit-and-stack",
      type: "trace",
      title: "One walk, and its stack at h",
      subskills: ["stack-at-node", "list-orders"],
      prompt: [
        "The tree has k at the root. k's children are d and s. d's children are a and g. g has only a right child, h. s has only a right child, v.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right

        def walk(node, out):
            if node is None:
                return
            out.append(node.val)
            walk(node.left, out)
            walk(node.right, out)

        root = Node("k", Node("d", Node("a"), Node("g", None, Node("h"))), Node("s", None, Node("v")))
        out = []
        walk(root, out)
        print(out)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`['k', 'd', 'a', 'g', 'h', 's', 'v']`",
          check: { kind: "stdout", expected: "['k', 'd', 'a', 'g', 'h', 's', 'v']\n" },
        },
        {
          question: "When h is appended on line 10, how many calls to `walk` are active?",
          answer: "4.",
          check: {
            kind: "value",
            expr: 'call_stack().count("walk")',
            expected: "4",
            at: { line: 10, when: 'node.val == "h"' },
          },
        },
        {
          question:
            "When `h` is appended on line 10, which nodes do the active `walk` calls belong to, outermost first, and on which line is each of the outer calls paused?",
          answer:
            "k paused on line 11, d on line 12, g on line 12, and then h itself. They are the path from the root to h.",
          check: { kind: "judged" },
        },
        {
          question: "What is `out` just after the call for d has finished?",
          answer: "`['k', 'd', 'a', 'g', 'h']`",
          check: {
            kind: "value",
            expr: "out",
            expected: "['k', 'd', 'a', 'g', 'h']",
            at: { line: 12, moment: "after", when: 'node.val == "d"' },
          },
        },
        {
          question:
            "When `v` is appended on line 10, which nodes have had their `walk` call finish already?",
          answer:
            "a, h, g and d: everything on the left of k. The calls for k and s are still active, with v's.",
          check: { kind: "judged" },
        },
        {
          question: "How many `walk` calls are active at the deepest point of the run?",
          answer: "5: k, d, g, h, and a call on one of h's empty children.",
          check: {
            kind: "value",
            expr: 'call_stack().count("walk")',
            expected: "5",
            at: { line: 9, hit: "deepest" },
          },
        },
      ],
    },
    {
      id: "move-the-visit",
      type: "predict",
      title: "Moving the visit line",
      subskills: ["three-orders", "list-orders"],
      prompt: [
        "`walk` appends a node's value before both calls, between them or after both, depending on `where`.",
        "Give the output without running the code.",
      ],
      program: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right

        def walk(node, out, where):
            if node is None:
                return
            if where == "pre":
                out.append(node.val)
            walk(node.left, out, where)
            if where == "in":
                out.append(node.val)
            walk(node.right, out, where)
            if where == "post":
                out.append(node.val)

        root = Node("m", Node("c", None, Node("w")), Node("j", Node("b"), Node("y")))
        for where in ["pre", "in"]:
            out = []
            walk(root, out, where)
            print(where, out)
      `,
      expected: {
        kind: "prints",
        stdout: "pre ['m', 'c', 'w', 'j', 'b', 'y']\nin ['c', 'w', 'm', 'b', 'j', 'y']\n",
      },
      explanation: [
        "Before both calls, each node comes before everything below it: m, then the whole left side c, w, then the right side j, b, y.",
        "Between the calls, each node comes after its left subtree and before its right one. c has no left child, so c comes first, then its right child w, then the root m.",
      ],
      followUps: [
        {
          question: 'Change line 20 to `for where in ["post"]:`. What is printed?',
          line: 20,
          replacement: 'for where in ["post"]:',
          expected: { kind: "prints", stdout: "post ['w', 'c', 'b', 'y', 'j', 'm']\n" },
        },
      ],
    },
    {
      id: "same-preorder",
      type: "predict",
      title: "Three trees of three nodes",
      subskills: ["rebuild", "list-orders"],
      prompt: [
        "Tree A is x with left child y, and y has left child z. Tree B is x with left child y and right child z. Tree C is x with right child y, and y has left child z.",
        "Give the output without running the code.",
      ],
      program: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right

        def order(node, where):
            if node is None:
                return ""
            left = order(node.left, where)
            right = order(node.right, where)
            if where == "pre":
                return node.val + left + right
            return left + node.val + right

        a = Node("x", Node("y", Node("z")))
        b = Node("x", Node("y"), Node("z"))
        c = Node("x", None, Node("y", Node("z")))
        print(order(a, "pre"), order(b, "pre"), order(c, "pre"))
        print(order(a, "in"), order(b, "in"), order(c, "in"))
      `,
      expected: { kind: "prints", stdout: "xyz xyz xyz\nzyx yxz xzy\n" },
      explanation: [
        "All three trees put x first and then y before z, so their preorders are the same. Preorder alone cannot tell them apart.",
        "Their inorders differ, because the inorder list shows which values sit left of the root and which sit right of it. That is why a rebuild needs both lists.",
      ],
    },
    {
      id: "iterative-preorder",
      type: "implement",
      title: "preorder_iter(root) with a stack",
      subskills: ["explicit-stack"],
      prompt: [
        "Write `preorder_iter(root)`, which returns the values of a binary tree in preorder as a list, using a list as an explicit stack and no recursion. An empty tree gives `[]`.",
        "One test uses a chain of 3,000 nodes, which is too deep for a recursive version.",
      ],
      starter: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right


        def preorder_iter(root):
            pass
      `,
      tests: [
        {
          setup: "root = Node(1, Node(2, Node(4), Node(5)), Node(3, None, Node(6)))",
          call: "preorder_iter(root)",
          expected: "[1, 2, 4, 5, 3, 6]",
        },
        { call: "preorder_iter(None)", expected: "[]" },
        {
          setup: 'root = Node("r", None, Node("s", Node("t")))',
          call: "preorder_iter(root)",
          expected: '["r", "s", "t"]',
        },
        {
          setup: "root = None\nfor v in range(3000):\n    root = Node(v, None, root)",
          call: "preorder_iter(root) == list(range(2999, -1, -1))",
          expected: "True",
        },
      ],
      reference: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right


        def preorder_iter(root):
            out = []
            stack = [root] if root else []
            while stack:
                node = stack.pop()
                out.append(node.val)
                if node.right:
                    stack.append(node.right)
                if node.left:
                    stack.append(node.left)
            return out
      `,
      alsoAccepted: [
        py`
          class Node:
              def __init__(self, val, left=None, right=None):
                  self.val = val
                  self.left = left
                  self.right = right


          def preorder_iter(root):
              out = []
              stack = []
              node = root
              while node or stack:
                  while node:
                      out.append(node.val)
                      stack.append(node.right)
                      node = node.left
                  node = stack.pop()
              return out
        `,
      ],
      wrong: [
        {
          why: "Pushes the left child before the right one, so the right subtree is popped first.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def preorder_iter(root):
                out = []
                stack = [root] if root else []
                while stack:
                    node = stack.pop()
                    out.append(node.val)
                    if node.left:
                        stack.append(node.left)
                    if node.right:
                        stack.append(node.right)
                return out
          `,
        },
        {
          why: "Takes from the front of the list, which makes it a queue, so the nodes come out level by level.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def preorder_iter(root):
                out = []
                stack = [root] if root else []
                while stack:
                    node = stack.pop(0)
                    out.append(node.val)
                    if node.left:
                        stack.append(node.left)
                    if node.right:
                        stack.append(node.right)
                return out
          `,
        },
        {
          why: "Recurses after all, so the 3,000-node chain raises `RecursionError`.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def preorder_iter(root):
                if root is None:
                    return []
                return [root.val] + preorder_iter(root.left) + preorder_iter(root.right)
          `,
        },
        {
          why: "Pushes empty children too, so popping one and reading its `val` raises `AttributeError`.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def preorder_iter(root):
                out = []
                stack = [root]
                while stack:
                    node = stack.pop()
                    out.append(node.val)
                    stack.append(node.right)
                    stack.append(node.left)
                return out
          `,
        },
      ],
    },
    {
      id: "stack-for-postorder",
      type: "trace",
      title: "A walk with its own stack",
      subskills: ["explicit-stack", "three-orders"],
      prompt: [
        "The tree has 1 at the root. 1's children are 2 and 3. 2's children are 4 and 5. 3 has only a right child, 6.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right

        def values(root):
            out = []
            stack = [root]
            while stack:
                node = stack.pop()
                out.append(node.val)
                if node.left:
                    stack.append(node.left)
                if node.right:
                    stack.append(node.right)
            out.reverse()
            return out

        root = Node(1, Node(2, Node(4), Node(5)), Node(3, None, Node(6)))
        print(values(root))
      `,
      checkpoints: [
        {
          question:
            "Which values are on the stack just after 1 is popped and its children are pushed? List them from the bottom of the stack to the top.",
          answer: "`[2, 3]`, with 3 on top.",
          check: {
            kind: "value",
            expr: "[n.val for n in stack]",
            expected: "[2, 3]",
            at: { line: 10, hit: 2 },
          },
        },
        {
          question: "Which values are on the stack when 6 is popped, once it has been taken off?",
          answer: "`[2]`",
          check: {
            kind: "value",
            expr: "[n.val for n in stack]",
            expected: "[2]",
            accept: ["2"],
            at: { line: 12, when: "node.val == 6" },
          },
        },
        {
          question: "What is `out` just before line 17 reverses it?",
          answer: "`[1, 3, 6, 2, 5, 4]`: root, then right, then left, at every node.",
          check: { kind: "value", expr: "out", expected: "[1, 3, 6, 2, 5, 4]", at: { line: 17 } },
        },
        {
          question: "What is printed?",
          answer: "`[4, 5, 2, 6, 3, 1]`",
          check: { kind: "stdout", expected: "[4, 5, 2, 6, 3, 1]\n" },
        },
        {
          question: "How many times does line 11 run?",
          answer: "6: each node is pushed once and popped once.",
          check: { kind: "runs", line: 11, expected: 6 },
        },
        {
          question:
            "Which of the three depth-first orders is the printed list in, and why does this loop give it?",
          answer:
            "Postorder. The pops visit each node before its subtrees, right subtree first: root, right, left. Read backwards, that is left, right, root.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "height-extremes",
      type: "trace",
      title: "The same seven values, two shapes",
      subskills: ["cost"],
      prompt: [
        "`chain` is 1 with left child 2, 2 with left child 3, and so on down to 7. `bushy` has 4 at the root, 2 and 6 as its children, and 1, 3, 5 and 7 as leaves.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right

        def walk(node, out):
            if node is None:
                return
            walk(node.left, out)
            out.append(node.val)
            walk(node.right, out)

        chain = Node(1, Node(2, Node(3, Node(4, Node(5, Node(6, Node(7)))))))
        bushy = Node(4, Node(2, Node(1), Node(3)), Node(6, Node(5), Node(7)))
        a, b = [], []
        walk(chain, a)
        walk(bushy, b)
        print(a)
        print(b)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[7, 6, 5, 4, 3, 2, 1]`, then `[1, 2, 3, 4, 5, 6, 7]`.",
          check: { kind: "stdout", expected: "[7, 6, 5, 4, 3, 2, 1]\n[1, 2, 3, 4, 5, 6, 7]\n" },
        },
        {
          question: "How many calls does `walk(chain, a)` make, counting calls on `None`?",
          answer: "15: 7 nodes and 8 empty children.",
          check: { kind: "runs", line: 8, when: "out is a", expected: 15 },
        },
        {
          question: "How many calls does `walk(bushy, b)` make, counting calls on `None`?",
          answer: "Also 15. The shape does not change the number of calls.",
          check: { kind: "runs", line: 8, when: "out is b", expected: 15 },
        },
        {
          question: "How many `walk` calls are active at the deepest point for `chain`?",
          answer: "8: one for each of the 7 nodes and one for the empty child below 7.",
          check: {
            kind: "value",
            expr: 'call_stack().count("walk")',
            expected: "8",
            at: { line: 9, when: "out is a", hit: "deepest" },
          },
        },
        {
          question: "How many `walk` calls are active at the deepest point for `bushy`?",
          answer: "4: three levels of nodes and one empty child.",
          check: {
            kind: "value",
            expr: 'call_stack().count("walk")',
            expected: "4",
            at: { line: 9, when: "out is b", hit: "deepest" },
          },
        },
        {
          question:
            "Say a tree has n nodes and a height of h, counted in levels of nodes. Give the time and the stack space of `walk` in Big-O.",
          answer:
            "O(n) time, since there are 2n + 1 calls whatever the shape. O(h) space, since the stack holds one frame per level and one for an empty child.",
          check: { kind: "judged" },
        },
        {
          question: "For n nodes, about how small can h be, and how large?",
          answer: "About log2 n, when the tree is balanced, and n, when it is a chain.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "one-split",
      type: "trace",
      title: "The first split of a rebuild",
      subskills: ["rebuild"],
      prompt: [
        "`pre` and `ino` are the preorder and inorder lists of one tree with distinct values. The program carries out the first split of a rebuild.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: py`
        pre = ["e", "b", "q", "x", "r", "g", "n"]
        ino = ["q", "b", "r", "x", "e", "g", "n"]
        root = pre[0]
        k = ino.index(root)
        left_ino, right_ino = ino[:k], ino[k + 1:]
        left_pre, right_pre = pre[1:k + 1], pre[k + 1:]
        print(root, k)
        print(left_pre, left_ino)
        print(right_pre, right_ino)
      `,
      checkpoints: [
        {
          question: "What is `k`?",
          answer: "`4`: four values sit left of e in the inorder list.",
          check: { kind: "value", expr: "k", expected: "4" },
        },
        {
          question: "What is `left_pre`?",
          answer: "`['b', 'q', 'x', 'r']`",
          check: { kind: "value", expr: "left_pre", expected: '["b", "q", "x", "r"]' },
        },
        {
          question: "What is `right_ino`?",
          answer: "`['g', 'n']`",
          check: { kind: "value", expr: "right_ino", expected: '["g", "n"]' },
        },
        {
          question: "Why is `left_pre` exactly the k values after the root in `pre`?",
          answer:
            "In preorder the root is followed by its whole left subtree, then its whole right subtree. The left subtree has k nodes, the number of values left of the root in inorder.",
          check: { kind: "judged" },
        },
        {
          question:
            "Repeat the split on `left_pre` and `left_ino`. Which node is the root of the left subtree, and what are its two children?",
          answer: "b, with left child q and right child x.",
          check: { kind: "judged" },
        },
        {
          question: "What is the postorder of the whole tree?",
          answer: "q, r, x, b, n, g, e.",
          check: { kind: "judged" },
        },
        {
          question: "Why must the values be distinct?",
          answer:
            "`ino.index(root)` finds the first copy of the value. With a repeat it could split the inorder list at the wrong place.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "postorder-depths",
      type: "predict",
      title: "A print with the depth of each call",
      subskills: ["stack-at-node", "list-orders"],
      prompt: [
        "The tree has g at the root. g's children are h and j. h has only a right child, i. j's children are l and o.",
        "`depth` counts the calls above this one, so `depth + 1` `walk` frames are on the stack at each print. Give the output without running the code.",
      ],
      program: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right

        def walk(node, depth):
            if node is None:
                return
            walk(node.left, depth + 1)
            walk(node.right, depth + 1)
            print(node.val, depth)

        root = Node("g", Node("h", None, Node("i")), Node("j", Node("l"), Node("o")))
        walk(root, 0)
      `,
      expected: { kind: "prints", stdout: "i 2\nh 1\nl 2\no 2\nj 1\ng 0\n" },
      explanation: [
        "The print comes after both calls, so each node is printed only once both of its subtrees are done: i before h, l and o before j, and g last.",
        "When i is printed, the stack holds the calls for g, h and i, three frames, so `depth` is 2. Calls that have returned, such as the one on h's empty left child, are no longer on it.",
      ],
    },
    {
      id: "boxes-on-a-page",
      type: "scenario",
      title: "The boxes on a web page",
      subskills: ["three-orders"],
      prompt: [
        "A web page is built from boxes, and each box can hold up to two others. Each node of the tree is a box: `val` is its name, `left` is the first box inside it and `right` is the second. Either one may be missing (`None`). An empty page is `None`, and both functions then return `[]`.",
        "`page_tags(root)`: return the page's tags as a list of strings, in the order they appear in the file. A box is written as its opening tag, then everything inside it, first box before second, then its closing tag. The opening tag of a box named `menu` is `<menu>` and the closing tag is `</menu>`. A box with nothing inside still has both tags.",
        "`delete_order(root)`: return the names of the boxes in the order they are deleted. A box can be deleted only once nothing is left inside it, and everything in the second box goes, along with that box, before anything in the first is touched.",
      ],
      starter: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right


        def page_tags(root):
            pass


        def delete_order(root):
            pass
      `,
      tests: [
        {
          call: "(page_tags(None), delete_order(None))",
          expected: "([], [])",
        },
        {
          call: '(page_tags(Node("logo")), delete_order(Node("logo")))',
          expected: '(["<logo>", "</logo>"], ["logo"])',
        },
        {
          setup:
            'root = Node("body", Node("menu", Node("home"), Node("help")), Node("main", Node("text")))',
          call: "page_tags(root)",
          expected:
            '["<body>", "<menu>", "<home>", "</home>", "<help>", "</help>", "</menu>", "<main>", "<text>", "</text>", "</main>", "</body>"]',
        },
        {
          setup:
            'root = Node("body", Node("menu", Node("home"), Node("help")), Node("main", Node("text")))',
          call: "delete_order(root)",
          expected: '["text", "main", "help", "home", "menu", "body"]',
        },
        {
          setup: 'root = Node("page", None, Node("list", Node("item", None, Node("icon"))))',
          call: "(page_tags(root), delete_order(root))",
          expected:
            '(["<page>", "<list>", "<item>", "<icon>", "</icon>", "</item>", "</list>", "</page>"], ["icon", "item", "list", "page"])',
        },
      ],
      reference: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right


        def page_tags(root):
            if root is None:
                return []
            return [f"<{root.val}>"] + page_tags(root.left) + page_tags(root.right) + [f"</{root.val}>"]


        def delete_order(root):
            if root is None:
                return []
            return delete_order(root.right) + delete_order(root.left) + [root.val]
      `,
      alsoAccepted: [
        py`
          class Node:
              def __init__(self, val, left=None, right=None):
                  self.val = val
                  self.left = left
                  self.right = right


          def page_tags(root):
              tags = []

              def walk(box):
                  if box is None:
                      return
                  tags.append("<" + box.val + ">")
                  walk(box.left)
                  walk(box.right)
                  tags.append("</" + box.val + ">")

              walk(root)
              return tags


          def delete_order(root):
              names = []

              def walk(box):
                  if box is None:
                      return
                  names.append(box.val)
                  walk(box.left)
                  walk(box.right)

              walk(root)
              names.reverse()
              return names
        `,
        py`
          class Node:
              def __init__(self, val, left=None, right=None):
                  self.val = val
                  self.left = left
                  self.right = right


          def page_tags(root):
              tags = []
              todo = [root]
              while todo:
                  item = todo.pop()
                  if item is None:
                      continue
                  if isinstance(item, str):
                      tags.append(item)
                      continue
                  tags.append(f"<{item.val}>")
                  todo.append(f"</{item.val}>")
                  todo.append(item.right)
                  todo.append(item.left)
              return tags


          def delete_order(root):
              names = []
              for tag in page_tags(root):
                  if not tag.startswith("</"):
                      names.insert(0, tag[1:-1])
              return names
        `,
      ],
      wrong: [
        {
          why: "Writes both tags of a box before going inside it, so every box looks empty.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def page_tags(root):
                if root is None:
                    return []
                tags = [f"<{root.val}>", f"</{root.val}>"]
                return tags + page_tags(root.left) + page_tags(root.right)


            def delete_order(root):
                if root is None:
                    return []
                return delete_order(root.right) + delete_order(root.left) + [root.val]
          `,
        },
        {
          why: "Deletes a box before the boxes inside it.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def page_tags(root):
                if root is None:
                    return []
                return [f"<{root.val}>"] + page_tags(root.left) + page_tags(root.right) + [f"</{root.val}>"]


            def delete_order(root):
                if root is None:
                    return []
                return [root.val] + delete_order(root.right) + delete_order(root.left)
          `,
        },
        {
          why: "Empties the first box before the second, the usual left side first.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def page_tags(root):
                if root is None:
                    return []
                return [f"<{root.val}>"] + page_tags(root.left) + page_tags(root.right) + [f"</{root.val}>"]


            def delete_order(root):
                if root is None:
                    return []
                return delete_order(root.left) + delete_order(root.right) + [root.val]
          `,
        },
        {
          why: "Deletes each box between its two inner boxes, while the first is still inside it.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def page_tags(root):
                if root is None:
                    return []
                return [f"<{root.val}>"] + page_tags(root.left) + page_tags(root.right) + [f"</{root.val}>"]


            def delete_order(root):
                if root is None:
                    return []
                return delete_order(root.right) + [root.val] + delete_order(root.left)
          `,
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
        id: "inorder",
        code: py`
          def walk(node, seen):
              if node.left:
                  walk(node.left, seen)
              seen.append(node)
              if node.right:
                  walk(node.right, seen)

          seen = []
          walk(root, seen)
        `,
        bind: [
          {
            type: "tree",
            shape: "binary",
            expr: "root",
            pointers: [{ name: "node", expr: "node" }],
            marks: '{n: "done" for n in seen}',
          },
          { type: "frames", names: ["node"] },
        ],
      },
      {
        id: "preorder",
        code: py`
          def walk(node, seen):
              seen.append(node)
              if node.left:
                  walk(node.left, seen)
              if node.right:
                  walk(node.right, seen)

          seen = []
          walk(root, seen)
        `,
        bind: [
          {
            type: "tree",
            shape: "binary",
            expr: "root",
            pointers: [{ name: "node", expr: "node" }],
            marks: '{n: "done" for n in seen}',
          },
          { type: "frames", names: ["node"] },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "Inorder: b with children a and e; e with children c and f",
        program: "inorder",
        setup:
          'class Node:\n    def __init__(self, val, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\nroot = Node("b", Node("a"), Node("e", Node("c"), Node("f")))',
        lines: "selected",
        steps: [
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 1,
              },
            ],
            caption: "Call `walk` on the root, b: the first frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "f",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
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
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 3,
              },
              {
                function: "walk",
                line: 1,
              },
            ],
            caption: "Call `walk` on a: push a frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "f",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o3",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 3,
              },
              {
                function: "walk",
                line: 4,
              },
            ],
            caption: "Visit a: it is added to `seen` and filled in.",
            ask: {
              kind: "value",
              prompt: "How many `walk` frames are on the stack while `a` is being visited?",
              answer: "2",
              check: {
                expr: 'call_stack().count("walk")',
                expected: "2",
              },
            },
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "f",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o3",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 3,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption: "a is finished: pop its frame.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "f",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o3",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 4,
              },
            ],
            caption: "Visit b: it is added to `seen` and filled in.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "f",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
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
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 1,
              },
            ],
            caption: "Call `walk` on e: push a frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "f",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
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
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 3,
              },
              {
                function: "walk",
                line: 1,
              },
            ],
            caption: "Call `walk` on c: push a frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "f",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 3,
              },
              {
                function: "walk",
                line: 4,
              },
            ],
            caption: "Visit c: it is added to `seen` and filled in.",
            ask: {
              kind: "choice",
              prompt: "Which node is visited next?",
              options: ["a", "b", "c", "e", "f"],
              answer: "c",
              check: {
                expr: "node.val",
                expected: '"c"',
              },
            },
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "f",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 3,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption: "c is finished: pop its frame.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "f",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 4,
              },
            ],
            caption: "Visit e: it is added to `seen` and filled in.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "f",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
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
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 1,
              },
            ],
            caption: "Call `walk` on f: push a frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "f",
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
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 4,
              },
            ],
            caption: "Visit f: it is added to `seen` and filled in.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "f",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption: "f is finished: pop its frame.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "f",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 6,
              },
            ],
            caption: "e is finished: pop its frame.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "f",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
            ],
            caption: "b is finished: pop its frame.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "f",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "b",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "a",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "e",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o5",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o6",
                        },
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "c",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "f",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The traversal is over. `seen` holds every node in inorder.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "b",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "f",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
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
        label: "Preorder: m with children j and q; j with only a right child, k",
        program: "preorder",
        setup:
          'class Node:\n    def __init__(self, val, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\nroot = Node("m", Node("j", None, Node("k")), Node("q"))',
        lines: "selected",
        steps: [
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 1,
              },
            ],
            caption: "Call `walk` on the root, m: the first frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: "k",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "m",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "j",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "k",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "q",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 2,
              },
            ],
            caption: "Visit m: it is added to `seen` and filled in.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: "k",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "m",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "j",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "k",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "q",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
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
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 4,
              },
              {
                function: "walk",
                line: 1,
              },
            ],
            caption: "Call `walk` on j: push a frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: "k",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o3",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "m",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "j",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "k",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "q",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 4,
              },
              {
                function: "walk",
                line: 2,
              },
            ],
            caption: "Visit j: it is added to `seen` and filled in.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: "k",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o3",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "m",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "j",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "k",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "q",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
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
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 4,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 1,
              },
            ],
            caption: "Call `walk` on k: push a frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: "k",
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o3",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "m",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "j",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "k",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "q",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 4,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 2,
              },
            ],
            caption: "Visit k: it is added to `seen` and filled in.",
            ask: {
              kind: "choice",
              prompt: "Which node is visited next?",
              options: ["j", "k", "m", "q"],
              answer: "k",
              check: {
                expr: "node.val",
                expected: '"k"',
              },
            },
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: "k",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o3",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "m",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "j",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "k",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "q",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 4,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption: "k is finished: pop its frame.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: "k",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o3",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "m",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "j",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "k",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "q",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 4,
              },
              {
                function: "walk",
                line: 6,
              },
            ],
            caption: "j is finished: pop its frame.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: "k",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o3",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "m",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "j",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "k",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "q",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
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
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 1,
              },
            ],
            caption: "Call `walk` on q: push a frame.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: "k",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "m",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "j",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "k",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "q",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 2,
              },
            ],
            caption: "Visit q: it is added to `seen` and filled in.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "k",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "m",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "j",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "k",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "q",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
              {
                function: "walk",
                line: 5,
              },
            ],
            caption: "q is finished: pop its frame.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "k",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "m",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "j",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "k",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "q",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "<module>",
                line: 9,
              },
              {
                function: "walk",
                line: 6,
              },
            ],
            caption: "m is finished: pop its frame.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "k",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "walk",
                    vars: [
                      {
                        name: "node",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "m",
                      },
                      {
                        name: "left",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o5",
                        },
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Node",
                    bases: [],
                    methods: ["__init__"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "j",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: {
                          ref: "o4",
                        },
                      },
                    ],
                  },
                  {
                    id: "o4",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "k",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Node",
                    attrs: [
                      {
                        name: "val",
                        value: "q",
                      },
                      {
                        name: "left",
                        value: null,
                      },
                      {
                        name: "right",
                        value: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The traversal is over. `seen` holds every node in preorder.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "m",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "j",
                    children: [null, "t4"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "q",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "k",
                    children: [null, null],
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
                    name: "global",
                    vars: [],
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
      number: 105,
      title: "Construct Binary Tree from Preorder and Inorder Traversal",
      url: "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason:
        "The traversal orders put to work: the first preorder value is the root, and the inorder list splits around it.",
    },
  ],

  exercises: [
    {
      id: "three-recursive",
      kind: "code",
      title: "preorder, inorder and postorder",
      subskills: ["three-orders", "list-orders"],
      statement: [
        "Write `preorder(root)`, `inorder(root)` and `postorder(root)` with recursion. Each returns the values of a binary tree as a list in its order, and an empty tree gives `[]`.",
        "Do not use `while`.",
      ],
      starter: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right


        def preorder(root):
            pass


        def inorder(root):
            pass


        def postorder(root):
            pass
      `,
      forbidden: ["while"],
      tests: [
        {
          setup: 'root = Node("a", Node("b", Node("d")), Node("c", Node("e"), Node("f")))',
          call: "(preorder(root), inorder(root), postorder(root))",
          expected:
            '(["a", "b", "d", "c", "e", "f"], ["d", "b", "a", "e", "c", "f"], ["d", "b", "e", "f", "c", "a"])',
        },
        { call: "(preorder(None), inorder(None), postorder(None))", expected: "([], [], [])" },
        {
          setup: "root = Node(9, None, Node(8, None, Node(7)))",
          call: "(preorder(root), inorder(root), postorder(root))",
          expected: "([9, 8, 7], [9, 8, 7], [7, 8, 9])",
        },
      ],
      reference: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right


        def preorder(root):
            out = []

            def walk(node):
                if node is None:
                    return
                out.append(node.val)
                walk(node.left)
                walk(node.right)

            walk(root)
            return out


        def inorder(root):
            out = []

            def walk(node):
                if node is None:
                    return
                walk(node.left)
                out.append(node.val)
                walk(node.right)

            walk(root)
            return out


        def postorder(root):
            out = []

            def walk(node):
                if node is None:
                    return
                walk(node.left)
                walk(node.right)
                out.append(node.val)

            walk(root)
            return out
      `,
      alsoAccepted: [
        py`
          class Node:
              def __init__(self, val, left=None, right=None):
                  self.val = val
                  self.left = left
                  self.right = right


          def preorder(root):
              if root is None:
                  return []
              return [root.val] + preorder(root.left) + preorder(root.right)


          def inorder(root):
              if root is None:
                  return []
              return inorder(root.left) + [root.val] + inorder(root.right)


          def postorder(root):
              if root is None:
                  return []
              return postorder(root.left) + postorder(root.right) + [root.val]
        `,
        py`
          class Node:
              def __init__(self, val, left=None, right=None):
                  self.val = val
                  self.left = left
                  self.right = right


          def collect(node, out, where):
              if node is None:
                  return
              if where == "pre":
                  out.append(node.val)
              collect(node.left, out, where)
              if where == "in":
                  out.append(node.val)
              collect(node.right, out, where)
              if where == "post":
                  out.append(node.val)


          def preorder(root):
              out = []
              collect(root, out, "pre")
              return out


          def inorder(root):
              out = []
              collect(root, out, "in")
              return out


          def postorder(root):
              out = []
              collect(root, out, "post")
              return out
        `,
      ],
      wrong: [
        {
          why: "Visits the right subtree before the left one in postorder.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def preorder(root):
                if root is None:
                    return []
                return [root.val] + preorder(root.left) + preorder(root.right)


            def inorder(root):
                if root is None:
                    return []
                return inorder(root.left) + [root.val] + inorder(root.right)


            def postorder(root):
                if root is None:
                    return []
                return postorder(root.right) + postorder(root.left) + [root.val]
          `,
        },
        {
          why: "Calls `preorder` inside `inorder`, so only the top level is in inorder.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def preorder(root):
                if root is None:
                    return []
                return [root.val] + preorder(root.left) + preorder(root.right)


            def inorder(root):
                if root is None:
                    return []
                return preorder(root.left) + [root.val] + preorder(root.right)


            def postorder(root):
                if root is None:
                    return []
                return postorder(root.left) + postorder(root.right) + [root.val]
          `,
        },
        {
          why: "Has no base case for an empty tree, so the first missing child raises `AttributeError`.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def preorder(root):
                out = [root.val]
                if root.left:
                    out += preorder(root.left)
                if root.right:
                    out += preorder(root.right)
                return out


            def inorder(root):
                out = []
                if root.left:
                    out += inorder(root.left)
                out.append(root.val)
                if root.right:
                    out += inorder(root.right)
                return out


            def postorder(root):
                out = []
                if root.left:
                    out += postorder(root.left)
                if root.right:
                    out += postorder(root.right)
                out.append(root.val)
                return out
          `,
        },
      ],
    },
    {
      id: "inorder-with-stack",
      kind: "code",
      title: "inorder(root) with an explicit stack",
      subskills: ["explicit-stack", "cost"],
      statement: [
        "Write `inorder(root)`, which returns the values of a binary tree in inorder as a list, using a list as an explicit stack and no recursion. An empty tree gives `[]`.",
        "One test uses a chain of 3,000 left children, which is too deep for a recursive version.",
      ],
      starter: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right


        def inorder(root):
            pass
      `,
      tests: [
        {
          setup: "root = Node(6, Node(3, Node(1), Node(4)), Node(9, Node(8)))",
          call: "inorder(root)",
          expected: "[1, 3, 4, 6, 8, 9]",
        },
        { call: "inorder(None)", expected: "[]" },
        {
          setup: 'root = Node("p", None, Node("q", Node("r")))',
          call: "inorder(root)",
          expected: '["p", "r", "q"]',
        },
        {
          setup: "root = None\nfor v in range(3000):\n    root = Node(v, root)",
          call: "inorder(root) == list(range(3000))",
          expected: "True",
        },
      ],
      reference: py`
        class Node:
            def __init__(self, val, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right


        def inorder(root):
            out = []
            stack = []
            node = root
            while node or stack:
                while node:
                    stack.append(node)
                    node = node.left
                node = stack.pop()
                out.append(node.val)
                node = node.right
            return out
      `,
      alsoAccepted: [],
      wrong: [
        {
          why: "Visits a node when it is pushed instead of when it is popped, which gives preorder.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def inorder(root):
                out = []
                stack = []
                node = root
                while node or stack:
                    while node:
                        out.append(node.val)
                        stack.append(node)
                        node = node.left
                    node = stack.pop()
                    node = node.right
                return out
          `,
        },
        {
          why: "Never moves to the right child after a visit, so right subtrees are lost.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def inorder(root):
                out = []
                stack = []
                node = root
                while node:
                    stack.append(node)
                    node = node.left
                while stack:
                    out.append(stack.pop().val)
                return out
          `,
        },
        {
          why: "Recurses, so the 3,000-node chain raises `RecursionError`.",
          code: py`
            class Node:
                def __init__(self, val, left=None, right=None):
                    self.val = val
                    self.left = left
                    self.right = right


            def inorder(root):
                if root is None:
                    return []
                return inorder(root.left) + [root.val] + inorder(root.right)
          `,
        },
      ],
    },
  ],

  defence: [
    '"Where does the visit sit in your traversal, and what order does that give?"',
    '"What is on the call stack when you reach the deepest leaf?"',
    '"What are the time and space costs, and what tree makes the space worst?"',
    '"Your tree could be a chain of a million nodes. What do you change?"',
  ],
} satisfies SubconceptInput;
