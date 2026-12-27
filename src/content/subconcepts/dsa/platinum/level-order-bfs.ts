// DSA-P2.6 Level-Order BFS: written from its outline in CURRICULUM.md.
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

/** The class for the org-chart exercise: a person with any number of reports. */
const PERSON = py`
  from collections import deque


  class Person:
      def __init__(self, name, kids=None):
          self.name = name
          self.kids = kids if kids is not None else []
`;

/** Prefixes an exercise solution with the person class. */
function withPerson(code: string): string {
  return `${PERSON}\n\n${code}`;
}

/** The setup shared by the visualisation presets: the node class and the deque import. */
function presetSetup(tree: string): string {
  return `${NODE}\nfrom collections import deque\n\nroot = ${tree}`;
}

export default {
  id: "dsa.binary-trees.level-order-bfs",
  code: "DSA-P2.6",
  track: "dsa",
  tier: "platinum",
  subtier: 2,
  pattern: "Binary Trees",
  name: "Level-Order BFS",
  summary:
    "Visit a tree level by level with a queue, handle one level per round by reading the queue's length first, stop at the first node that answers a closest-to-the-root question, and weigh the queue's O(w) space against a depth-first search's O(h).",
  buildsOn: [
    "dsa.binary-trees.tree-traversals",
    "dsa.abstract-data-types.stack-and-queue-adts",
    "dsa.binary-trees.dfs-return-values",
  ],
  followedBy: ["dsa.grids.grid-flood-fill", "dsa.graphs.adjacency-list-traversal"],

  triggers: [
    "level by level",
    "closest to the root",
    "rightmost node on each level",
    "minimum depth",
    "same depth",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Breadth-first search visits a tree level by level: the root, then every node one step below it, then every node two steps below, and so on. A queue keeps that order. Take a node from the front, then add its children to the back. In Python the queue is a `deque`, whose `popleft` is O(1).",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          #      p
          #     / \
          #    q   r      queue: [p]  [q, r]  [r, s]  [s, t]  [t]  []
          #   /   /
          #  s   t        visits: p q r s t
        `,
      },
      {
        kind: "text",
        text: "To handle one level at a time, read `len(queue)` before an inner loop and take exactly that many nodes in it. The children they add wait behind them for the next round.",
      },
      {
        kind: "text",
        text: "When the question asks for the node nearest the root with some property, such as the shallowest leaf, BFS can stop at the first match it takes off the queue. Work out for yourself why no later node can beat it.",
      },
      {
        kind: "text",
        text: "Inside the inner loop, the loop index says where a node sits in its level: index 0 is the leftmost node, and index `size - 1` the rightmost.",
      },
      {
        kind: "text",
        text: "The queue never holds more than about two levels, so BFS needs O(w) extra space, where w is the width of the widest level. A recursive depth-first search needs O(h) stack instead.",
      },
    ],
    links: [
      {
        title: "Breadth-First Search Introduction",
        url: "https://www.hellointerview.com/learn/code/breadth-first-search/introduction",
      },
      {
        title: "Breadth-First Search Fundamentals",
        url: "https://www.hellointerview.com/learn/code/breadth-first-search/fundamentals",
      },
      {
        title: "Level Order Sum",
        url: "https://www.hellointerview.com/learn/code/breadth-first-search/level-order-sum",
      },
      {
        title: "Rightmost Node",
        url: "https://www.hellointerview.com/learn/code/breadth-first-search/rightmost-node",
      },
      {
        title: "Zigzag Level Order",
        url: "https://www.hellointerview.com/learn/code/breadth-first-search/zigzag-level-order",
      },
      {
        title: "Maximum Width of Binary Tree",
        url: "https://www.hellointerview.com/learn/code/breadth-first-search/maximum-width-of-binary-tree",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "queue-order",
        title: "Front out, back in",
        statement: "Traverse with a queue: remove from the front, add children to the back.",
        opening:
          '"The root is 81, its children are 64 and 92, and 64 has children 57 and 70. Why does BFS use a queue here, and what order comes out if you swap it for a stack?"',
        level4:
          '"A queue hands nodes back in the order they joined, and a whole level joins before any of its children, so the order is 81, 64, 92, 57, 70. With a stack the newest node comes back first: after 81 I pop 92, then 64, then 70, then 57, which is a depth-first order with the right side first. Each node is added and removed once, so both are O(n) time. I use `deque.popleft`, which is O(1); `list.pop(0)` shifts every remaining item, so a list as the queue makes the walk O(n squared) on a wide tree. The queue holds at most O(w) nodes."',
        belowLevel4:
          "The player adds children to the front, or cannot say why a list with `pop(0)` is slow.",
      },
      {
        id: "level-size",
        title: "One level per round",
        statement: "Process one level at a time by reading the queue length before the inner loop.",
        opening:
          "\"Return the product of each level's values. Why must you read the queue's length before the inner loop, and what goes wrong if the inner loop runs while the queue is not empty?\"",
        level4:
          '"At the start of a round the queue holds exactly one level, so `size = len(queue)` says how many removals belong to it, and the children added during the round wait behind them. If the inner loop ran while the queue was not empty, it would run straight on into the children, and the whole tree would come out as one level. I start each round\'s product at 1, multiply in each node, and append it after the inner loop. Every node is handled once: O(n) time and O(w) space. An empty tree returns an empty list. A depth-first walk that passes the depth down and multiplies into products[depth] also works, with O(h) stack."',
        belowLevel4:
          "The player tracks levels with a counter that drifts, or re-reads the length inside the loop.",
      },
      {
        id: "first-leaf",
        title: "First leaf is shallowest",
        statement: "Explain why the first leaf reached by BFS is the shallowest.",
        opening:
          '"A tree has a leaf two levels below the root on the right, and a chain of 5,000 nodes on the left. Which finds the shallowest leaf sooner, BFS or a recursive DFS, and why is the first leaf BFS removes guaranteed to be the shallowest?"',
        level4:
          "\"BFS. It removes every node at depth d before any node at depth d + 1, so when it first removes a leaf, every shallower node has already been removed and none of them was a leaf. It can stop there, after the top three levels. A DFS that returns the smaller of its children's answers has to walk the whole chain, and 5,000 frames is past Python's default recursion limit. The DFS also has a trap: a node with one child is not a leaf, so its empty side must not count as depth 0. BFS is still O(n) in the worst case, with O(w) space, but it stops early.\"",
        belowLevel4:
          "The player says BFS is faster in general, without the level-by-level argument, or counts a node with one child as a leaf.",
      },
      {
        id: "level-edge",
        title: "First or last of a level",
        statement: "Record the first or last node of each level.",
        opening:
          '"For each level of a tree, return the value of its leftmost node. Where in the loop do you record it, and how would a depth-first walk find the same nodes?"',
        level4:
          '"In the inner loop I record the node when the index is 0, since the first node removed in a round is the leftmost of its level. A level\'s leftmost node can hang from the right side of its parent when everything further left has no children, and the queue handles that without a special case. With DFS I pass the depth down, go left before right, and record a node when its depth equals the length of the result list so far, so the first node seen at each new depth wins. Both are O(n) time; BFS uses O(w) space and DFS O(h). An empty tree gives an empty list."',
        belowLevel4:
          "The player follows the left child from the root down and misses a leftmost node that hangs from a right child.",
      },
      {
        id: "bfs-space",
        title: "O(w) against O(h)",
        statement: "Compare with DFS on space: O(w) for the widest level against O(h).",
        opening:
          '"A perfect binary tree has 1,023 nodes. How many nodes can the BFS queue hold at once, and how many frames does a recursive DFS need? Which would you choose if the tree were a chain of 1,023 nodes?"',
        level4:
          '"A perfect tree of 1,023 nodes has 10 levels, and the last holds 512 leaves, so the queue reaches 512 nodes: O(w), and w is about n / 2 for a full tree. A recursive DFS holds one frame per node on the current path, 10 plus one for an empty child: O(h). On a chain the picture flips. The queue never holds more than one node, while recursion needs 1,023 frames, past Python\'s default limit of 1,000, so BFS or an explicit stack is the safe choice. Time is O(n) either way."',
        belowLevel4:
          "The player says BFS always uses more memory, or gives O(n) space for both without saying when.",
      },
    ],
  },

  drills: [
    {
      id: "queue-per-level",
      type: "trace",
      title: "level_widths with the queue at each level",
      subskills: ["level-size", "queue-order"],
      prompt: [
        "The tree has k at the root. k's children are d and r. d's children are b and f, and f has only a left child, e. r has only a right child, w, whose children are t and z.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        from collections import deque

        def level_widths(root):
            widths = []
            queue = deque([root])
            while queue:
                size = len(queue)
                widths.append(size)
                for _ in range(size):
                    node = queue.popleft()
                    if node.left:
                        queue.append(node.left)
                    if node.right:
                        queue.append(node.right)
            return widths

        root = Node("k", Node("d", Node("b"), Node("f", Node("e"))), Node("r", None, Node("w", Node("t"), Node("z"))))
        print(level_widths(root))
      `),
      checkpoints: [
        {
          question:
            "What does the queue hold each time line 13 runs, front first? Give the nodes' values.",
          answer: "`['k']`, then `['d', 'r']`, then `['b', 'f', 'w']`, then `['e', 't', 'z']`.",
          check: {
            kind: "value",
            expr: "[n.val for n in queue]",
            expected: '[["k"], ["d", "r"], ["b", "f", "w"], ["e", "t", "z"]]',
            at: { line: 13, hit: "all" },
          },
        },
        {
          question: "What does the queue hold just after f is removed? Give the nodes' values.",
          answer:
            "`['w']`: b has been removed and added nothing, and f's child e has not been added yet.",
          check: {
            kind: "value",
            expr: "[n.val for n in queue]",
            expected: '["w"]',
            at: { line: 16, moment: "after", when: 'node.val == "f"' },
          },
        },
        {
          question: "What is printed?",
          answer: "`[1, 2, 3, 3]`",
          check: { kind: "stdout", expected: "[1, 2, 3, 3]\n" },
        },
        {
          question: "How many times does line 16 run?",
          answer: "9: every node is removed exactly once.",
          check: { kind: "runs", line: 16, expected: 9 },
        },
        {
          question:
            "During the round for the level b, f, w, the queue also holds e, t and z by the end. Why are they not counted in that round?",
          answer:
            "`size` was read as 3 before the inner loop, so the loop removes exactly three nodes. The children added during the round wait for the next one.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "size-re-read",
      type: "predict",
      title: "Re-reading the queue length",
      subskills: ["level-size"],
      prompt: [
        "`level_sums` is meant to return the sum of each level. Its inner loop checks `len(queue)` again before every removal.",
        "The tree is 1 at the root, 2 and 3 below it, and 4, 5, 6 and 7 as leaves, left to right. Give the output without running the code.",
      ],
      program: withNode(py`
        from collections import deque

        def level_sums(root):
            sums = []
            queue = deque([root])
            while queue:
                total = 0
                count = 0
                while count < len(queue):
                    node = queue.popleft()
                    count += 1
                    total += node.val
                    if node.left:
                        queue.append(node.left)
                    if node.right:
                        queue.append(node.right)
                sums.append(total)
            return sums

        print(level_sums(Node(1, Node(2, Node(4), Node(5)), Node(3, Node(6), Node(7)))))
      `),
      expected: { kind: "prints", stdout: "[10, 11, 7]\n" },
      explanation: [
        "Every removal lowers `len(queue)` by one and every child added raises it, so the condition keeps moving. The first round removes 1, 2, 3 and 4 before `count` catches up with the shrinking queue, giving 10.",
        "The second round starts with 5, 6 and 7 waiting, removes 5 and 6, and stops when `count` reaches 2 with one node left: 11. The last round takes 7. The true sums are 1, 5 and 22.",
      ],
      followUps: [
        {
          question: "Change line 15 so that each round reads the length once, before it starts.",
          line: 15,
          replacement: "for _ in range(len(queue)):",
          expected: { kind: "prints", stdout: "[1, 5, 22]\n" },
        },
      ],
    },
    {
      id: "pop-not-popleft",
      type: "predict",
      title: "Taking from the wrong end",
      subskills: ["queue-order"],
      prompt: [
        "`visit` is meant to list the tree level by level, but it takes nodes with `pop`, from the back of the deque.",
        "Give the output without running the code.",
      ],
      program: withNode(py`
        from collections import deque

        def visit(root):
            out = []
            queue = deque([root])
            while queue:
                node = queue.pop()
                out.append(node.val)
                if node.left:
                    queue.append(node.left)
                if node.right:
                    queue.append(node.right)
            return out

        print(visit(Node("a", Node("b", Node("d"), Node("e")), Node("c", None, Node("f")))))
      `),
      expected: { kind: "prints", stdout: "['a', 'c', 'f', 'b', 'e', 'd']\n" },
      explanation: [
        "Taking from the same end you add to makes the deque a stack. After a, the newest node is c, so c comes next, then its child f, before b is ever reached.",
        "The result is a depth-first order that visits the right side first, not a level order.",
      ],
      followUps: [
        {
          question: "Change line 13 so that the program lists the levels in order.",
          line: 13,
          replacement: "node = queue.popleft()",
          expected: { kind: "prints", stdout: "['a', 'b', 'c', 'd', 'e', 'f']\n" },
        },
      ],
    },
    {
      id: "level-spread",
      type: "implement",
      title: "The inner loop of level_spread",
      subskills: ["level-size", "queue-order"],
      prompt: [
        "A tiered stand at a stadium is stored as a binary tree of seat prices, one tier per level. The spread of a tier is its highest price minus its lowest.",
        "`level_spread(root)` returns the spread of each tier, top tier first. Replace `break` with the inner loop that handles exactly one level, adds the children to the queue, and appends that level's spread.",
      ],
      starter: withNode(py`
        from collections import deque


        def level_spread(root):
            spreads = []
            if root is None:
                return spreads
            queue = deque([root])
            while queue:
                break
            return spreads
      `),
      tests: [
        { call: "level_spread(None)", expected: "[]" },
        { call: "level_spread(Node(7))", expected: "[0]" },
        { call: "level_spread(Node(5, Node(9), Node(2)))", expected: "[0, 7]" },
        {
          call: "level_spread(Node(4, Node(8, Node(1), Node(6)), Node(3, None, Node(12))))",
          expected: "[0, 5, 11]",
        },
        {
          call: "level_spread(Node(10, Node(2, Node(7, Node(30))), Node(15, Node(9), Node(1, None, Node(4)))))",
          expected: "[0, 13, 8, 26]",
        },
      ],
      reference: withNode(py`
        from collections import deque


        def level_spread(root):
            spreads = []
            if root is None:
                return spreads
            queue = deque([root])
            while queue:
                size = len(queue)
                low = high = queue[0].val
                for _ in range(size):
                    node = queue.popleft()
                    low = min(low, node.val)
                    high = max(high, node.val)
                    if node.left:
                        queue.append(node.left)
                    if node.right:
                        queue.append(node.right)
                spreads.append(high - low)
            return spreads
      `),
      alsoAccepted: [
        withNode(py`
          from collections import deque


          def level_spread(root):
              spreads = []
              if root is None:
                  return spreads
              queue = deque([root])
              while queue:
                  values = []
                  for _ in range(len(queue)):
                      node = queue.popleft()
                      values.append(node.val)
                      for child in (node.left, node.right):
                          if child:
                              queue.append(child)
                  spreads.append(max(values) - min(values))
              return spreads
        `),
      ],
      wrong: [
        {
          why: "Re-reads the queue length before every removal, so levels run into each other.",
          code: withNode(py`
            from collections import deque


            def level_spread(root):
                spreads = []
                if root is None:
                    return spreads
                queue = deque([root])
                while queue:
                    values = []
                    count = 0
                    while count < len(queue):
                        node = queue.popleft()
                        count += 1
                        values.append(node.val)
                        if node.left:
                            queue.append(node.left)
                        if node.right:
                            queue.append(node.right)
                    spreads.append(max(values) - min(values))
                return spreads
          `),
        },
        {
          why: "Appends inside the inner loop, so it records a running spread after every node instead of one per level.",
          code: withNode(py`
            from collections import deque


            def level_spread(root):
                spreads = []
                if root is None:
                    return spreads
                queue = deque([root])
                while queue:
                    values = []
                    for _ in range(len(queue)):
                        node = queue.popleft()
                        values.append(node.val)
                        if node.left:
                            queue.append(node.left)
                        if node.right:
                            queue.append(node.right)
                        spreads.append(max(values) - min(values))
                return spreads
          `),
        },
        {
          why: "Takes nodes from the back with `pop`, so the deque acts as a stack and a round mixes nodes from two levels.",
          code: withNode(py`
            from collections import deque


            def level_spread(root):
                spreads = []
                if root is None:
                    return spreads
                queue = deque([root])
                while queue:
                    values = []
                    for _ in range(len(queue)):
                        node = queue.pop()
                        values.append(node.val)
                        if node.left:
                            queue.append(node.left)
                        if node.right:
                            queue.append(node.right)
                    spreads.append(max(values) - min(values))
                return spreads
          `),
        },
      ],
    },
    {
      id: "nearest-even",
      type: "trace",
      title: "nearest_even with depths in the queue",
      subskills: ["first-leaf", "queue-order"],
      prompt: [
        "`nearest_even` returns an even value closest to the root, with its depth. The queue holds pairs of a node and its depth, so no level loop is needed.",
        "The tree has 7 at the root, with children 3 and 5. 3's children are 9 and 1, and 9 has a left child 4. 5 has only a right child, 8, whose left child is 6.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        from collections import deque

        def nearest_even(root):
            queue = deque([(root, 0)])
            while queue:
                node, depth = queue.popleft()
                if node.val % 2 == 0:
                    return node.val, depth
                if node.left:
                    queue.append((node.left, depth + 1))
                if node.right:
                    queue.append((node.right, depth + 1))
            return None

        root = Node(7, Node(3, Node(9, Node(4)), Node(1)), Node(5, None, Node(8, Node(6))))
        print(nearest_even(root))
      `),
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`(8, 2)`",
          check: { kind: "stdout", expected: "(8, 2)\n" },
        },
        {
          question: "How many nodes are removed from the queue before the function returns?",
          answer: "6: 7, 3, 5, 9, 1 and 8.",
          check: { kind: "runs", line: 12, expected: 6 },
        },
        {
          question: "Which `(value, depth)` pairs are in the queue just after 8 is taken off it?",
          answer: "One pair, 4 at depth 3, added when 9 was removed.",
          check: {
            kind: "value",
            expr: "[(n.val, d) for n, d in queue]",
            expected: "[(4, 3)]",
            accept: ["(4, 3)"],
            at: { line: 13, when: "node.val == 8" },
          },
        },
        {
          question: "Which even value would a preorder DFS meet first, and at what depth?",
          answer:
            "4, at depth 3: preorder goes down the left side through 3 and 9 before it ever looks at 5's side.",
          check: { kind: "judged" },
        },
        {
          question: "Why can no node removed after 8 be an even value nearer the root?",
          answer:
            "Nodes leave the queue in order of depth, so every node at depth 2 or less has already been removed, and 8 was the first even one. Anything left is at depth 2 or deeper.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "one-sided-min",
      type: "predict",
      title: "A depth-first shallowest leaf",
      subskills: ["first-leaf"],
      prompt: [
        "`shallowest` is meant to return the number of nodes on the shortest path from the root down to a leaf.",
        "Give the output without running the code.",
      ],
      program: withNode(py`
        def shallowest(node):
            if node is None:
                return 0
            return 1 + min(shallowest(node.left), shallowest(node.right))

        print(shallowest(Node(1, Node(2, Node(3), Node(4)), Node(5))))
        print(shallowest(Node(1, None, Node(2, Node(3)))))
      `),
      expected: { kind: "prints", stdout: "2\n1\n" },
      explanation: [
        "In the first tree every node has zero or two children, so the answer is right: 1 to 5 is two nodes.",
        "In the second tree the root has no left child. That empty side returns 0, and `min` picks it, so the root reports 1 as if it were a leaf. The only leaf is 3, three nodes down. A queue avoids the trap, because it only stops at a node it has checked has no children.",
      ],
    },
    {
      id: "link-levels",
      type: "implement",
      title: "link_levels(root)",
      subskills: ["level-edge", "level-size"],
      prompt: [
        "A seating plan is a binary tree, and every guest should be able to pass a note to the guest on their right in the same row, a row being one level of the tree.",
        "Write `link_levels(root)`, which sets `node.next` on every node to the next node to its right on the same level, or to `None` for the last node of each level. It returns nothing.",
      ],
      starter: withNode(py`
        from collections import deque


        def link_levels(root):
            pass
      `),
      tests: [
        { call: "link_levels(None)", expected: "None" },
        {
          setup: "a = Node('a')\nlink_levels(a)",
          call: "a.next",
          expected: "None",
        },
        {
          setup:
            "a, b, c, d, e, f = (Node(v) for v in 'abcdef')\na.left, a.right = b, c\nb.left = d\nc.left, c.right = e, f\nnodes = [a, b, c, d, e, f]\nlink_levels(a)",
          call: "[n.next.val if n.next else None for n in nodes]",
          expected: "[None, 'c', None, 'e', 'f', None]",
        },
        {
          setup:
            "a, b, c, d, e = (Node(v) for v in 'abcde')\na.left, a.right = b, c\nb.right = d\nc.left = e\nnodes = [a, b, c, d, e]\nlink_levels(a)",
          call: "[n.next.val if n.next else None for n in nodes]",
          expected: "[None, 'c', None, 'e', None]",
        },
      ],
      reference: withNode(py`
        from collections import deque


        def link_levels(root):
            if root is None:
                return
            queue = deque([root])
            while queue:
                size = len(queue)
                for i in range(size):
                    node = queue.popleft()
                    node.next = queue[0] if i < size - 1 else None
                    if node.left:
                        queue.append(node.left)
                    if node.right:
                        queue.append(node.right)
      `),
      wrong: [
        {
          why: "Links every node to whatever is next in the queue, so the last node of a level points at the first node of the level below.",
          code: withNode(py`
            from collections import deque


            def link_levels(root):
                if root is None:
                    return
                queue = deque([root])
                while queue:
                    node = queue.popleft()
                    if node.left:
                        queue.append(node.left)
                    if node.right:
                        queue.append(node.right)
                    node.next = queue[0] if queue else None
          `),
        },
        {
          why: "Links only two children of the same parent, so d never reaches its cousin e.",
          code: withNode(py`
            def link_levels(root):
                if root is None:
                    return
                root.next = None
                walk(root)


            def walk(node):
                for child in (node.left, node.right):
                    if child is not None:
                        child.next = None
                if node.left is not None and node.right is not None:
                    node.left.next = node.right
                for child in (node.left, node.right):
                    if child is not None:
                        walk(child)
          `),
        },
        {
          why: "Stops one short: it treats index `size - 2` as the last of the level, so the next-to-last node of each level gets `None`.",
          code: withNode(py`
            from collections import deque


            def link_levels(root):
                if root is None:
                    return
                queue = deque([root])
                while queue:
                    size = len(queue)
                    for i in range(size):
                        node = queue.popleft()
                        node.next = queue[0] if i < size - 2 else None
                        if node.left:
                            queue.append(node.left)
                        if node.right:
                            queue.append(node.right)
          `),
        },
      ],
    },
    {
      id: "peak-queue",
      type: "trace",
      title: "Queue size against stack depth",
      subskills: ["bfs-space"],
      prompt: [
        "`bushy` is a perfect tree with four levels, 15 nodes. `chain` is 15 nodes, each the left child of the next one built. `peak_queue` reports the most nodes the BFS queue ever holds; `height` is a recursive DFS.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        from collections import deque

        def full(d):
            return None if d == 0 else Node(d, full(d - 1), full(d - 1))

        def peak_queue(root):
            queue = deque([root])
            peak = 1
            while queue:
                node = queue.popleft()
                if node.left:
                    queue.append(node.left)
                if node.right:
                    queue.append(node.right)
                peak = max(peak, len(queue))
            return peak

        def height(node):
            if node is None:
                return 0
            return 1 + max(height(node.left), height(node.right))

        bushy = full(4)
        chain = None
        for v in range(15):
            chain = Node(v, chain)
        print(peak_queue(bushy), height(bushy))
        print(peak_queue(chain), height(chain))
      `),
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`8 4`, then `1 15`.",
          check: { kind: "stdout", expected: "8 4\n1 15\n" },
        },
        {
          question:
            "`full(d)` gives every node of a level the same value, d at the root down to 1 at the leaves. What values does the queue hold when `peak` first becomes 8?",
          answer:
            "Eight 1s: the whole bottom level, just after the last node above it was removed and its children added.",
          check: {
            kind: "value",
            expr: "[n.val for n in queue]",
            expected: "[1, 1, 1, 1, 1, 1, 1, 1]",
            at: { line: 21, moment: "after", when: "peak == 8", hit: 1 },
          },
        },
        {
          question: "How many `height` frames are active at the deepest point of the run?",
          answer: "16: one per node of the chain and one for the empty child below the last.",
          check: {
            kind: "value",
            expr: 'call_stack().count("height")',
            expected: "16",
            at: { line: 25, hit: "deepest" },
          },
        },
        {
          question:
            "For a perfect tree of n nodes and for a chain of n nodes, give the queue's peak and the stack's depth in Big-O.",
          answer:
            "Perfect tree: the queue peaks at the bottom level, about n / 2 nodes, O(w) = O(n), while the stack is O(h) = O(log n). Chain: the queue holds one node, O(1), while the stack is O(n). Neither wins on every shape.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "same-row",
      type: "predict",
      title: "Two names on the same level",
      subskills: ["level-size"],
      prompt: [
        "`same_row` says whether two names sit at the same depth of a family tree. It walks one level per round and stops at the first level that holds either name.",
        "The tree has ivy at the root, with children jo and ned. jo's children are lu and max. ned has only a right child, ola, whose left child is pat. Give the output without running the code.",
      ],
      program: withNode(py`
        from collections import deque

        def same_row(root, a, b):
            queue = deque([root])
            while queue:
                row = set()
                for _ in range(len(queue)):
                    node = queue.popleft()
                    row.add(node.val)
                    if node.left:
                        queue.append(node.left)
                    if node.right:
                        queue.append(node.right)
                if a in row or b in row:
                    return a in row and b in row
            return False

        t = Node("ivy", Node("jo", Node("lu"), Node("max")), Node("ned", None, Node("ola", Node("pat"))))
        print(same_row(t, "lu", "ola"), same_row(t, "jo", "max"))
        print(same_row(t, "pat", "zoe"), same_row(t, "kim", "zoe"))
      `),
      expected: { kind: "prints", stdout: "True False\nFalse False\n" },
      explanation: [
        "lu and ola are both on the third level, so the first call finds them in the same round.",
        "jo is on the second level and max on the third. The round for the second level holds jo but not max, so the function answers `False` without looking further.",
        "zoe is not in the tree, so no level holds both names. kim is not either, so the last call walks every level and falls through to `False`.",
      ],
    },
    {
      id: "bfs-or-dfs",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["first-leaf", "bfs-space"],
      prompt: [
        "Each statement is shown without a label.",
        "Choose BFS or DFS, name the pattern, and give the words that decided it.",
      ],
      statements: [
        {
          text: "Print a company's org chart level by level, and flag any rank that has more than ten people in it.",
          answer: "BFS: one level per round",
          subconcept: "dsa.binary-trees.level-order-bfs",
          why: '"Level by level" is a queue that handles one level per round.',
        },
        {
          text: "A site map is a huge tree of pages. Find the page closest to the root that mentions a given word.",
          answer: "BFS: stop at the first match",
          subconcept: "dsa.binary-trees.level-order-bfs",
          why: '"Closest to the root": BFS meets nodes in order of depth, so the first match is the nearest.',
        },
        {
          text: "A tree diagram is drawn on a narrow screen, and only the rightmost node on each level reaches the right edge. Check that each of those edge nodes has a label short enough to fit.",
          answer: "BFS: one level per round",
          subconcept: "dsa.binary-trees.level-order-bfs",
          why: '"Rightmost node on each level" is the last node removed in each round.',
        },
        {
          text: "A phone menu tree runs very deep down one branch. Report its minimum depth: the fewest key presses before a caller reaches a person.",
          answer: "BFS: stop at the first match",
          subconcept: "dsa.binary-trees.level-order-bfs",
          why: '"Minimum depth": the first leaf BFS removes is the shallowest, and the deep side is never walked.',
        },
        {
          text: "Two people in a family tree are cousins when they sit at the same depth under different parents. Given two names, say whether they are cousins.",
          answer: "BFS: one level per round",
          subconcept: "dsa.binary-trees.level-order-bfs",
          why: '"Same depth" is a question about one level, answered by a round of the level loop.',
        },
        {
          text: "Report the height of a navigation menu stored as a tree.",
          answer: "DFS: return values",
          accept: ["BFS: one level per round"],
          subconcept: "dsa.binary-trees.dfs-return-values",
          why: '"Height" needs the deepest point of every branch; each call returns its own height, DSA-P2.2.',
        },
        {
          text: "For a tree of web pages, print every root-to-leaf path as the chain of page names from the home page.",
          answer: "DFS: passing values down",
          subconcept: "dsa.binary-trees.dfs-passing-values-down",
          why: '"Root-to-leaf path" carries the path so far down to each child, DSA-P2.3.',
        },
        {
          text: "Someone edited a binary search tree of shelf marks by hand. Check that every mark still sits on the correct side of each of its ancestors.",
          answer: "DFS: range check on a binary search tree",
          accept: ["DFS: passing values down"],
          subconcept: "dsa.binary-trees.binary-search-trees",
          why: '"Binary search tree" checked against every ancestor carries an allowed range down each path, DSA-P2.5.',
        },
        {
          text: "Save a tree to a file in preorder, each node written before its subtrees.",
          answer: "DFS: preorder traversal",
          subconcept: "dsa.binary-trees.tree-traversals",
          why: '"Preorder" is a depth-first order with the visit before both calls, DSA-P2.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "tree", type: "tree" },
      { id: "queue", type: "sequence" },
    ],
    programs: [
      {
        id: "bfs",
        code: py`
          def bfs(root):
              order = []
              queue = deque([root])
              while queue:
                  node = queue.popleft()
                  order.append(node)
                  if node.left:
                      queue.append(node.left)
                  if node.right:
                      queue.append(node.right)
              return [n.val for n in order]
        `,
        bind: [
          {
            type: "tree",
            shape: "binary",
            expr: "root",
            pointers: [{ name: "node", expr: "node" }],
            marks: '{n: "done" for n in order}',
          },
          {
            type: "sequence",
            arrays: [{ expr: "[n.val for n in queue]" }, { expr: "[n.val for n in order]" }],
          },
        ],
      },
      {
        id: "level-sums",
        code: py`
          def level_sums(root):
              sums = []
              queue = deque([root])
              while queue:
                  size = len(queue)
                  total = 0
                  for _ in range(size):
                      node = queue.popleft()
                      total += node.val
                      if node.left:
                          queue.append(node.left)
                      if node.right:
                          queue.append(node.right)
                  sums.append(total)
              return sums
        `,
        bind: [
          {
            type: "tree",
            shape: "binary",
            expr: "root",
            pointers: [{ name: "node", expr: "node" }],
          },
          {
            type: "sequence",
            arrays: [{ expr: "[n.val for n in queue]" }, { expr: "sums" }],
            vars: [
              { name: "size", expr: "size" },
              { name: "total", expr: "total" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "BFS on seven letters",
        program: "bfs",
        setup: presetSetup(
          'Node("m", Node("g", Node("c"), Node("j", Node("h"))), Node("u", None, Node("x")))',
        ),
        call: "bfs(root)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Start with an empty list of visited nodes.",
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
                    value: "g",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Put the root, m, in the queue.",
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
                    value: "g",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["m"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take m from the front of the queue.",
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
                    value: "g",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Mark m as visited.",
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
                    value: "g",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Add g, the left child of m, to the back.",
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
                    value: "g",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["g"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Add u, the right child of m, to the back.",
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
                    value: "g",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["g", "u"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take g from the front of the queue.",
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
                    value: "g",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["u"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Mark g as visited.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["u"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Add c, the left child of g, to the back.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["u", "c"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Add j, the right child of g, to the back.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["u", "c", "j"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take u from the front of the queue.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["c", "j"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Mark u as visited.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["c", "j"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g", "u"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Add x, the right child of u, to the back.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["c", "j", "x"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g", "u"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take c from the front of the queue.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "c",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["j", "x"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g", "u"],
                    pointers: [],
                  },
                ],
              },
            ],
            ask: {
              kind: "value",
              prompt: "Which node is taken from the queue now?",
              answer: "c",
              check: {
                expr: "node.val",
                expected: '"c"',
              },
            },
          },
          {
            line: 6,
            caption: "Mark c as visited.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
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
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["j", "x"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g", "u", "c"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take j from the front of the queue.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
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
                    value: "j",
                    children: ["t6", null],
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["x"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g", "u", "c"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Mark j as visited.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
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
                    value: "j",
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["x"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g", "u", "c", "j"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Add h, the left child of j, to the back.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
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
                    value: "j",
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["x", "h"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g", "u", "c", "j"],
                    pointers: [],
                  },
                ],
              },
            ],
            ask: {
              kind: "value",
              prompt: "What does the queue hold once this line has run?",
              answer: "[x, h]",
              check: {
                expr: "[n.val for n in queue]",
                expected: '["x", "h"]',
              },
            },
          },
          {
            line: 5,
            caption: "Take x from the front of the queue.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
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
                    value: "j",
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
                    children: [null, null],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t7",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["h"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g", "u", "c", "j"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Mark x as visited.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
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
                    value: "j",
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
                    children: [null, null],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t7",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["h"],
                    pointers: [],
                  },
                  {
                    name: "visited",
                    cells: ["m", "g", "u", "c", "j", "x"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take h from the front of the queue.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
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
                    value: "j",
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                  },
                  {
                    id: "t7",
                    value: "x",
                    children: [null, null],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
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
                  {
                    name: "visited",
                    cells: ["m", "g", "u", "c", "j", "x"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Mark h as visited.",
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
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
                    value: "j",
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t7",
                    value: "x",
                    children: [null, null],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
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
                  {
                    name: "visited",
                    cells: ["m", "g", "u", "c", "j", "x", "h"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption:
              "The queue is empty. The visit order is m, g, u, c, j, x, h: one level after another.",
            returns: ["m", "g", "u", "c", "j", "x", "h"],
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
                    value: "g",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "u",
                    children: [null, "t7"],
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
                    value: "j",
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "h",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t7",
                    value: "x",
                    children: [null, null],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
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
                  {
                    name: "visited",
                    cells: ["m", "g", "u", "c", "j", "x", "h"],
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
        label: "Level sums on six numbers",
        program: "level-sums",
        setup: presetSetup("Node(6, Node(2, Node(8), Node(1)), Node(5, Node(3)))"),
        call: "level_sums(root)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Start with no sums.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: null,
                  },
                  {
                    name: "total",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Put the root, 6, in the queue.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [6],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: null,
                  },
                  {
                    name: "total",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "A new level: the queue holds 1 node, so `size` = 1.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [6],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 1,
                  },
                  {
                    name: "total",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Start this level's total at 0.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [6],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 1,
                  },
                  {
                    name: "total",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Take 6 from the front: node 1 of 1 in this level.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 1,
                  },
                  {
                    name: "total",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Add 6 to the total: 6.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 1,
                  },
                  {
                    name: "total",
                    value: 6,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Add 2, 6's left child, to the back. It waits for the next level.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [2],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 1,
                  },
                  {
                    name: "total",
                    value: 6,
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Add 5, 6's right child, to the back. It waits for the next level.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [2, 5],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 1,
                  },
                  {
                    name: "total",
                    value: 6,
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "All 1 nodes of the level are done: append 6.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [2, 5],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 1,
                  },
                  {
                    name: "total",
                    value: 6,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "A new level: the queue holds 2 nodes, so `size` = 2.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [2, 5],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 2,
                  },
                  {
                    name: "total",
                    value: 6,
                  },
                ],
              },
            ],
            ask: {
              kind: "value",
              prompt: "What is `size` for this level?",
              answer: "2",
              check: {
                expr: "size",
                expected: "2",
              },
            },
          },
          {
            line: 6,
            caption: "Start this level's total at 0.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [2, 5],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 2,
                  },
                  {
                    name: "total",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Take 2 from the front: node 1 of 2 in this level.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [5],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 2,
                  },
                  {
                    name: "total",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Add 2 to the total: 2.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [5],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 2,
                  },
                  {
                    name: "total",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Add 8, 2's left child, to the back. It waits for the next level.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [5, 8],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 2,
                  },
                  {
                    name: "total",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Add 1, 2's right child, to the back. It waits for the next level.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [5, 8, 1],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 2,
                  },
                  {
                    name: "total",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Take 5 from the front: node 2 of 2 in this level.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [8, 1],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 2,
                  },
                  {
                    name: "total",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Add 5 to the total: 7.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [8, 1],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 2,
                  },
                  {
                    name: "total",
                    value: 7,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Add 3, 5's left child, to the back. It waits for the next level.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [8, 1, 3],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 2,
                  },
                  {
                    name: "total",
                    value: 7,
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "All 2 nodes of the level are done: append 7.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [8, 1, 3],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6, 7],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 2,
                  },
                  {
                    name: "total",
                    value: 7,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "A new level: the queue holds 3 nodes, so `size` = 3.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [8, 1, 3],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6, 7],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 3,
                  },
                  {
                    name: "total",
                    value: 7,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Start this level's total at 0.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [8, 1, 3],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6, 7],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 3,
                  },
                  {
                    name: "total",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Take 8 from the front: node 1 of 3 in this level.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [1, 3],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6, 7],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 3,
                  },
                  {
                    name: "total",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Add 8 to the total: 8.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [1, 3],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6, 7],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 3,
                  },
                  {
                    name: "total",
                    value: 8,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Take 1 from the front: node 2 of 3 in this level.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [3],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6, 7],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 3,
                  },
                  {
                    name: "total",
                    value: 8,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Add 1 to the total: 9.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 3,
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
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [3],
                    pointers: [],
                  },
                  {
                    name: "sums",
                    cells: [6, 7],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 3,
                  },
                  {
                    name: "total",
                    value: 9,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Take 3 from the front: node 3 of 3 in this level.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 3,
                    children: [null, null],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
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
                  {
                    name: "sums",
                    cells: [6, 7],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 3,
                  },
                  {
                    name: "total",
                    value: 9,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Add 3 to the total: 12.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 3,
                    children: [null, null],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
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
                  {
                    name: "sums",
                    cells: [6, 7],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 3,
                  },
                  {
                    name: "total",
                    value: 12,
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "All 3 nodes of the level are done: append 12.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 3,
                    children: [null, null],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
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
                  {
                    name: "sums",
                    cells: [6, 7, 12],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 3,
                  },
                  {
                    name: "total",
                    value: 12,
                  },
                ],
              },
            ],
            ask: {
              kind: "value",
              prompt: "What total is appended for the last level?",
              answer: "12",
              check: {
                expr: "total",
                expected: "12",
              },
            },
          },
          {
            line: 15,
            caption: "The queue is empty. The level sums are 6, 7 and 12.",
            returns: [6, 7, 12],
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 6,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 2,
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 5,
                    children: ["t6", null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 8,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: 1,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: 3,
                    children: [null, null],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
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
                  {
                    name: "sums",
                    cells: [6, 7, 12],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "size",
                    value: 3,
                  },
                  {
                    name: "total",
                    value: 12,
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
      number: 102,
      title: "Binary Tree Level Order Traversal",
      url: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "The queue with one inner loop per level.",
    },
    {
      order: 2,
      number: 199,
      title: "Binary Tree Right Side View",
      url: "https://leetcode.com/problems/binary-tree-right-side-view/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Reading one position of each level.",
    },
  ],

  exercises: [
    {
      id: "levels",
      kind: "code",
      title: "levels(root) on an org chart",
      subskills: ["level-size", "queue-order"],
      statement: [
        "An org chart is a tree in which each person can have any number of direct reports, kept left to right in the list `kids`.",
        "Write `levels(root)`, which returns one list of names per level, the top level first and each level left to right. An empty chart gives `[]`.",
      ],
      starter: withPerson(py`
        def levels(root):
            pass
      `),
      tests: [
        { call: "levels(None)", expected: "[]" },
        { call: 'levels(Person("ana"))', expected: '[["ana"]]' },
        {
          call: 'levels(Person("ana", [Person("bo", [Person("di"), Person("eve")]), Person("cy"), Person("fin", [Person("gil")])]))',
          expected: '[["ana"], ["bo", "cy", "fin"], ["di", "eve", "gil"]]',
        },
        {
          call: 'levels(Person("ana", [Person("bo", [Person("cy", [Person("di")])])]))',
          expected: '[["ana"], ["bo"], ["cy"], ["di"]]',
        },
      ],
      reference: withPerson(py`
        def levels(root):
            out = []
            if root is None:
                return out
            queue = deque([root])
            while queue:
                row = []
                for _ in range(len(queue)):
                    person = queue.popleft()
                    row.append(person.name)
                    queue.extend(person.kids)
                out.append(row)
            return out
      `),
      alsoAccepted: [
        withPerson(py`
          def levels(root):
              out = []

              def walk(person, depth):
                  if depth == len(out):
                      out.append([])
                  out[depth].append(person.name)
                  for kid in person.kids:
                      walk(kid, depth + 1)

              if root is not None:
                  walk(root, 0)
              return out
        `),
      ],
      wrong: [
        {
          why: "Never splits the walk into rounds, so every name lands in one list.",
          code: withPerson(py`
            def levels(root):
                if root is None:
                    return []
                row = []
                queue = deque([root])
                while queue:
                    person = queue.popleft()
                    row.append(person.name)
                    queue.extend(person.kids)
                return [row]
          `),
        },
        {
          why: "Walks depth first and appends each name as it is met, so a deeper name can come before a shallower one in the same list.",
          code: withPerson(py`
            def levels(root):
                if root is None:
                    return []
                out = []
                stack = [root]
                while stack:
                    row = []
                    for _ in range(len(stack)):
                        person = stack.pop()
                        row.append(person.name)
                        stack.extend(person.kids)
                    out.append(row)
                return out
          `),
        },
      ],
    },
    {
      id: "min-depth",
      kind: "code",
      title: "min_depth(root) with a queue",
      subskills: ["first-leaf"],
      statement: [
        "A troubleshooting guide is a binary tree of questions, and a leaf is an answer. The minimum depth is the number of nodes on the shortest path from the root down to a leaf; an empty tree has 0.",
        "Write `min_depth(root)` with a queue, and stop at the first leaf you take off it. One hidden test puts nodes below the shallowest leaf that raise an error if their children are read.",
      ],
      starter: withNode(py`
        from collections import deque


        def min_depth(root):
            pass
      `),
      tests: [
        { call: "min_depth(None)", expected: "0" },
        { call: "min_depth(Node(1))", expected: "1" },
        { call: "min_depth(Node(1, None, Node(2, Node(3))))", expected: "3" },
        { call: "min_depth(Node(1, Node(2, Node(4)), Node(3, Node(5), Node(6))))", expected: "3" },
        {
          setup: py`
            class Trap(Node):
                @property
                def left(self):
                    raise RuntimeError("read below the shallowest leaf")

                @left.setter
                def left(self, v):
                    pass

                @property
                def right(self):
                    raise RuntimeError("read below the shallowest leaf")

                @right.setter
                def right(self, v):
                    pass

            root = Node(1, Node(2, Trap(3), Trap(4)), Node(5))
          `,
          call: "min_depth(root)",
          expected: "2",
        },
      ],
      reference: withNode(py`
        from collections import deque


        def min_depth(root):
            if root is None:
                return 0
            queue = deque([(root, 1)])
            while queue:
                node, depth = queue.popleft()
                if node.left is None and node.right is None:
                    return depth
                if node.left:
                    queue.append((node.left, depth + 1))
                if node.right:
                    queue.append((node.right, depth + 1))
      `),
      alsoAccepted: [
        withNode(py`
          from collections import deque


          def min_depth(root):
              if root is None:
                  return 0
              queue = deque([root])
              depth = 0
              while queue:
                  depth += 1
                  for _ in range(len(queue)):
                      node = queue.popleft()
                      if not node.left and not node.right:
                          return depth
                      if node.left:
                          queue.append(node.left)
                      if node.right:
                          queue.append(node.right)
        `),
      ],
      wrong: [
        {
          why: "Recurses and lets an empty side count as depth 0, so a root with one child looks like a leaf; it also reads below the shallowest leaf.",
          code: withNode(py`
            def min_depth(root):
                if root is None:
                    return 0
                return 1 + min(min_depth(root.left), min_depth(root.right))
          `),
        },
        {
          why: "Stops at the first node with a missing child, which need not be a leaf.",
          code: withNode(py`
            from collections import deque


            def min_depth(root):
                if root is None:
                    return 0
                queue = deque([(root, 1)])
                while queue:
                    node, depth = queue.popleft()
                    if node.left is None or node.right is None:
                        return depth
                    queue.append((node.left, depth + 1))
                    queue.append((node.right, depth + 1))
          `),
        },
        {
          why: "Walks the whole tree and keeps the smallest leaf depth, so it reads the nodes below the shallowest leaf.",
          code: withNode(py`
            from collections import deque


            def min_depth(root):
                if root is None:
                    return 0
                best = None
                queue = deque([(root, 1)])
                while queue:
                    node, depth = queue.popleft()
                    if node.left is None and node.right is None:
                        if best is None or depth < best:
                            best = depth
                    if node.left:
                        queue.append((node.left, depth + 1))
                    if node.right:
                        queue.append((node.right, depth + 1))
                return best
          `),
        },
      ],
    },
  ],

  defence: [
    '"Why a queue and not a stack? What order would a stack give on this tree?"',
    '"Where do you read the queue\'s length, and what breaks if you read it inside the inner loop?"',
    '"How much memory does your queue need at its peak, and on what tree shape does a recursive DFS need more?"',
    '"Could you have stopped early? What guarantees that the first match is the right one?"',
  ],
} satisfies SubconceptInput;
