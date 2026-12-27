// DSA-P2.3 DFS Passing Values Down: written from its outline in CURRICULUM.md.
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
  id: "dsa.binary-trees.dfs-passing-values-down",
  code: "DSA-P2.3",
  track: "dsa",
  tier: "platinum",
  subtier: 2,
  pattern: "Binary Trees",
  name: "DFS Passing Values Down",
  summary:
    "Answer questions that depend on a node's ancestors by passing the state of the path so far down as an argument, acting at leaves when the question is about complete paths, and undoing changes to a shared path list on the way back.",
  buildsOn: [
    "dsa.binary-trees.tree-traversals",
    "dsa.binary-trees.dfs-return-values",
    "dsa.sequences.mutability-and-aliasing",
  ],
  followedBy: ["dsa.binary-trees.binary-search-trees", "dsa.backtracking.subsets-and-combinations"],

  triggers: [
    "root-to-leaf path",
    "sum along the path",
    "larger than every ancestor",
    "depth of the node",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Some questions about a node depend on what sits above it: how deep it is, or what the path from the root has collected. A call cannot learn that from its children. Its parent knows, so the parent passes it down as an extra argument, already updated for the child. Here each call receives its parent's value and counts the nodes that repeat it:",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          def echoes(node, parent_val):
              if node is None:
                  return 0
              here = 1 if node.val == parent_val else 0
              return here + echoes(node.left, node.val) + echoes(node.right, node.val)
        `,
      },
      {
        kind: "text",
        text: "When the question is about complete paths from the root, act only at a leaf, a node with no children. An empty child is not the end of a path: a node with one child has an empty side, and its path carries on through the other side.",
      },
      {
        kind: "text",
        text: "If the function you must write takes only the root, give the extra parameter to an inner helper, and have the outer function call it once with the starting value.",
      },
      {
        kind: "text",
        text: "A number passed down needs no cleanup, because every call has its own. A list passed down is one object shared by every call: append the node before the recursive calls, remove it after them, and store a copy whenever you keep it.",
      },
      {
        kind: "text",
        text: "Values passed down and values returned up can meet in one function, as they do above. Work out for yourself how to tell, from the question alone, which way each value must travel.",
      },
    ],
    links: [
      {
        title: "Passing Values Down and Helper Functions",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/global-variables",
      },
      {
        title: "Path Sum",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/path-sum",
      },
      {
        title: "Path Sum II",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/path-sum-2",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "path-parameter",
        title: "State as a parameter",
        statement: "Pass the state of the path so far as an extra parameter.",
        opening:
          '"A museum map is a binary tree of rooms. Every room must be labelled with the number of doors a visitor walks through from the entrance. What do you pass down, what does the entrance get, and what does each child get?"',
        level4:
          "\"I pass the door count as a parameter. The entrance gets 0 and each child gets its parent's count plus one, so a call labels its room from the number it received without looking anywhere else. The count is a number, so a child rebinding its own copy cannot change the parent's. Every room is visited once: O(n) time and O(h) stack, and a long corridor of rooms is the deep case. Returning values up cannot do this, because a room's distance from the entrance depends only on what is above it. A queue that goes level by level would also work, and would label one level at a time.\"",
        belowLevel4:
          "The player searches from the root again for every node to find its depth, or tries to return the depth up from the children.",
      },
      {
        id: "leaf-only",
        title: "Act at leaves",
        statement:
          "Identify a leaf correctly and act only there when the question is about complete paths.",
        opening:
          '"Count the root-to-leaf paths whose values are all odd. Where do you do the counting, and what goes wrong if you count when the node is None?"',
        level4:
          '"I pass down a flag that says whether every value so far was odd, and I count only at a node with no children. If I counted at None, a leaf would be counted twice, once per empty child, and a node with one child would be counted through its empty side even though its path goes on. An empty tree has no paths, so it gives 0. It is one pass, O(n) time and O(h) stack. I can also stop going down once an even value appears, because no path through it can count; that saves work but not the bound."',
        belowLevel4:
          "The player counts at `None` and then halves the total, which still counts the empty side of a node with one child.",
        followUps: [
          {
            when: "The player says checking at None is fine because every path ends in None.",
            ask: '"Take a root with only a left child, which is a leaf. How many times does your check run, and how many paths are there?"',
          },
        ],
      },
      {
        id: "helper",
        title: "Helper function",
        statement:
          "Use a helper function when the public signature cannot carry the extra parameter.",
        opening:
          '"Write `deepest_label(root)`, which returns the label of the deepest node, the leftmost one if several tie. The signature is fixed. How do you carry the depth?"',
        level4:
          '"An inner helper takes the node and its depth, and the outer function calls it once with the root and 0. The best so far, a depth and a label, lives in the outer function, in a list or through `nonlocal`, and a node replaces it only when it is strictly deeper, so the leftmost node wins a tie because the left subtree is walked first. An empty tree gives None. It is O(n) time and O(h) stack. A default argument could carry the depth, because it is a number, but I keep the public signature as given, and a default list would be shared by every call of the function. A level-order queue would find the first node of the last level just as well."',
        belowLevel4:
          "The player adds a depth parameter to the public function and expects the caller to pass 0, or keeps the best in a module-level variable that survives into the next call.",
      },
      {
        id: "undo",
        title: "Undo on the way back",
        statement: "Undo a change to a shared path list after the recursive calls return.",
        opening:
          '"You collect every root-to-leaf path whose values strictly increase, using one shared list. Where exactly do the append, the copy and the removal go, and what does it cost?"',
        level4:
          '"I append the node\'s value on entry and remove it after both recursive calls, so when a call returns the list is exactly as its caller left it. At a leaf whose path still increases I store a copy, `path[:]`, because the list itself is emptied later. I can stop going down once a value fails to increase. The walk is O(n), and each copy costs the length of the path, so the total is O(n h) at worst. Building `path + [val]` for each call avoids the removal, but it copies at every node instead of only at the leaves that count."',
        belowLevel4:
          "The player stores the list itself, or removes the value only on the branch that reached a leaf.",
      },
      {
        id: "down-or-up",
        title: "Down, up or both",
        statement:
          "Decide whether a problem needs values passed down, values returned up, or both.",
        opening:
          '"Three questions about one tree: the largest value in each subtree, each node\'s count of left turns from the root, and the length of the longest root-to-leaf path that runs through each node. Down, up or both, for each?"',
        level4:
          '"The largest value in a subtree is up: each call returns the larger of its own value and what its children return. The left turns are down: a child gets its parent\'s count, plus one if it is a left child. The third is both: the depth comes down as a parameter, the longest way down to a leaf comes back up as a return value, and the node adds them once its children have returned. Each is one pass, O(n) time and O(h) stack. My test: if the answer at a node depends only on its ancestors, pass it down; only on its descendants, return it up; on both, do both in the same call."',
        belowLevel4:
          "The player makes two separate passes for the third question and stores depths in a dictionary, or cannot say which way a value travels.",
      },
    ],
  },

  drills: [
    {
      id: "codes-on-a-path",
      type: "trace",
      title: "codes on seven nodes",
      subskills: ["path-parameter"],
      prompt: [
        "A safe's combinations are stored as a tree of digits. `codes` builds the number spelled by each root-to-leaf path and collects it at the leaf.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        def codes(node, so_far, out):
            if node is None:
                return
            here = so_far * 10 + node.val
            if node.left is None and node.right is None:
                out.append(here)
                return
            codes(node.left, here, out)
            codes(node.right, here, out)

        root = Node(3, Node(1, None, Node(5, Node(7))), Node(8, Node(2), Node(6)))
        out = []
        codes(root, 0, out)
        print(out)
      `),
      checkpoints: [
        {
          question:
            "Follow the path from the root down to 7. What is `so_far` in each of its four frames, outermost first?",
          answer: "0, 3, 31 and 315.",
          check: {
            kind: "value",
            expr: "so_far",
            expected: "[0, 3, 31, 315]",
            at: { line: 10, when: "node.val in (3, 1, 5, 7)", hit: "all" },
          },
        },
        {
          question: "Once the call on 1 has returned, what is `here` in the root's frame?",
          answer: "3. The calls below 1 made their own `here`; none of them touched the root's.",
          check: {
            kind: "value",
            expr: "here",
            expected: "3",
            at: { line: 15, when: "node.val == 3" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[3157, 382, 386]`",
          check: { kind: "stdout", expected: "[3157, 382, 386]\n" },
        },
        {
          question: "How many calls to `codes` are made, counting calls on `None`?",
          answer:
            "9: the first call, plus two from each of the four nodes with children, 3, 1, 5 and 8. A leaf returns before calling anything.",
          check: { kind: "runs", line: 8, expected: 9 },
        },
        {
          question: "How many `codes` frames are active when 7 is reached?",
          answer: "4: the root, 1, 5 and 7, the path from the root.",
          check: {
            kind: "value",
            expr: 'call_stack().count("codes")',
            expected: "4",
            at: { line: 10, when: "node.val == 7" },
          },
        },
        {
          question: "Why does the call on 8 receive 3, and not 315 or 3157?",
          answer:
            "`here` is a local name in each frame. The root computed `here = 3` and passes that same value to both children; what its left subtree computed lived in other frames, which are gone.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "shared-list-stored",
      type: "predict",
      title: "Storing the shared path",
      subskills: ["undo"],
      prompt: [
        "`trails` collects every root-to-leaf path of a park map, with one list `path` shared by every call.",
        "Give the output without running the code.",
      ],
      program: withNode(py`
        def trails(node, path, out):
            if node is None:
                return
            path.append(node.val)
            if node.left is None and node.right is None:
                out.append(path)
            else:
                trails(node.left, path, out)
                trails(node.right, path, out)
            path.pop()

        found = []
        trails(Node("gate", Node("pond", Node("bench")), Node("hill")), [], found)
        print(found)
        print(len(found), found[0] is found[1])
      `),
      expected: { kind: "prints", stdout: "[[], []]\n2 True\n" },
      explanation: [
        "`out.append(path)` stores the list object itself, not its contents, so both entries of `found` are the one shared list.",
        "Each call removes its own value on the way out, so by the end that list is empty, and both entries show `[]`.",
      ],
      followUps: [
        {
          question: "Change line 12 so that each stored path keeps its contents.",
          line: 12,
          replacement: "out.append(path[:])",
          expected: {
            kind: "prints",
            stdout: "[['gate', 'pond', 'bench'], ['gate', 'hill']]\n2 False\n",
          },
        },
      ],
    },
    {
      id: "no-pop",
      type: "predict",
      title: "A path that is never undone",
      subskills: ["undo"],
      prompt: [
        "`walks` stores a copy of the path at each leaf, but nothing ever removes a value from `path`.",
        "Give the output without running the code.",
      ],
      program: withNode(py`
        def walks(node, path, out):
            if node is None:
                return
            path.append(node.val)
            if node.left is None and node.right is None:
                out.append(path[:])
            walks(node.left, path, out)
            walks(node.right, path, out)

        got = []
        walks(Node(1, Node(2, Node(4), Node(5)), Node(3)), [], got)
        print(got)
      `),
      expected: { kind: "prints", stdout: "[[1, 2, 4], [1, 2, 4, 5], [1, 2, 4, 5, 3]]\n" },
      explanation: [
        "The first leaf, 4, is stored correctly.",
        "Then 4 stays in the list, so 5 is appended after it, and 3 after both. Each stored path holds every node visited so far in preorder, not the path from the root.",
      ],
      followUps: [
        {
          question: "Replace line 14 with the same call followed by the missing undo.",
          line: 14,
          replacement: "walks(node.right, path, out)\npath.pop()",
          expected: { kind: "prints", stdout: "[[1, 2, 4], [1, 2, 5], [1, 3]]\n" },
        },
      ],
    },
    {
      id: "even-ends",
      type: "trace",
      title: "even_ends with append and pop",
      subskills: ["undo", "leaf-only"],
      prompt: [
        "`even_ends` collects the root-to-leaf paths that end at an even leaf, with one shared list.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        def even_ends(node, path, out):
            if node is None:
                return
            path.append(node.val)
            if node.left is None and node.right is None and node.val % 2 == 0:
                out.append(path[:])
            even_ends(node.left, path, out)
            even_ends(node.right, path, out)
            path.pop()

        root = Node(7, Node(3, Node(8), Node(5)), Node(6, None, Node(2)))
        out = []
        even_ends(root, [], out)
        print(out)
      `),
      checkpoints: [
        {
          question: "What is `path` just after 5 is appended?",
          answer: "`[7, 3, 5]`: 8 was appended and removed before 5 arrived.",
          check: {
            kind: "value",
            expr: "path",
            expected: "[7, 3, 5]",
            at: { line: 10, moment: "after", when: "node.val == 5" },
          },
        },
        {
          question: "What is `path` once the call on 3 has removed its own value?",
          answer: "`[7]`",
          check: {
            kind: "value",
            expr: "path",
            expected: "[7]",
            at: { line: 15, moment: "after", when: "node.val == 3" },
          },
        },
        {
          question: "What is `path` once the root's call has finished line 15?",
          answer: "`[]`: every append was matched by a removal.",
          check: {
            kind: "value",
            expr: "path",
            expected: "[]",
            at: { line: 15, moment: "after", when: "node.val == 7" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[[7, 3, 8], [7, 6, 2]]`",
          check: { kind: "stdout", expected: "[[7, 3, 8], [7, 6, 2]]\n" },
        },
        {
          question: "How many times does line 15 run?",
          answer: "6: once for each node, after both of its calls have returned.",
          check: { kind: "runs", line: 15, expected: 6 },
        },
        {
          question:
            "Each copy on line 12 costs the length of the path. Bound the total work for n nodes and height h.",
          answer:
            "The walk is O(n). A copy costs at most h + 1 and happens at most once per leaf, so the copies add O(n h) at worst, which dominates on a tall tree with many leaves.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "none-is-not-a-leaf",
      type: "predict",
      title: "Counting paths at None",
      subskills: ["leaf-only"],
      prompt: [
        "`count_paths` is meant to count the root-to-leaf paths whose total is at most `limit`. It checks the total when it reaches `None`.",
        "Give the output without running the code.",
      ],
      program: withNode(py`
        def count_paths(node, total, limit):
            if node is None:
                return 1 if total <= limit else 0
            total += node.val
            return count_paths(node.left, total, limit) + count_paths(node.right, total, limit)

        print(count_paths(Node(4, Node(2, Node(1)), Node(9)), 0, 8))
        print(count_paths(Node(5), 0, 8))
      `),
      expected: { kind: "prints", stdout: "3\n2\n" },
      explanation: [
        "The first tree has one path within the limit, 4, 2, 1. But leaf 1 has two empty children, each with a total of 7, so it counts twice, and node 2's empty right side, with a total of 6, counts as a third path.",
        "A lone node is one path, yet both of its empty children count, so the second line prints 2.",
        "A leaf check alone does not cure it while the `None` case still returns 1, because node 2's empty right side is still counted. The `None` case must return 0.",
      ],
      followUps: [
        {
          question:
            "Look at the changed program, where line 11 checks for a leaf first before recursing. What is printed now?",
          line: 11,
          replacement:
            "if node.left is None and node.right is None:\n    return 1 if total <= limit else 0\nreturn count_paths(node.left, total, limit) + count_paths(node.right, total, limit)",
          expected: { kind: "prints", stdout: "2\n1\n" },
        },
      ],
    },
    {
      id: "reachable",
      type: "implement",
      title: "The leaf check and calls of reachable",
      subskills: ["leaf-only", "path-parameter"],
      prompt: [
        "A delivery drone flies from the depot, the root, down a binary tree of routes. Each node holds the fuel used to reach it; a negative value is a refuelling stop. A route ends at a node with no children, and it is fine when the drone lands there with 0 or more fuel left. It may run on its reserve tank in the middle of a route.",
        "`reachable(node, fuel)` returns the number of fine routes from `node` down, given the fuel on arrival above it. Replace `pass` with the leaf check and the two recursive calls.",
      ],
      starter: withNode(py`
        def reachable(node, fuel):
            if node is None:
                return 0
            fuel = fuel - node.val
            pass
      `),
      tests: [
        { call: "reachable(None, 5)", expected: "0" },
        { call: "reachable(Node(3), 5)", expected: "1" },
        { call: "reachable(Node(3), 2)", expected: "0" },
        { call: "reachable(Node(2, Node(4)), 5)", expected: "0" },
        { call: "reachable(Node(4, Node(3, Node(-5)), Node(1)), 6)", expected: "2" },
        {
          call: "reachable(Node(1, Node(2, Node(3), Node(9)), Node(4, None, Node(1))), 7)",
          expected: "2",
        },
      ],
      reference: withNode(py`
        def reachable(node, fuel):
            if node is None:
                return 0
            fuel = fuel - node.val
            if node.left is None and node.right is None:
                return 1 if fuel >= 0 else 0
            return reachable(node.left, fuel) + reachable(node.right, fuel)
      `),
      alsoAccepted: [
        withNode(py`
          def reachable(node, fuel):
              if node is None:
                  return 0
              fuel = fuel - node.val
              if not node.left and not node.right:
                  if fuel >= 0:
                      return 1
                  return 0
              left = reachable(node.left, fuel)
              right = reachable(node.right, fuel)
              return left + right
        `),
      ],
      wrong: [
        {
          why: "Treats a node with one child as the end of a route, so it counts a route that stops at node 2, which still has a child, with 3 fuel left.",
          code: withNode(py`
            def reachable(node, fuel):
                if node is None:
                    return 0
                fuel = fuel - node.val
                if node.left is None or node.right is None:
                    return 1 if fuel >= 0 else 0
                return reachable(node.left, fuel) + reachable(node.right, fuel)
          `),
        },
        {
          why: "Gives up as soon as the fuel drops below 0, so it misses the route that refuels at -5 further down.",
          code: withNode(py`
            def reachable(node, fuel):
                if node is None:
                    return 0
                fuel = fuel - node.val
                if fuel < 0:
                    return 0
                if node.left is None and node.right is None:
                    return 1
                return reachable(node.left, fuel) + reachable(node.right, fuel)
          `),
        },
        {
          why: "Joins the two calls with `or`, which returns the left count whenever it is not 0, so routes on the right are lost.",
          code: withNode(py`
            def reachable(node, fuel):
                if node is None:
                    return 0
                fuel = fuel - node.val
                if node.left is None and node.right is None:
                    return 1 if fuel >= 0 else 0
                return reachable(node.left, fuel) or reachable(node.right, fuel)
          `),
        },
      ],
    },
    {
      id: "depth-of",
      type: "implement",
      title: "depth_of(root, name) with a helper",
      subskills: ["helper", "path-parameter"],
      prompt: [
        "An org chart is a binary tree of names, and each name appears once. The depth of a person is the number of managers above them, so the root has depth 0.",
        "Write `depth_of(root, name)`, which returns the depth of `name`, or -1 when nobody has that name. The signature is fixed, so carry the depth in an inner helper.",
      ],
      starter: withNode(py`
        def depth_of(root, name):
            pass
      `),
      tests: [
        { call: 'depth_of(None, "kai")', expected: "-1" },
        { call: 'depth_of(Node("ada"), "ada")', expected: "0" },
        {
          setup:
            'root = Node("ada", Node("bo", Node("cy"), Node("di")), Node("ed", None, Node("fay", Node("gus"))))',
          call: '[depth_of(root, n) for n in ["ed", "di", "gus", "zed"]]',
          expected: "[1, 2, 3, -1]",
        },
        {
          setup: 'root = Node("ada", Node("bo", Node("cy")), Node("cy2"))',
          call: 'depth_of(root, "cy")',
          expected: "2",
        },
      ],
      reference: withNode(py`
        def depth_of(root, name):
            def walk(node, depth):
                if node is None:
                    return -1
                if node.val == name:
                    return depth
                found = walk(node.left, depth + 1)
                if found != -1:
                    return found
                return walk(node.right, depth + 1)

            return walk(root, 0)
      `),
      alsoAccepted: [
        withNode(py`
          def depth_of(root, name):
              def walk(node, depth):
                  if node is None:
                      return -1
                  if node.val == name:
                      return depth
                  return max(walk(node.left, depth + 1), walk(node.right, depth + 1))

              return walk(root, 0)
        `),
      ],
      wrong: [
        {
          why: "Starts the helper at 1, so every depth is one too large.",
          code: withNode(py`
            def depth_of(root, name):
                def walk(node, depth):
                    if node is None:
                        return -1
                    if node.val == name:
                        return depth
                    found = walk(node.left, depth + 1)
                    if found != -1:
                        return found
                    return walk(node.right, depth + 1)

                return walk(root, 1)
          `),
        },
        {
          why: "Passes the same depth to the children, so everyone it finds has depth 0.",
          code: withNode(py`
            def depth_of(root, name):
                def walk(node, depth):
                    if node is None:
                        return -1
                    if node.val == name:
                        return depth
                    found = walk(node.left, depth)
                    if found != -1:
                        return found
                    return walk(node.right, depth)

                return walk(root, 0)
          `),
        },
        {
          why: "Searches the left side but returns only what the right side finds, so a name on the left comes back as -1.",
          code: withNode(py`
            def depth_of(root, name):
                def walk(node, depth):
                    if node is None:
                        return -1
                    if node.val == name:
                        return depth
                    walk(node.left, depth + 1)
                    return walk(node.right, depth + 1)

                return walk(root, 0)
          `),
        },
      ],
    },
    {
      id: "pivots",
      type: "trace",
      title: "pivots: one value down, two up",
      subskills: ["down-or-up", "path-parameter"],
      prompt: [
        "A node is a pivot when the sum of the values above it, its ancestors, equals the sum of the values below it, its descendants. `pivots(node, above)` receives the sum above `node` and returns two numbers: the sum of its whole subtree and the number of pivots in it.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: withNode(py`
        def pivots(node, above):
            if node is None:
                return 0, 0
            left_sum, left_count = pivots(node.left, above + node.val)
            right_sum, right_count = pivots(node.right, above + node.val)
            below = left_sum + right_sum
            here = 1 if above == below else 0
            return node.val + below, here + left_count + right_count

        root = Node(5, Node(2, Node(6), Node(-1)), Node(1, Node(9), Node(-4)))
        print(pivots(root, 0))
      `),
      checkpoints: [
        {
          question: "What is `above` in the call on 9?",
          answer: "6: the root's 5 plus 1.",
          check: {
            kind: "value",
            expr: "above",
            expected: "6",
            at: { line: 10, when: "node.val == 9" },
          },
        },
        {
          question: "What does the call on 2 return?",
          answer:
            "`(7, 1)`: its subtree sums to 2 + 6 - 1, and 5 above equals 5 below, so 2 is a pivot.",
          check: {
            kind: "value",
            expr: "(node.val + below, here + left_count + right_count)",
            expected: "(7, 1)",
            at: { line: 14, when: "node.val == 2" },
          },
        },
        {
          question: "What is `below` at the root?",
          answer: "13: the sum of the other six values.",
          check: {
            kind: "value",
            expr: "below",
            expected: "13",
            at: { line: 13, when: "node.val == 5" },
          },
        },
        {
          question: "What is printed?",
          answer: "`(18, 2)`: the whole tree sums to 18, and the pivots are 2 and 1.",
          check: { kind: "stdout", expected: "(18, 2)\n" },
        },
        {
          question: "How many calls to `pivots` are made, counting calls on `None`?",
          answer: "15: seven nodes and eight empty children. Each value moves once each way.",
          check: { kind: "runs", line: 8, expected: 15 },
        },
        {
          question:
            "Which value travels down and which travels up? Could the sum above be returned up instead?",
          answer:
            "The sum of the ancestors travels down as `above`; the sum of the subtree travels up. The sum above depends only on ancestors, which a call's children know nothing about, so it can only come down.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "shared-default",
      type: "predict",
      title: "A list as a default argument",
      subskills: ["helper"],
      prompt: [
        "`leaf_names` avoids a helper by giving `out` a default value, so callers can pass only the root.",
        "Give the output without running the code.",
      ],
      program: withNode(py`
        def leaf_names(node, out=[]):
            if node is None:
                return out
            if node.left is None and node.right is None:
                out.append(node.val)
            leaf_names(node.left, out)
            leaf_names(node.right, out)
            return out

        print(leaf_names(Node("oak", Node("ash"), Node("elm"))))
        print(leaf_names(Node("fir")))
      `),
      expected: { kind: "prints", stdout: "['ash', 'elm']\n['ash', 'elm', 'fir']\n" },
      explanation: [
        "The default list is created once, when `def` runs, and every call that leaves out `out` gets that same list.",
        "So the second call starts with the first call's leaves still in it. An inner helper given a fresh list by the outer function avoids this.",
      ],
      followUps: [
        {
          question: "Change line 17 so that the second call prints only its own leaf.",
          line: 17,
          replacement: 'print(leaf_names(Node("fir"), []))',
          expected: { kind: "prints", stdout: "['ash', 'elm']\n['fir']\n" },
        },
      ],
    },
    {
      id: "down-up-both",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["down-or-up"],
      prompt: [
        "Each statement is shown without a label.",
        'Label it "down", "up" or "both", or name the other pattern it needs, and give the words that decided it.',
      ],
      statements: [
        {
          text: "A choose-your-own-adventure book is a binary tree of pages. Print each root-to-leaf path as the page numbers a reader turns through.",
          answer: "Down: DFS passing values down",
          subconcept: "dsa.binary-trees.dfs-passing-values-down",
          why: '"Root-to-leaf path": each call receives the pages so far from its parent and prints at a leaf.',
        },
        {
          text: "Every junction of a toll road network adds its own fee. For each exit, give the sum along the path from the entrance.",
          answer: "Down: DFS passing values down",
          subconcept: "dsa.binary-trees.dfs-passing-values-down",
          why: '"Sum along the path": the running fee is passed to each child, and each exit reads its own.',
        },
        {
          text: "Trail checkpoints form a tree that branches up a mountain from the trailhead. A checkpoint sets a record when its altitude is larger than every ancestor's on the way up. Print each record checkpoint as the walk meets it.",
          answer: "Down: DFS passing values down",
          subconcept: "dsa.binary-trees.dfs-passing-values-down",
          why: '"Larger than every ancestor" needs the highest altitude on the path so far, passed down to each child.',
        },
        {
          text: "A file browser indents each folder by the depth of the node in the folder tree. Work out every folder's indent.",
          answer: "Down: DFS passing values down",
          subconcept: "dsa.binary-trees.dfs-passing-values-down",
          why: '"Depth of the node" is known only from above: each child gets its parent\'s depth plus one.',
        },
        {
          text: "In a family tree, flag each person whose number of descendants is larger than the depth of the node they sit at.",
          answer: "Both: DFS passing values down",
          subconcept: "dsa.binary-trees.dfs-passing-values-down",
          why: 'The "depth of the node" comes down from the parent, and the number of descendants comes back up from the children.',
        },
        {
          text: "A help menu is redrawn with a scroll bar once its height passes six levels. Report the height of the menu tree.",
          answer: "Up: DFS return values",
          subconcept: "dsa.binary-trees.dfs-return-values",
          why: '"Height" is built from the heights the two children return, DSA-P2.2.',
        },
        {
          text: "A tournament bracket looks lopsided on screen. Report whether it is balanced, with no match whose two sides differ in height by more than one round.",
          answer: "Up: DFS return values",
          subconcept: "dsa.binary-trees.dfs-return-values",
          why: '"Balanced" at every node needs each side\'s height returned up with a verdict, DSA-P2.2.',
        },
        {
          text: "Print a tree of departments level by level, one line per floor of the building.",
          answer: "Neither: level-order BFS",
          subconcept: "dsa.binary-trees.level-order-bfs",
          why: '"Level by level" is a queue that handles one level at a time, DSA-P2.6.',
        },
        {
          text: "Booking times are kept in a binary search tree. Count the bookings within the range 09:00 to 12:00.",
          answer: "Neither: binary search trees",
          subconcept: "dsa.binary-trees.binary-search-trees",
          why: '"Binary search tree" with "within the range" lets the walk skip whole subtrees, DSA-P2.5.',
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
        id: "words",
        code: py`
          def words(node, got, out):
              if node is None:
                  return
              here = got + node.val
              if node.left is None and node.right is None:
                  out.append(here)
                  return
              words(node.left, here, out)
              words(node.right, here, out)
        `,
        bind: [
          {
            type: "tree",
            shape: "binary",
            expr: "root",
            pointers: [{ name: "node", expr: "node" }],
          },
          { type: "frames", names: ["got", "here"] },
        ],
      },
      {
        id: "trail",
        code: py`
          def trail(node, path, out):
              if node is None:
                  return
              path.append(node.val)
              if node.left is None and node.right is None:
                  out.append(path[:])
              trail(node.left, path, out)
              trail(node.right, path, out)
              path.pop()
        `,
        bind: [
          {
            type: "tree",
            shape: "binary",
            expr: "root",
            pointers: [{ name: "node", expr: "node" }],
          },
          { type: "frames", names: ["path"] },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "words on six letters",
        program: "words",
        setup: py`
          class Node:
              def __init__(self, val, left=None, right=None):
                  self.val = val
                  self.left = left
                  self.right = right

          root = Node("s", Node("e", Node("a"), Node("t")), Node("k", None, Node("y")))
          found = []
        `,
        call: 'words(root, "", found)',
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: 'Start at the root, s, with `got` = "".',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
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
            caption: 's adds itself: `here` = "s".',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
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
            caption: "s has a child, so it is not a leaf.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
            result: {
              expr: "node.left is None and node.right is None",
              value: false,
            },
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 1,
              },
            ],
            caption: 'Call on e, passing "s" down to it.',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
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
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 4,
              },
            ],
            caption: 'e adds itself: `here` = "se".',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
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
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 5,
              },
            ],
            caption: "e has a child, so it is not a leaf.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
            result: {
              expr: "node.left is None and node.right is None",
              value: false,
            },
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 1,
              },
            ],
            caption: 'Call on a, passing "se" down to it.',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "se",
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
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 4,
              },
            ],
            caption: 'a adds itself: `here` = "sea".',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "se",
                      },
                      {
                        name: "here",
                        value: "sea",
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
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 5,
              },
            ],
            caption: "a is a leaf.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "se",
                      },
                      {
                        name: "here",
                        value: "sea",
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
            result: {
              expr: "node.left is None and node.right is None",
              value: true,
            },
          },
          {
            line: 6,
            stack: [
              {
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 6,
              },
            ],
            caption: 'Store "sea": a complete root-to-leaf word.',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "se",
                      },
                      {
                        name: "here",
                        value: "sea",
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
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 7,
              },
            ],
            caption: "Leaf a returns without calling anything.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "se",
                      },
                      {
                        name: "here",
                        value: "sea",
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
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 8,
              },
            ],
            caption: 'The left call has returned. `here` in this frame is still "se".',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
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
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 1,
              },
            ],
            caption: 'Call on t, passing "se" down to it.',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "se",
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
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 4,
              },
            ],
            caption: 't adds itself: `here` = "set".',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "se",
                      },
                      {
                        name: "here",
                        value: "set",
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
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 5,
              },
            ],
            caption: "t is a leaf.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "se",
                      },
                      {
                        name: "here",
                        value: "set",
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
            result: {
              expr: "node.left is None and node.right is None",
              value: true,
            },
          },
          {
            line: 6,
            stack: [
              {
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 6,
              },
            ],
            caption: 'Store "set": a complete root-to-leaf word.',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "se",
                      },
                      {
                        name: "here",
                        value: "set",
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
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 7,
              },
            ],
            caption: "Leaf t returns without calling anything.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "se",
                      },
                      {
                        name: "here",
                        value: "set",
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
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 9,
              },
            ],
            caption: "The right call has returned, so e is done.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "se",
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
            caption: 'The left call has returned. `here` in this frame is still "s".',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
            ask: {
              kind: "value",
              prompt: "What is `here` in the root's frame now?",
              answer: '"s"',
              check: {
                expr: "here",
                expected: '"s"',
              },
            },
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 1,
              },
            ],
            caption: 'Call on k, passing "s" down to it.',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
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
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 4,
              },
            ],
            caption: 'k adds itself: `here` = "sk".',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "sk",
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
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 5,
              },
            ],
            caption: "k has a child, so it is not a leaf.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "sk",
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
            result: {
              expr: "node.left is None and node.right is None",
              value: false,
            },
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 1,
              },
            ],
            caption: "Call on the empty left child of k.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "sk",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "sk",
                      },
                    ],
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
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 8,
              },
              {
                function: "words",
                line: 3,
              },
            ],
            caption: "An empty child: return at once.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "sk",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "sk",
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
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 8,
              },
            ],
            caption: 'The left call has returned. `here` in this frame is still "sk".',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "sk",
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
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 1,
              },
            ],
            caption: 'Call on y, passing "sk" down to it.',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
                    children: [null, null],
                    mark: "active",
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
                type: "frames",
                frames: [
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "sk",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "sk",
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
            ask: {
              kind: "value",
              prompt: "What value of `got` does y receive?",
              answer: '"sk"',
              check: {
                expr: "got",
                expected: '"sk"',
              },
            },
          },
          {
            line: 4,
            stack: [
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 4,
              },
            ],
            caption: 'y adds itself: `here` = "sky".',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
                    children: [null, null],
                    mark: "active",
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
                type: "frames",
                frames: [
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "sk",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "sk",
                      },
                      {
                        name: "here",
                        value: "sky",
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
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 5,
              },
            ],
            caption: "y is a leaf.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
                    children: [null, null],
                    mark: "active",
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
                type: "frames",
                frames: [
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "sk",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "sk",
                      },
                      {
                        name: "here",
                        value: "sky",
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
            result: {
              expr: "node.left is None and node.right is None",
              value: true,
            },
          },
          {
            line: 6,
            stack: [
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 6,
              },
            ],
            caption: 'Store "sky": a complete root-to-leaf word.',
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
                    children: [null, null],
                    mark: "active",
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
                type: "frames",
                frames: [
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "sk",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "sk",
                      },
                      {
                        name: "here",
                        value: "sky",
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
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 7,
              },
            ],
            caption: "Leaf y returns without calling anything.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                type: "frames",
                frames: [
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "sk",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "sk",
                      },
                      {
                        name: "here",
                        value: "sky",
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
                function: "words",
                line: 9,
              },
              {
                function: "words",
                line: 9,
              },
            ],
            caption: "The right call has returned, so k is done.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
                      },
                    ],
                  },
                  {
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "s",
                      },
                      {
                        name: "here",
                        value: "sk",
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
            caption: "The root has finished: the words are sea, set and sky.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "s",
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: "k",
                    children: [null, "t6"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "t",
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "y",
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
                    name: "words",
                    vars: [
                      {
                        name: "got",
                        value: "",
                      },
                      {
                        name: "here",
                        value: "s",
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
      {
        id: "B",
        label: "trail with one shared list",
        program: "trail",
        setup: py`
          class Node:
              def __init__(self, val, left=None, right=None):
                  self.val = val
                  self.left = left
                  self.right = right

          root = Node(4, Node(9, Node(1)), Node(2))
          kept = []
        `,
        call: "trail(root, [], kept)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Start at the root, 4, with an empty list.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Append 4: `path` is [4].",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "4 has a child, so it is not a leaf.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4],
                  },
                ],
              },
            ],
            result: {
              expr: "node.left is None and node.right is None",
              value: false,
            },
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 1,
              },
            ],
            caption: "Call on 9. Its `path` is the same list object as its parent's.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 4,
              },
            ],
            caption: "Append 9: `path` is [4, 9].",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 5,
              },
            ],
            caption: "9 has a child, so it is not a leaf.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9],
                  },
                ],
              },
            ],
            result: {
              expr: "node.left is None and node.right is None",
              value: false,
            },
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 1,
              },
            ],
            caption: "Call on 1, the left child of 9.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 4,
              },
            ],
            caption: "Append 1: `path` is [4, 9, 1].",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 5,
              },
            ],
            caption: "1 is a leaf.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9, 1],
                  },
                ],
              },
            ],
            result: {
              expr: "node.left is None and node.right is None",
              value: true,
            },
          },
          {
            line: 6,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 6,
              },
            ],
            caption: "Store a copy of [4, 9, 1]. Later changes to `path` cannot reach it.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9, 1],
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
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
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
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 3,
              },
            ],
            caption: "An empty child: return without touching `path`.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
            ],
            caption: "The left call has returned, and `path` is back to [4, 9, 1].",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9, 1],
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
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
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
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 3,
              },
            ],
            caption: "An empty child: return without touching `path`.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 8,
              },
            ],
            caption: "The right call has returned, and `path` is [4, 9, 1].",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
                    children: [null, null],
                    mark: "active",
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9, 1],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 9,
              },
            ],
            caption: "Remove 1: `path` is [4, 9], as 9 left it.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 7,
              },
            ],
            caption: "The left call has returned, and `path` is back to [4, 9].",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9],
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
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 1,
              },
            ],
            caption: "Call on the empty right child of 9.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 3,
              },
            ],
            caption: "An empty child: return without touching `path`.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 8,
              },
            ],
            caption: "The right call has returned, and `path` is [4, 9].",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 9],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 9,
              },
            ],
            caption: "Remove 9: `path` is [4], as 4 left it.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4],
                  },
                ],
              },
            ],
            ask: {
              kind: "value",
              prompt: "What is in `path` once this line has run?",
              answer: "[4]",
              check: {
                expr: "path",
                expected: "[4]",
              },
            },
          },
          {
            line: 7,
            caption: "The left call has returned, and `path` is back to [4].",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4],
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
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 1,
              },
            ],
            caption: "Call on 2, the right child of 4.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 4,
              },
            ],
            caption: "Append 2: `path` is [4, 2].",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 2],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 5,
              },
            ],
            caption: "2 is a leaf.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 2],
                  },
                ],
              },
            ],
            result: {
              expr: "node.left is None and node.right is None",
              value: true,
            },
          },
          {
            line: 6,
            stack: [
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 6,
              },
            ],
            caption: "Store a copy of [4, 2]. Later changes to `path` cannot reach it.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 2],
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
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 1,
              },
            ],
            caption: "Call on the empty left child of 2.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 2],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 7,
              },
              {
                function: "trail",
                line: 3,
              },
            ],
            caption: "An empty child: return without touching `path`.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 2],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 7,
              },
            ],
            caption: "The left call has returned, and `path` is back to [4, 2].",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 2],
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
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 1,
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
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 2],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 3,
              },
            ],
            caption: "An empty child: return without touching `path`.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 2],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            stack: [
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 8,
              },
            ],
            caption: "The right call has returned, and `path` is [4, 2].",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4, 2],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "trail",
                line: 8,
              },
              {
                function: "trail",
                line: 9,
              },
            ],
            caption: "Remove 2: `path` is [4], as 4 left it.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                  {
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "The right call has returned, and `path` is [4].",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [4],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Remove 4: the list is empty again, as the caller passed it.",
            returns: null,
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: 4,
                    children: ["t2", "t3"],
                    mark: "done",
                  },
                  {
                    id: "t2",
                    value: 9,
                    children: ["t4", null],
                    mark: "done",
                  },
                  {
                    id: "t3",
                    value: 2,
                    children: [null, null],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: 1,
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
                    name: "trail",
                    vars: [
                      {
                        name: "path",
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
                    kind: "list",
                    items: [],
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
      number: 112,
      title: "Path Sum",
      url: "https://leetcode.com/problems/path-sum/",
      difficulty: "easy",
      lists: ["TI"],
      reason: "A running total passed down and checked at each leaf.",
    },
    {
      order: 2,
      number: 1448,
      title: "Count Good Nodes in Binary Tree",
      url: "https://leetcode.com/problems/count-good-nodes-in-binary-tree/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "The largest value on the path so far, passed down.",
    },
  ],

  exercises: [],

  defence: [
    '"What does each call receive from its parent, and what would break if it read that value from a global instead?"',
    '"Where exactly do you decide that a path is complete, and why not when the node is None?"',
    '"Your path list is shared. What does it hold just after a leaf\'s call returns, and why?"',
    '"Could this be done by returning values up instead? What would each call return?"',
  ],
} satisfies SubconceptInput;
