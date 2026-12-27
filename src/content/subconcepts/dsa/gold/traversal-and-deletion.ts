// DSA-G4.1 Traversal and Rewiring: walking, deleting, building and reversing a singly linked list.
import { py, type SubconceptInput } from "../../../schema";

/** The node class and two helpers shared by the drills: build a list from values, read it back. */
const NODES = py`
  class Node:
      def __init__(self, val, next=None):
          self.val = val
          self.next = next


  def build(values):
      head = None
      for v in reversed(values):
          head = Node(v, head)
      return head


  def values(head):
      out = []
      while head:
          out.append(head.val)
          head = head.next
      return out
`;

/** `nodes.py`, imported by the multi-file drills. */
const nodesFile = { path: "nodes.py", code: NODES };

/** A code task's solution: the given helpers, then the player's function. */
const withNodes = (code: string): string => `${NODES}\n\n${code}`;

/** The cars of a train and the train itself, for the exercises. */
const TRAIN = py`
  class Car:
      def __init__(self, code, behind=None):
          self.code = code
          self.behind = behind


  class Train:
      def __init__(self, front=None, back=None):
          self.front = front
          self.back = back
`;

/** Build a train from car codes, and read its codes from the front. */
const TRAIN_HELPERS = py`
  def make_train(labels):
      train = Train()
      for label in labels:
          car = Car(label)
          if train.back is None:
              train.front = car
          else:
              train.back.behind = car
          train.back = car
      return train


  def codes(train):
      out = []
      car = train.front
      while car:
          out.append(car.code)
          car = car.behind
      return out
`;

/** The loop exercise: classes and helpers given, then the player's function. */
const withTrain = (code: string): string => `${TRAIN}\n\n${TRAIN_HELPERS}\n\n${code}`;

/** The recursion exercise forbids loops, so its helpers live in each test's setup instead. */
const trainTest = (statements: string): string => `${TRAIN_HELPERS}${statements}`;

/** Lists for the visualisation presets, built in `setup` so the code pane shows only the function. */
const NODE_SETUP = py`
  class Node:
      def __init__(self, val, next=None):
          self.val = val
          self.next = next
`;

export default {
  id: "dsa.linked-lists.traversal-and-deletion",
  code: "DSA-G4.1",
  track: "dsa",
  tier: "gold",
  subtier: 3,
  pattern: "Linked Lists",
  name: "Traversal and Rewiring",
  summary:
    "Walk a singly linked list with one reference, and change it by redirecting `next` references: deleting through the node before, building with a tail pointer, and reversing with three pointers.",
  buildsOn: [
    "dsa.object-oriented-programming.classes-and-instances",
    "dsa.sequences.mutability-and-aliasing",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: [
    "dsa.linked-lists.fast-and-slow-pointers",
    "dsa.design.composite-data-structure-design",
  ],

  triggers: [
    "singly linked list",
    "remove nodes that",
    "merge two sorted lists",
    "reverse the list",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A linked list is a chain of node objects. Each node holds a value and a reference to the next node, and the last node's `next` is `None`. The list itself is only a reference to its first node, `head`, so an empty list is `head = None`.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          class Node:
              def __init__(self, val, next=None):
                  self.val = val
                  self.next = next

          head = Node("mon", Node("tue", Node("wed")))
        `,
      },
      {
        kind: "text",
        text: "To walk a list, hold one reference and move it along with `node = node.next` until the loop condition fails. Whether the condition tests `node` or `node.next` decides where the walk stops, so work out both before you pick one.",
      },
      {
        kind: "text",
        text: "Changing a list means changing arrows, not moving values. To take a node out, point the node before it past it. The first node has no node before it, so put a dummy node in front, work from the dummy, and return `dummy.next`. To build a list, keep `tail` on its last node, attach each new node to `tail.next`, then move `tail` onto it.",
      },
      {
        kind: "text",
        text: "Reversing turns the arrows round one node at a time, with three references: `prev`, `curr` and `nxt`. The arrow out of `curr` is the only way to reach the rest of the list, so save it before overwriting it.",
      },
      {
        kind: "text",
        text: "A rewire costs a few assignments wherever it happens. Reaching the right node is the expensive part: there is no index, only hops from the head.",
      },
    ],
    links: [
      {
        title: "Linked List Overview",
        url: "https://www.hellointerview.com/learn/code/linked-list/overview",
      },
      {
        title: "Swap Nodes in Pairs",
        url: "https://www.hellointerview.com/learn/code/linked-list/swap-nodes-in-pairs",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "walk",
        title: "Walk to the end",
        statement: "Walk a list with `while node` and say what `node` is when the loop ends.",
        opening:
          '"A list holds 61, 47 and 83. Walk it with `while node:` and tell me what `node` is when the loop stops. Then change the loop so that it stops on the 83."',
        level4:
          '"With `while node:` the body runs three times and `node` ends as `None`, because the loop only stops once it has stepped past the last node. To stop on the 83 I write `while node.next:`, which runs the body twice. That version fails on an empty list, since `None` has no `next`, so I check `if head is None` first. Either walk is O(n) time and O(1) space. An array would hand me the last item by index in O(1)."',
        belowLevel4:
          "The player says the loop ends on the last node, or does not see that `while node.next` fails on an empty list.",
        followUps: [
          {
            when: "The player says `node` is the last node when `while node:` ends.",
            ask: '"Run the condition once more after the body handles the last node. What did the last line of the body just assign?"',
          },
        ],
      },
      {
        id: "delete",
        title: "Delete through prev",
        statement: "Delete a node by rewiring the `next` reference of the node before it.",
        opening:
          '"Take the node holding 47 out of 61, 47, 83. Which reference changes, and what happens to the 47 node?"',
        level4:
          '"I need the node before it, the 61, because a singly linked list cannot step backwards. I set `prev.next = prev.next.next`, so 61 points at 83. Exactly one reference changes. The 47 node still points at 83, but nothing points at it, so no walk from the head reaches it. Finding the node is O(n) and the rewire is O(1). If the target were the first node there would be no node before it, so I would return `head.next` or use a dummy."',
        belowLevel4:
          "The player tries to delete with a reference to the doomed node alone, or sets that node to `None` and expects the list to change.",
        followUps: [
          {
            when: "The player says to set the 47 node, or the name holding it, to `None`.",
            ask: '"Which arrow points at the 47 node, and does assigning to a local name change that arrow?"',
          },
        ],
      },
      {
        id: "dummy-head",
        title: "Dummy head",
        statement: "Use a dummy head so that changing the first node needs no special case.",
        opening:
          '"Remove every node holding 73 from 73, 73, 29, 73. What does your function return, and what does the dummy buy you?"',
        level4:
          '"I put a dummy node in front, so every real node, the first one too, has a node before it. I walk with `node` starting at the dummy: if `node.next.val` is 73 I unlink it and stay where I am, so I can test the new `node.next`; otherwise I step. I return `dummy.next`, the 29 node here. Returning the old head would hand back a 73 node that is no longer in the list. It is O(n) time and O(1) extra space. Without the dummy I would need a separate loop to strip 73s off the front first."',
        belowLevel4:
          "The player returns the old head, or steps forward after a deletion and misses a second match in a row.",
      },
      {
        id: "tail-pointer",
        title: "Tail pointer",
        statement: "Build a new list by appending to a tail pointer.",
        opening:
          '"Build a new list that holds 13, 17 and 19 doubled, in order. How do you add each node, and what does the whole build cost?"',
        level4:
          '"I start from a dummy and keep `tail` on the last node. For each value I set `tail.next = Node(2 * v)` and then `tail = tail.next`, giving 26, 34, 38, and I return `dummy.next`. Each append is O(1), so the build is O(n). Without `tail` I would walk to the end for every append, which is O(n squared). If I reuse nodes from another list instead of making new ones, I set `tail.next = None` at the end, or the last node I kept still points into the old list."',
        belowLevel4:
          "The player walks to the end on every append, or attaches a node without moving `tail` onto it.",
      },
      {
        id: "reverse",
        title: "Reverse with three",
        statement:
          "Reverse a list with `prev`, `curr` and `nxt`, saving `nxt` before overwriting `curr.next`.",
        opening:
          '"Reverse 14 -> 52 -> 39 in place. Give `prev`, `curr` and `nxt`, and where each arrow points, after the first turn of the loop."',
        level4:
          '"After the first turn `prev` is the 14 node, which now points at `None`; `curr` and `nxt` are both the 52 node, which still points at 39. Each turn does four things in this order: save `nxt = curr.next`, point `curr.next` at `prev`, move `prev` to `curr`, move `curr` to `nxt`. Saving comes first because once `curr.next` points back, nothing else reaches the rest of the list. I return `prev`, since `curr` is `None` at the end. O(n) time, O(1) space; a recursive version is shorter but uses O(n) stack. An empty list skips the loop and returns `None`."',
        belowLevel4:
          "The player overwrites `curr.next` before saving it, or returns `curr`, which is `None` when the loop ends.",
        followUps: [
          {
            when: "The player puts `curr.next = prev` first.",
            ask: '"After that line, how do you reach the node that used to come after `curr`?"',
          },
        ],
      },
      {
        id: "against-array",
        title: "Against an array",
        statement:
          "Compare with an array: O(1) insert or delete once positioned, and O(n) to reach a position.",
        opening:
          '"Orders arrive all day and each new one goes in front of the 40,000 already waiting. Python list or linked list, and what would change your answer?"',
        level4:
          '"A linked list. Putting a node at the front is two assignments, O(1), while `insert(0, x)` on a Python list moves all 40,000 references along, O(n), every time. Insertion in the middle is only O(1) once I hold the node before the spot; walking there is O(k). If the main job were reading the k-th order, the Python list wins with O(1) indexing against k hops. For adding at one end and removing at the other I would reach for `collections.deque`."',
        belowLevel4:
          'The player says "linked lists are faster" without naming the operation, or forgets the cost of reaching the position.',
      },
    ],
  },

  drills: [
    {
      id: "walk-and-stop",
      type: "trace",
      title: "Two walks over the same list",
      subskills: ["walk"],
      prompt: [
        "`nodes.py` holds `Node`, `build(values)`, which makes a list from a Python list, and `values(head)`, which reads it back. Trace `main.py` by hand and answer each question.",
      ],
      tag: "trace:multi-file",
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import build

            def heavy(head, limit):
                count = 0
                node = head
                while node:
                    if node.val > limit:
                        count += 1
                    node = node.next
                return count, node

            def last(head):
                node = head
                while node.next:
                    node = node.next
                return node.val

            head = build([4, 11, 7, 15])
            print(heavy(head, 6))
            print(last(head))
            print(last(None))
          `,
        },
      ],
      checkpoints: [
        {
          question: "What do the first two `print` calls show?",
          answer: "`(3, None)`, then `15`.",
          check: { kind: "stdout", expected: "(3, None)\n15\n" },
        },
        {
          question: "How many times does line 9, `node = node.next` in `heavy`, run?",
          answer: "4: once per node, including the last, whose `next` is `None`.",
          check: { kind: "runs", line: 9, expected: 4 },
        },
        {
          question: "What is `node` when `heavy` reaches its `return`?",
          answer: "`None`. The loop only stops after stepping past the last node.",
          check: { kind: "value", expr: "node", expected: "None", at: { line: 10 } },
        },
        {
          question:
            "How many times does line 15, `node = node.next` in `last`, run in the whole program?",
          answer:
            "3, all in the first call: the loop stops when `node` is the 15, whose `next` is `None`.",
          check: { kind: "runs", line: 15, expected: 3 },
        },
        {
          question: "When line 21 runs, which exception is raised and on which line?",
          answer:
            "`AttributeError` on line 14: `node` is `None`, and `None` has no `next`. `while node.next` assumes the list has at least one node.",
          check: { kind: "raises", exception: "AttributeError", line: 14 },
        },
        {
          question:
            "Which loop would you use to append a new node at the end of a list that has at least one node, and why?",
          answer:
            "`while node.next`: the append needs a reference to the last node, and `while node` has already walked past it.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "unlink",
      type: "trace",
      title: "unlink through the node before",
      subskills: ["delete", "walk"],
      prompt: [
        "Trace `main.py` by hand and answer each question. `nodes.py` holds `Node`, `build(values)` and `values(head)`.",
      ],
      tag: "trace:multi-file",
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import build, values

            def unlink(head, target):
                prev = None
                node = head
                while node and node.val != target:
                    prev = node
                    node = node.next
                if node is None:
                    return head
                if prev is None:
                    return node.next
                prev.next = node.next
                return head

            head = build([12, 30, 18, 25])
            cut = head.next.next
            head = unlink(head, 18)
            print(values(head))
            print(cut.next.val)
            head = unlink(head, 12)
            print(values(head))
            print(values(unlink(head, 99)))
          `,
        },
      ],
      checkpoints: [
        {
          question: "In the first call, what are `prev.val` and `node.val` when the loop stops?",
          answer: "`(30, 18)`: `prev` trails one node behind `node`.",
          check: {
            kind: "value",
            expr: "(prev.val, node.val)",
            expected: "(30, 18)",
            at: { line: 9, hit: 1 },
          },
        },
        {
          question: "Once line 13 has run, which value does `prev.next` hold?",
          answer: "25: the 30 node now points past the 18.",
          check: {
            kind: "value",
            expr: "prev.next.val",
            expected: "25",
            at: { line: 13, moment: "after" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[12, 30, 25]`, `25`, `[30, 25]` and `[30, 25]`.",
          check: { kind: "stdout", expected: "[12, 30, 25]\n25\n[30, 25]\n[30, 25]\n" },
        },
        {
          question: "How many times does line 7 run across the three calls?",
          answer:
            "4: twice in the first call (12 and 30), never in the second, and twice in the third, which walks off the end looking for 99.",
          check: { kind: "runs", line: 7, expected: 4 },
        },
        {
          question:
            "The removed 18 node still points at 25, as line 20 shows. Why is it out of the list anyway?",
          answer:
            "Nothing in the list points at it any more. A walk from `head` follows arrows forwards, so it can never reach the 18.",
          check: { kind: "judged" },
        },
        {
          question:
            "In the second call no `next` reference changes. How does the 12 leave the list, and what would go wrong if line 21 were just `unlink(head, 12)`?",
          answer:
            "The function returns `node.next`, the 30 node, as the new head. Without assigning it back, `head` would still be the 12 node and the caller would see an unchanged list.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "dummy-returned",
      type: "predict",
      title: "A dummy, then the wrong return",
      subskills: ["dummy-head"],
      prompt: [
        "A fridge app keeps its items as a linked list of expiry days. `drop_expired` should remove every item whose day comes before `today`. `nodes.py` holds `Node`, `build(values)` and `values(head)`.",
        "Give the output without running the code.",
      ],
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import Node, build, values

            def drop_expired(head, today):
                dummy = Node(None, head)
                node = dummy
                while node.next:
                    if node.next.val < today:
                        node.next = node.next.next
                    else:
                        node = node.next
                return head

            print(values(drop_expired(build([3, 5, 3, 8]), 4)))
            print(values(drop_expired(build([1, 2]), 4)))
          `,
        },
      ],
      expected: { kind: "prints", stdout: "[3, 5, 8]\n[1, 2]\n" },
      explanation: [
        "The loop works: `dummy.next` ends at the 5 in the first call and at `None` in the second.",
        "The function returns the old head: the first 3 node, then the 1 node. Unlinking it changed `dummy.next`, not the old head's own `next`, so it still points at the rest of the original chain: 5 then 8, or the 2.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints `[5, 8]` and `[]`.",
          line: 11,
          replacement: "return dummy.next",
          expected: { kind: "prints", stdout: "[5, 8]\n[]\n" },
        },
      ],
    },
    {
      id: "stay-after-unlink",
      type: "predict",
      title: "Stepping after every check",
      subskills: ["dummy-head", "delete"],
      prompt: [
        "`drop_negative` should remove every node holding a number below zero. This version steps forward on every turn. `nodes.py` holds `Node`, `build(values)` and `values(head)`.",
        "Give the output without running the code.",
      ],
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import Node, build, values

            def drop_negative(head):
                dummy = Node(None, head)
                node = dummy
                while node and node.next:
                    if node.next.val < 0:
                        node.next = node.next.next
                    node = node.next
                return dummy.next

            print(values(drop_negative(build([6, -3, -5, 8, -7]))))
            print(values(drop_negative(build([-1, -3, -5]))))
          `,
        },
      ],
      expected: { kind: "prints", stdout: "[6, -5, 8]\n[-3]\n" },
      explanation: [
        "After an unlink, `node.next` is a node nobody has tested yet. Stepping onto it skips its test, so the second of two matches in a row survives.",
        "In the second call the dummy unlinks the -1, steps onto the -3 without testing it, then unlinks the -5. The -3 stays.",
        "The `node and` in the loop condition is there because a step can land on `None` after an unlink at the end.",
      ],
      followUps: [
        {
          question:
            "Replace one line with one or two lines so that the program prints `[6, 8]` and `[]`.",
          line: 9,
          replacement: "else:\n    node = node.next",
          expected: { kind: "prints", stdout: "[6, 8]\n[]\n" },
        },
      ],
    },
    {
      id: "lost-rest",
      type: "predict",
      title: "Turning an arrow before saving it",
      subskills: ["reverse"],
      prompt: [
        "`flip_all` is meant to reverse a list in place. `nodes.py` holds `Node`, `build(values)` and `values(head)`.",
        "Give the output without running the code.",
      ],
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import build, values

            def flip_all(first):
                prev = None
                curr = first
                while curr:
                    curr.next = prev
                    prev = curr
                    curr = curr.next
                return prev

            start = build([2, 4, 6])
            second = start.next
            print(values(flip_all(start)))
            print(values(second))
          `,
        },
      ],
      expected: { kind: "prints", stdout: "[2]\n[4, 6]\n" },
      explanation: [
        "On the first turn line 7 points the 2 node at `None`. Line 9 then reads `curr.next`, which is now `None`, so the loop ends after one turn and returns the 2 node alone.",
        "The 4 and 6 nodes are untouched, but only the name `second` still reaches them. The function lost them because it never saved `curr.next` before overwriting it.",
      ],
    },
    {
      id: "arrows-onto",
      type: "trace",
      title: "reverse_onto, arrow by arrow",
      subskills: ["reverse"],
      prompt: [
        "`reverse_onto(head, onto)` reverses the list at `head` and hangs it in front of the list `onto`, returning the new first node. A browser uses it to move a batch of closed tabs, newest first, onto the front of its history.",
        "`arrows()` gives, for nodes `a`, `b` and `c` in that order, the value each one's `next` points at, or `None`. `nodes.py` holds `Node`, `build(values)` and `values(head)`, and `main.py` imports them by name. Trace `main.py` by hand and answer each question.",
      ],
      tag: "trace:multi-file",
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import Node, values

            def reverse_onto(head, onto):
                prev = onto
                curr = head
                while curr:
                    nxt = curr.next
                    curr.next = prev
                    prev = curr
                    curr = nxt
                return prev

            def arrows():
                return [n.next.val if n.next else None for n in (a, b, c)]

            c = Node("c")
            b = Node("b", c)
            a = Node("a", b)
            history = Node("h")
            print(values(reverse_onto(a, history)))
            print(arrows())
          `,
        },
      ],
      checkpoints: [
        {
          question: "What does `arrows()` give after each run of line 8?",
          answer:
            "`['h', 'c', None]`, then `['h', 'a', None]`, then `['h', 'a', 'b']`. One arrow turns per turn of the loop.",
          check: {
            kind: "value",
            expr: "arrows()",
            expected: "[['h', 'c', None], ['h', 'a', None], ['h', 'a', 'b']]",
            at: { line: 8, moment: "after", hit: "all" },
          },
        },
        {
          question:
            "What are `prev.val` and `nxt.val` at the end of the second turn, just after line 10?",
          answer: "`'b'` and `'c'`: `prev` is the `b` node and `nxt` is the `c` node.",
          check: {
            kind: "value",
            expr: "(prev.val, nxt.val)",
            expected: "('b', 'c')",
            at: { line: 10, moment: "after", hit: 2 },
          },
        },
        {
          question: "What is `nxt` on the last turn, and what is `curr` once the loop ends?",
          answer: "Both are `None`: `c` was the last node, so its saved `next` was `None`.",
          check: {
            kind: "value",
            expr: "(nxt, curr)",
            expected: "(None, None)",
            accept: ["'both None'", "'both are None'", "'None for both'"],
            at: { line: 11 },
          },
        },
        {
          question: "What is printed?",
          answer: "`['c', 'b', 'a', 'h']`, then `['h', 'a', 'b']`.",
          check: { kind: "stdout", expected: "['c', 'b', 'a', 'h']\n['h', 'a', 'b']\n" },
        },
        {
          question:
            "How many `next` references does the call change in total, and what are the time and extra space for a list of n nodes?",
          answer:
            "Three, one per node of the reversed list. Each turn does a fixed amount of work, so it is O(n) time and O(1) extra space.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "reverse-first",
      type: "implement",
      title: "reverse_first(head, k)",
      subskills: ["reverse"],
      prompt: [
        "A print queue is a singly linked list of jobs. An operator can flip the first `k` jobs so that the last of them prints first, and the rest of the queue keeps its order behind them.",
        "`reverse_first(head, k)` is written except for the body of the loop, which the starter fills with a placeholder that only walks. Replace the placeholder with the four lines that turn one arrow, leaving `k -= 1` in place. The function changes the nodes in place and returns the new first node. If the queue has fewer than `k` jobs, all of them are flipped.",
        "`Node`, `build` and `values` are given, as in the trace drills.",
      ],
      starter: withNodes(py`
        def reverse_first(head, k):
            if head is None or k == 0:
                return head
            prev = None
            curr = head
            while curr and k > 0:
                curr = curr.next
                k -= 1
            head.next = curr
            return prev
      `),
      tests: [
        { call: "values(reverse_first(build([1, 2, 3, 4, 5]), 3))", expected: "[3, 2, 1, 4, 5]" },
        { call: "values(reverse_first(build([1, 2, 3]), 3))", expected: "[3, 2, 1]" },
        { call: "values(reverse_first(build([1, 2, 3]), 7))", expected: "[3, 2, 1]" },
        { call: "values(reverse_first(build([8, 9]), 1))", expected: "[8, 9]" },
        { call: "values(reverse_first(build([8, 9]), 0))", expected: "[8, 9]" },
        { call: "reverse_first(None, 2)", expected: "None" },
        {
          setup: "h = build([7, 8, 6])\na = h\nb = h.next",
          call: "reverse_first(h, 2) is b and b.next is a and a.next.val == 6",
          expected: "True",
        },
      ],
      reference: withNodes(py`
        def reverse_first(head, k):
            if head is None or k == 0:
                return head
            prev = None
            curr = head
            while curr and k > 0:
                nxt = curr.next
                curr.next = prev
                prev = curr
                curr = nxt
                k -= 1
            head.next = curr
            return prev
      `),
      wrong: [
        {
          why: "Overwrites `curr.next` before saving it, so `curr` becomes `None` after the first turn and the rest of the queue is lost.",
          code: withNodes(py`
            def reverse_first(head, k):
                if head is None or k == 0:
                    return head
                prev = None
                curr = head
                while curr and k > 0:
                    curr.next = prev
                    prev = curr
                    curr = curr.next
                    k -= 1
                head.next = curr
                return prev
          `),
        },
        {
          why: "Saves `nxt` but then steps with `curr.next`, which already points back, so the loop stops after one turn.",
          code: withNodes(py`
            def reverse_first(head, k):
                if head is None or k == 0:
                    return head
                prev = None
                curr = head
                while curr and k > 0:
                    nxt = curr.next
                    curr.next = prev
                    prev = curr
                    curr = curr.next
                    k -= 1
                head.next = curr
                return prev
          `),
        },
        {
          why: "Returns `curr`, the first job that was not flipped, instead of `prev`, the new first job.",
          code: withNodes(py`
            def reverse_first(head, k):
                if head is None or k == 0:
                    return head
                prev = None
                curr = head
                while curr and k > 0:
                    nxt = curr.next
                    curr.next = prev
                    prev = curr
                    curr = nxt
                    k -= 1
                head.next = curr
                return curr
          `),
        },
      ],
    },
    {
      id: "balances",
      type: "trace",
      title: "balances with a tail pointer",
      subskills: ["tail-pointer"],
      prompt: [
        "`balances(head)` takes a list of deposits and withdrawals and builds a new list of the running balance after each one. `nodes.py` holds `Node`, `build(values)` and `values(head)`, and `main.py` imports them by name. Trace `main.py` by hand and answer each question.",
      ],
      tag: "trace:multi-file",
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import Node, build, values

            def balances(head):
                dummy = Node(0)
                tail = dummy
                total = 0
                node = head
                while node:
                    total += node.val
                    tail.next = Node(total)
                    tail = tail.next
                    node = node.next
                return dummy.next

            deposits = build([20, -5, 40])
            out = balances(deposits)
            print(values(out))
            print(values(deposits))
          `,
        },
      ],
      checkpoints: [
        {
          question: "What is `tail.val` after each run of line 11?",
          answer: "20, then 15, then 55.",
          check: {
            kind: "value",
            expr: "tail.val",
            expected: "[20, 15, 55]",
            at: { line: 11, moment: "after", hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[20, 15, 55]`, then `[20, -5, 40]`: the input list is not changed.",
          check: { kind: "stdout", expected: "[20, 15, 55]\n[20, -5, 40]\n" },
        },
        {
          question: "How many times does line 10 run?",
          answer: "3, one new node per deposit. With the dummy, the call makes 4 nodes.",
          check: { kind: "runs", line: 10, expected: 3 },
        },
        {
          question: "Why does the function return `dummy.next` and not `dummy`?",
          answer:
            "The dummy only gives the first real node something to hang from. Its 0 is not a balance, so it is left out of the result.",
          check: { kind: "judged" },
        },
        {
          question: "If line 11 were deleted, what would the first `print` show?",
          answer:
            "`[55]`. `tail` would stay on the dummy, so each new node would replace the one before as `dummy.next`, and only the last balance would survive.",
          check: { kind: "judged" },
        },
        {
          question:
            "What does the build cost for n deposits, and what would it cost if each new node were appended by walking from `dummy` to the end?",
          answer:
            "O(n) with `tail`, one fixed-size step per node. Walking to the end each time costs 0 + 1 + ... + (n - 1) hops, which is O(n squared).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "cut-the-tail",
      type: "predict",
      title: "Reusing nodes behind a tail",
      subskills: ["tail-pointer"],
      prompt: [
        "`keep_even` builds its result from the input's own nodes instead of new ones. `nodes.py` holds `Node`, `build(values)` and `values(head)`.",
        "Give the output without running the code.",
      ],
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import Node, build, values

            def keep_even(head):
                dummy = Node(None)
                tail = dummy
                node = head
                while node:
                    if node.val % 2 == 0:
                        tail.next = node
                        tail = node
                    node = node.next
                return dummy.next

            print(values(keep_even(build([4, 1, 6, 3, 5]))))
          `,
        },
      ],
      expected: { kind: "prints", stdout: "[4, 6, 3, 5]\n" },
      explanation: [
        "The 4 and 6 nodes are linked in, but the 6 node is the input's own node, and its `next` still points at the 3.",
        "So the result runs 4, 6 and then on through the rest of the input: 3 and 5. A list built from reused nodes must end with `tail.next = None`.",
      ],
      followUps: [
        {
          question: "Replace one line with one or two lines so that the program prints `[4, 6]`.",
          line: 12,
          replacement: "tail.next = None\nreturn dummy.next",
          expected: { kind: "prints", stdout: "[4, 6]\n" },
        },
      ],
    },
    {
      id: "hops-or-shifts",
      type: "trace",
      title: "Inserting into a linked list and into an array",
      subskills: ["against-array"],
      prompt: [
        "`insert_at` puts a value at position `k` of a linked list. `shift_insert` does the same to a Python list the way `list.insert` does it inside: it moves every later item one place right. `nodes.py` holds `Node`, `build(values)` and `values(head)`, and `main.py` imports them by name. Trace `main.py` by hand and answer each question.",
      ],
      tag: "trace:multi-file",
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import Node, build, values

            def insert_at(head, k, x):
                dummy = Node(None, head)
                before = dummy
                for _ in range(k):
                    before = before.next
                before.next = Node(x, before.next)
                return dummy.next

            def shift_insert(arr, k, x):
                arr.append(None)
                i = len(arr) - 1
                while i > k:
                    arr[i] = arr[i - 1]
                    i -= 1
                arr[k] = x

            head = build([5, 6, 7, 8, 9])
            arr = [5, 6, 7, 8, 9]
            head = insert_at(head, 0, 1)
            shift_insert(arr, 0, 1)
            head = insert_at(head, 6, 2)
            shift_insert(arr, 6, 2)
            print(values(head))
            print(arr)
          `,
        },
      ],
      checkpoints: [
        {
          question: "How many moves (line 15) does inserting at position 0 take?",
          answer:
            "0 hops and 5 moves: the front is free for the linked list and costs a move of every item in the array.",
          check: { kind: "runs", line: 15, when: "k == 0", expected: 5 },
        },
        {
          question: "How many hops does inserting at position 6 take?",
          answer: "6: `before` must walk from the dummy past all six nodes to reach the last one.",
          check: { kind: "runs", line: 7, when: "k == 6", expected: 6 },
        },
        {
          question: "How many moves does the array insert at position 6 take?",
          answer: "0: position 6 is the new end, so nothing moves.",
          check: { kind: "runs", line: 15, when: "k == 6", expected: 0 },
        },
        {
          question: "What is printed?",
          answer: "`[1, 5, 6, 7, 8, 9, 2]` twice.",
          check: {
            kind: "stdout",
            expected: "[1, 5, 6, 7, 8, 9, 2]\n[1, 5, 6, 7, 8, 9, 2]\n",
          },
        },
        {
          question:
            "For n items and position k, give the hops, the moves, and the cost of each insert in Big-O.",
          answer:
            "The linked list makes k hops and then a fixed rewire: O(k). The array reaches position k at once by index and then moves n - k items: O(n - k). Both are O(n) in the worst case, at opposite ends.",
          check: { kind: "judged" },
        },
        {
          question:
            "Which would you pick for a log that is read by position far more often than it grows?",
          answer:
            "The Python list: reading position k is O(1) by index, against k hops in a linked list. The linked list only wins when inserts and deletes near a node you already hold dominate.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "name-the-move",
      type: "trigger",
      title: "Eight unlabelled statements",
      subskills: ["delete", "dummy-head", "tail-pointer", "reverse"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern, and for the linked list ones say whether the work needs the previous node, a dummy head, a tail pointer or a reversal.",
      ],
      statements: [
        {
          text: "A playlist is stored as a singly linked list of songs. Remove nodes that are shorter than thirty seconds, wherever they sit, the first song included.",
          answer: "Traversal and rewiring: unlink through the previous node, from a dummy head",
          subconcept: "dsa.linked-lists.traversal-and-deletion",
          why: '"Remove nodes that" means rewiring the node before each match, and "the first song included" is the case a dummy head absorbs.',
        },
        {
          text: "Support tickets sit in a singly linked list, oldest first. The team lead wants to reverse the list in place so the newest ticket is handled first, without copying any ticket.",
          answer: "Traversal and rewiring: reversal with prev, curr and nxt",
          subconcept: "dsa.linked-lists.traversal-and-deletion",
          why: '"Reverse the list" in place on a singly linked list means turning each arrow round with three references.',
        },
        {
          text: "Two departments each keep staff numbers in a singly linked list, sorted from low to high. Merge two sorted lists like these into one sorted list that holds each number once.",
          answer: "Traversal and rewiring: a dummy head and a tail pointer",
          subconcept: "dsa.linked-lists.traversal-and-deletion",
          why: '"Merge two sorted lists" builds a new chain node by node, which is a tail pointer hanging from a dummy.',
        },
        {
          text: "A singly linked list of sensor readings needs a marker node inserted after every reading above the alarm level.",
          answer: "Traversal and rewiring: walk and rewire after the current node",
          subconcept: "dsa.linked-lists.traversal-and-deletion",
          why: 'A "singly linked list" changed at many places in one walk: each insert is two reference changes at the node in hand.',
        },
        {
          text: "A train is a singly linked list of carriages. Find the carriage in the middle of the list in a single walk.",
          answer: "Fast and slow pointers",
          subconcept: "dsa.linked-lists.fast-and-slow-pointers",
          why: '"Middle of the list" in one walk is two pointers at different speeds, DSA-G4.3.',
        },
        {
          text: "On a board game each square sends the piece on to exactly one other square. Decide whether a piece starting on square 1 could go round a cycle for ever.",
          answer: "Fast and slow pointers",
          subconcept: "dsa.linked-lists.fast-and-slow-pointers",
          why: '"Cycle" in a chain of references is fast and slow pointers, DSA-G4.3.',
        },
        {
          text: "A Python list of letters must be reversed in place, without building a second list.",
          answer: "Converging pointers",
          subconcept: "dsa.two-pointers.converging-pointers",
          why: '"Reversed in place" on an array swaps from both ends, DSA-G3.1. An array can index from the back; a singly linked list cannot.',
        },
        {
          text: "In a Python list of meter readings, remove all occurrences of 0 in place and report how many readings are left.",
          answer: "Read and write pointers",
          subconcept: "dsa.two-pointers.read-and-write-pointers",
          why: '"Remove all occurrences" and "in place" on an array is a read pointer and a write pointer, DSA-G3.2. A linked list would unlink instead of overwriting.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "list", type: "linked-list" }],
    programs: [
      {
        id: "onto",
        code: py`
          def reverse_onto(head, onto):
              prev = onto
              curr = head
              while curr:
                  nxt = curr.next
                  curr.next = prev
                  prev = curr
                  curr = nxt
              return prev
        `,
        bind: [
          {
            type: "linked-list",
            pointers: [
              { name: "head", expr: "head" },
              { name: "prev", expr: "prev" },
              { name: "curr", expr: "curr" },
              { name: "nxt", expr: "nxt" },
            ],
          },
        ],
      },
      {
        id: "drop-even",
        code: py`
          def drop_even(head):
              dummy = Node("dummy", head)
              node = dummy
              while node.next:
                  if node.next.val % 2 == 0:
                      node.next = node.next.next
                  else:
                      node = node.next
              return dummy.next
        `,
        bind: [
          {
            type: "linked-list",
            pointers: [
              { name: "head", expr: "head" },
              { name: "dummy", expr: "dummy" },
              { name: "node", expr: "node" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "reverse p, q, r onto z",
        program: "onto",
        setup: `${NODE_SETUP}head = Node("p", Node("q", Node("r")))\nonto = Node("z")\n`,
        call: "reverse_onto(head, onto)",
        lines: "all",
        steps: [
          {
            line: 2,
            caption:
              "`prev` starts on `onto`, the z node, so the turned nodes will hang in front of it.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n4",
                  },
                  {
                    name: "curr",
                    node: null,
                  },
                  {
                    name: "nxt",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`curr` starts on p, the first node to turn.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n4",
                  },
                  {
                    name: "curr",
                    node: "n1",
                  },
                  {
                    name: "nxt",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`curr` is a node, so the loop runs.",
            result: {
              expr: "curr is not None",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n4",
                  },
                  {
                    name: "curr",
                    node: "n1",
                  },
                  {
                    name: "nxt",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Save `nxt` on q: once p's arrow turns, it is the only way on.",
            ask: {
              kind: "choice",
              prompt: "Which node does `nxt` point at?",
              options: ["p", "q", "r", "None"],
              answer: "q",
              check: {
                expr: "nxt.val",
                expected: "'q'",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n4",
                  },
                  {
                    name: "curr",
                    node: "n1",
                  },
                  {
                    name: "nxt",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Turn p's arrow round to point at z.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n4",
                  },
                  {
                    name: "curr",
                    node: "n1",
                  },
                  {
                    name: "nxt",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Move `prev` onto p.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n1",
                  },
                  {
                    name: "curr",
                    node: "n1",
                  },
                  {
                    name: "nxt",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Move `curr` onto q, through the saved `nxt`.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n1",
                  },
                  {
                    name: "curr",
                    node: "n2",
                  },
                  {
                    name: "nxt",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "q is a node, so the loop runs again.",
            result: {
              expr: "curr is not None",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n1",
                  },
                  {
                    name: "curr",
                    node: "n2",
                  },
                  {
                    name: "nxt",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Save `nxt` on r.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n1",
                  },
                  {
                    name: "curr",
                    node: "n2",
                  },
                  {
                    name: "nxt",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Turn q's arrow back to p.",
            ask: {
              kind: "value",
              prompt: "Which value does `curr.next` hold once this line runs?",
              answer: "p",
              check: {
                expr: "curr.next.val",
                expected: "'p'",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n1",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n1",
                  },
                  {
                    name: "curr",
                    node: "n2",
                  },
                  {
                    name: "nxt",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Move `prev` onto q.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n1",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n2",
                  },
                  {
                    name: "curr",
                    node: "n2",
                  },
                  {
                    name: "nxt",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Move `curr` onto r.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n1",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n2",
                  },
                  {
                    name: "curr",
                    node: "n3",
                  },
                  {
                    name: "nxt",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "r is a node, so the loop runs a third time.",
            result: {
              expr: "curr is not None",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n1",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n2",
                  },
                  {
                    name: "curr",
                    node: "n3",
                  },
                  {
                    name: "nxt",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Save `nxt`: r is the last node, so `nxt` is `None`.",
            ask: {
              kind: "choice",
              prompt: "What does `nxt` hold now?",
              options: ["q", "z", "None"],
              answer: "None",
              check: {
                expr: "nxt",
                expected: "None",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n1",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: null,
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n2",
                  },
                  {
                    name: "curr",
                    node: "n3",
                  },
                  {
                    name: "nxt",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Turn r's arrow back to q.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n1",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: "n2",
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n2",
                  },
                  {
                    name: "curr",
                    node: "n3",
                  },
                  {
                    name: "nxt",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Move `prev` onto r.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n1",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: "n2",
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n3",
                  },
                  {
                    name: "curr",
                    node: "n3",
                  },
                  {
                    name: "nxt",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Move `curr` to `None`: every arrow has turned.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n1",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: "n2",
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n3",
                  },
                  {
                    name: "curr",
                    node: null,
                  },
                  {
                    name: "nxt",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`curr` is `None`, so the loop ends.",
            result: {
              expr: "curr is not None",
              value: false,
            },
            ask: {
              kind: "choice",
              prompt: "Which pointer holds the new first node?",
              options: ["head", "prev", "curr", "nxt"],
              answer: "prev",
              check: {
                expr: "prev.val",
                expected: "'r'",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n1",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: "n2",
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n3",
                  },
                  {
                    name: "curr",
                    node: null,
                  },
                  {
                    name: "nxt",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Return `prev`: r, q, p, z. `head` still names p, which is now third.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "p",
                    next: "n4",
                  },
                  {
                    id: "n2",
                    value: "q",
                    next: "n1",
                  },
                  {
                    id: "n3",
                    value: "r",
                    next: "n2",
                  },
                  {
                    id: "n4",
                    value: "z",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "prev",
                    node: "n3",
                  },
                  {
                    name: "curr",
                    node: null,
                  },
                  {
                    name: "nxt",
                    node: null,
                  },
                ],
              },
            ],
            returns: "<Node object>",
          },
        ],
      },
      {
        id: "B",
        label: "drop the even values from 4, 1, 6, 2, 7",
        program: "drop-even",
        setup: `${NODE_SETUP}head = Node(4, Node(1, Node(6, Node(2, Node(7)))))\n`,
        call: "drop_even(head)",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Make a dummy node in front of the 4.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 6,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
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
            caption: "`node` starts on the dummy.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 6,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n6",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "The dummy has a next node, so the loop runs.",
            result: {
              expr: "node.next is not None",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 6,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n6",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "The next node holds 4, which is even.",
            result: {
              expr: "node.next.val % 2 == 0",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 6,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n6",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Point the dummy past the 4, at the 1. `node` stays on the dummy.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 6,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n6",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "The dummy has a next node again: the 1.",
            result: {
              expr: "node.next is not None",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 6,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n6",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "The next node holds 1, which is odd.",
            result: {
              expr: "node.next.val % 2 == 0",
              value: false,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 6,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n6",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Step `node` onto the 1.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 6,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "The 1 has a next node, so the loop runs.",
            result: {
              expr: "node.next is not None",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 6,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "The next node holds 6, which is even.",
            result: {
              expr: "node.next.val % 2 == 0",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 6,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Point the 1 past the 6, at the 2. `node` stays on the 1.",
            ask: {
              kind: "value",
              prompt: "Which value does `node.next` hold once this line runs?",
              answer: "2",
              check: {
                expr: "node.next.val",
                expected: "2",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "The 1 still has a next node: the 2, which nobody has tested yet.",
            result: {
              expr: "node.next is not None",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "2 is even as well.",
            result: {
              expr: "node.next.val % 2 == 0",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 2,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Point the 1 past it, at the 7.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "The 1 has a next node: the 7.",
            result: {
              expr: "node.next is not None",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "7 is odd.",
            result: {
              expr: "node.next.val % 2 == 0",
              value: false,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Step `node` onto the 7.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "The 7 has no next node, so the loop ends.",
            result: {
              expr: "node.next is not None",
              value: false,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption:
              "Return `dummy.next`, the 1. `head` still names the 4, which points at the 1 but is no longer in the list.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 4,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 1,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 7,
                    next: null,
                  },
                  {
                    id: "n6",
                    value: "dummy",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "dummy",
                    node: "n6",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
            ],
            returns: "<Node object>",
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 206,
      title: "Reverse Linked List",
      url: "https://leetcode.com/problems/reverse-linked-list/",
      difficulty: "easy",
      lists: ["NC"],
      reason: "The three-pointer loop that flips each arrow.",
    },
    {
      order: 2,
      number: 21,
      title: "Merge Two Sorted Lists",
      url: "https://leetcode.com/problems/merge-two-sorted-lists/",
      difficulty: "easy",
      lists: ["NC", "TI"],
      reason: "A dummy head and a tail pointer that builds a new list.",
    },
    {
      order: 3,
      number: 2,
      title: "Add Two Numbers",
      url: "https://leetcode.com/problems/add-two-numbers/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Building with a tail pointer while carrying state from node to node.",
    },
  ],

  exercises: [
    {
      id: "delete-value",
      kind: "code",
      title: "delete_value(head, x)",
      subskills: ["dummy-head", "delete"],
      statement: [
        "A library keeps the reservations for one book as a singly linked list of member numbers, in the order they were made. When a member leaves, every reservation they hold has to go.",
        "Write `delete_value(head, x)`, which removes every node holding `x` and returns the first node of what is left. Put a dummy node in front of the list so that the first node needs no special case. Change the list in place: do not build new nodes for the members who stay.",
        "`Node`, `build` and `values` are given.",
      ],
      starter: withNodes(py`
        def delete_value(head, x):
            pass
      `),
      tests: [
        { call: "values(delete_value(build([5, 3, 5, 5, 8, 5]), 5))", expected: "[3, 8]" },
        { call: "values(delete_value(build([1, 2]), 9))", expected: "[1, 2]" },
        { call: "values(delete_value(build([7, 7, 7]), 7))", expected: "[]" },
        { call: "delete_value(None, 1)", expected: "None" },
        { call: "values(delete_value(build([2, 6, 6]), 6))", expected: "[2]" },
        {
          setup: "h = build([4, 2, 9])\nb = h.next.next",
          call: "delete_value(h, 2) is h and h.next is b",
          expected: "True",
        },
      ],
      reference: withNodes(py`
        def delete_value(head, x):
            dummy = Node(None, head)
            node = dummy
            while node.next:
                if node.next.val == x:
                    node.next = node.next.next
                else:
                    node = node.next
            return dummy.next
      `),
      wrong: [
        {
          why: "Starts at the head and only ever tests `node.next`, so a match in the first node is never removed.",
          code: withNodes(py`
            def delete_value(head, x):
                node = head
                while node and node.next:
                    if node.next.val == x:
                        node.next = node.next.next
                    else:
                        node = node.next
                return head
          `),
        },
        {
          why: "Steps forward after every unlink, so the second of two matches in a row is never tested.",
          code: withNodes(py`
            def delete_value(head, x):
                dummy = Node(None, head)
                node = dummy
                while node and node.next:
                    if node.next.val == x:
                        node.next = node.next.next
                    node = node.next
                return dummy.next
          `),
        },
        {
          why: "Returns the old head, which may be a removed node that still points into the list.",
          code: withNodes(py`
            def delete_value(head, x):
                dummy = Node(None, head)
                node = dummy
                while node.next:
                    if node.next.val == x:
                        node.next = node.next.next
                    else:
                        node = node.next
                return head
          `),
        },
        {
          why: "Builds a new list of copies, so the caller's nodes are not the ones returned.",
          code: withNodes(py`
            def delete_value(head, x):
                return build([v for v in values(head) if v != x])
          `),
        },
      ],
    },
    {
      id: "turn-around-loop",
      kind: "code",
      title: "turn_around(train) with a loop",
      subskills: ["reverse"],
      statement: [
        "A train is a chain of `Car` objects. Each car knows only the car behind it, `behind`, and the `Train` keeps references to its `front` and `back` cars. At the end of the line the train sets off the other way, so its last car leads.",
        "Write `turn_around(train)` with a loop. It changes the `behind` references in place so that the cars run in the reverse order, then updates `train.front` and `train.back`. It returns nothing.",
        "`Car`, `Train`, `make_train(labels)` and `codes(train)` are given.",
      ],
      starter: withTrain(py`
        def turn_around(train):
            pass
      `),
      tests: [
        {
          setup: 't = make_train(["A", "B", "C"])\nturn_around(t)',
          call: "(codes(t), t.front.code, t.back.code, t.back.behind)",
          expected: "(['C', 'B', 'A'], 'C', 'A', None)",
        },
        {
          setup: "t = make_train([])\nturn_around(t)",
          call: "(t.front, t.back)",
          expected: "(None, None)",
        },
        {
          setup: 't = make_train(["X"])\nturn_around(t)',
          call: "(codes(t), t.front is t.back)",
          expected: "(['X'], True)",
        },
        {
          setup: 't = make_train(["P", "Q"])\np = t.front\nq = t.back\nr = turn_around(t)',
          call: "r is None and t.front is q and q.behind is p and p.behind is None",
          expected: "True",
        },
        {
          setup: 't = make_train(["A", "B", "C", "D"])\nturn_around(t)\nturn_around(t)',
          call: "codes(t)",
          expected: "['A', 'B', 'C', 'D']",
        },
      ],
      reference: withTrain(py`
        def turn_around(train):
            prev = None
            car = train.front
            while car:
                nxt = car.behind
                car.behind = prev
                prev = car
                car = nxt
            train.front, train.back = train.back, train.front
      `),
      wrong: [
        {
          why: "Turns every car round but never updates `front` and `back`, so the train is read from the old front, which now has nothing behind it.",
          code: withTrain(py`
            def turn_around(train):
                prev = None
                car = train.front
                while car:
                    nxt = car.behind
                    car.behind = prev
                    prev = car
                    car = nxt
          `),
        },
        {
          why: "Overwrites `car.behind` before saving it, so the loop stops after the first car and the rest of the train is lost.",
          code: withTrain(py`
            def turn_around(train):
                prev = None
                car = train.front
                while car:
                    car.behind = prev
                    prev = car
                    car = car.behind
                train.front, train.back = train.back, train.front
          `),
        },
        {
          why: "Swaps `front` and `back` but leaves every `behind` reference as it was, so the new front has nothing behind it.",
          code: withTrain(py`
            def turn_around(train):
                train.front, train.back = train.back, train.front
          `),
        },
      ],
    },
    {
      id: "turn-around-recursive",
      kind: "code",
      title: "turn_around(train) without a loop",
      subskills: ["reverse"],
      statement: [
        "A train is a chain of `Car` objects. Each car knows only the car behind it, `behind`, and the `Train` keeps references to its `front` and `back` cars. Write `turn_around(train)` without a loop: `for` and `while` are not allowed. It changes the `behind` references in place so that the cars run in the reverse order, then updates `train.front` and `train.back`. It returns nothing.",
        "A function may call itself on a smaller input; that is recursion, taught fully in Platinum. Write a helper that turns round the cars from a given car to the back and returns the new front car. A car with nothing behind it is already turned. Otherwise turn round everything behind it first, then hang this car behind the car that used to follow it, and make sure this car now has nothing behind it.",
        "`Car` and `Train` are given.",
      ],
      starter: `${TRAIN}\n\n${py`
        def turn_around(train):
            pass
      `}`,
      forbidden: ["for", "while"],
      tests: [
        {
          setup: trainTest('t = make_train(["A", "B", "C"])\nturn_around(t)'),
          call: "(codes(t), t.front.code, t.back.code, t.back.behind)",
          expected: "(['C', 'B', 'A'], 'C', 'A', None)",
        },
        {
          setup: trainTest("t = make_train([])\nturn_around(t)"),
          call: "(t.front, t.back)",
          expected: "(None, None)",
        },
        {
          setup: trainTest('t = make_train(["X"])\nturn_around(t)'),
          call: "(codes(t), t.front is t.back)",
          expected: "(['X'], True)",
        },
        {
          setup: trainTest(
            't = make_train(["P", "Q"])\np = t.front\nq = t.back\nr = turn_around(t)',
          ),
          call: "r is None and t.front is q and q.behind is p and p.behind is None",
          expected: "True",
        },
        {
          setup: trainTest('t = make_train(["A", "B", "C", "D", "E"])\nturn_around(t)'),
          call: "codes(t)",
          expected: "['E', 'D', 'C', 'B', 'A']",
        },
      ],
      reference: `${TRAIN}\n\n${py`
        def flip(car):
            if car is None or car.behind is None:
                return car
            new_front = flip(car.behind)
            car.behind.behind = car
            car.behind = None
            return new_front


        def turn_around(train):
            old_front = train.front
            train.front = flip(train.front)
            train.back = old_front
      `}`,
      wrong: [
        {
          why: "Returns the car it was given instead of the front found by the deeper call, so the train is read from the old front.",
          code: `${TRAIN}\n\n${py`
            def flip(car):
                if car is None or car.behind is None:
                    return car
                flip(car.behind)
                car.behind.behind = car
                car.behind = None
                return car


            def turn_around(train):
                old_front = train.front
                train.front = flip(train.front)
                train.back = old_front
          `}`,
        },
        {
          why: "Turns the cars round but forgets `train.back`, which still names the car that now leads.",
          code: `${TRAIN}\n\n${py`
            def flip(car):
                if car is None or car.behind is None:
                    return car
                new_front = flip(car.behind)
                car.behind.behind = car
                car.behind = None
                return new_front


            def turn_around(train):
                train.front = flip(train.front)
          `}`,
        },
        {
          why: "Uses a loop, which the task rules out.",
          code: `${TRAIN}\n\n${py`
            def turn_around(train):
                prev = None
                car = train.front
                while car:
                    nxt = car.behind
                    car.behind = prev
                    prev = car
                    car = nxt
                train.front, train.back = train.back, train.front
          `}`,
        },
      ],
    },
  ],

  defence: [
    '"What is `node` when your loop ends, and which line would fail on an empty list?"',
    '"Where does your code change the first node, and how did you avoid a special case for it?"',
    '"Point to the line that would lose the rest of the list if it ran one line earlier."',
    '"What does this cost against a Python list, and which operation would make you switch?"',
  ],
} satisfies SubconceptInput;
