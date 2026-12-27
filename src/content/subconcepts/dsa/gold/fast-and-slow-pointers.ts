// DSA-G4.3 Fast and Slow Pointers: two references that move at different speeds, or with a fixed gap.
import { py, type SubconceptInput } from "../../../schema";

/** The node class and the helpers shared by the drills. `close_loop` points the last node back at node `i`. */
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


  def close_loop(head, i):
      last = head
      while last.next:
          last = last.next
      target = head
      for _ in range(i):
          target = target.next
      last.next = target
      return head
`;

/** `nodes.py`, imported by the multi-file drills. */
const nodesFile = { path: "nodes.py", code: NODES };

/** A code task's solution: the given helpers, then the player's function. */
const withNodes = (code: string): string => `${NODES}\n\n${code}`;

/** The node class, built in each preset's `setup` so the code pane shows only the function. */
const NODE_SETUP = py`
  class Node:
      def __init__(self, val, next=None):
          self.val = val
          self.next = next


  def chain(values, back_to=None):
      head = None
      for v in reversed(values):
          head = Node(v, head)
      if back_to is not None:
          last = head
          while last.next:
              last = last.next
          target = head
          for _ in range(back_to):
              target = target.next
          last.next = target
      return head
`;

export default {
  id: "dsa.linked-lists.fast-and-slow-pointers",
  code: "DSA-G4.3",
  track: "dsa",
  tier: "gold",
  subtier: 3,
  pattern: "Linked Lists",
  name: "Fast and Slow Pointers",
  summary:
    "Walk a linked list with two references that move at different speeds or keep a fixed gap, to find the middle, a node counted from the end, or a cycle, in one pass and O(1) extra space.",
  buildsOn: [
    "dsa.linked-lists.traversal-and-deletion",
    "dsa.arrays.hash-tracking",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: [],

  triggers: ["cycle", "middle of the list", "n-th from the end", "reorder the list"],

  primer: {
    body: [
      {
        kind: "text",
        text: "A linked list cannot be indexed, so questions about position are answered by walking. Two references walking at different speeds turn one walk into a measurement. If `fast` takes two steps for each step of `slow`, then when `fast` runs out of list, `slow` has covered half of it.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          slow = fast = head
          while fast and fast.next:
              slow = slow.next
              fast = fast.next.next
        `,
      },
      {
        kind: "text",
        text: "The loop condition decides which middle you get when the length is even. Trace both conditions on four nodes before you trust either, and check what each does with an empty list.",
      },
      {
        kind: "text",
        text: "If the list has a cycle, `fast` never runs out. Once both references are inside the cycle, `fast` closes in on `slow` every turn until they land on the same node. A set of visited nodes finds a cycle too, at the price of memory for every node.",
      },
      {
        kind: "text",
        text: "For a node counted from the end, move one reference ahead first, then move both one step at a time. The gap between them never changes, so when the leader falls off the end, the follower is that gap from the end. Decide in advance whether the leader stops on the last node or on `None`.",
      },
      {
        kind: "text",
        text: "Harder list problems are chains of these steps: find the middle, cut the list there, reverse the back half with the three-pointer loop, then walk the two halves together.",
      },
    ],
    links: [
      {
        title: "Linked List Cycle",
        url: "https://www.hellointerview.com/learn/code/linked-list/linked-list-cycle",
      },
      {
        title: "Palindrome Linked List",
        url: "https://www.hellointerview.com/learn/code/linked-list/palindrome-linked-list",
      },
      {
        title: "Remove Nth Node From End of List",
        url: "https://www.hellointerview.com/learn/code/linked-list/remove-nth-node-from-end-of-list",
      },
      {
        title: "Reorder List",
        url: "https://www.hellointerview.com/learn/code/linked-list/reorder-list",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "two-speeds",
        title: "Two speeds",
        statement:
          "Move one pointer two steps and the other one step, and state where the slow one is when the fast one finishes.",
        opening:
          '"A list has 21 nodes. `fast` moves two and `slow` moves one while `fast and fast.next` holds. Which node is `slow` on when the loop stops? And with 22 nodes?"',
        level4:
          '"With 21 nodes `fast` lands on the last node after ten turns and stops, so `slow` is on the 11th node, the exact middle. With 22 nodes `fast` steps off the end after eleven turns, so `slow` is on the 12th node, the second of the two middles. If I want the first middle I loop while `fast.next and fast.next.next`, which needs a separate check for an empty list. Either way it is one pass, O(n) time and O(1) space; counting the length first and walking again also works but takes two passes."',
        belowLevel4:
          'The player says "the middle" without saying which one for an even length, or cannot say how the loop condition changes it.',
        followUps: [
          {
            when: "The player gives the same node for both lengths.",
            ask: '"Where is `fast` on the last turn with 22 nodes, and is `fast.next` then a node or `None`?"',
          },
        ],
      },
      {
        id: "must-meet",
        title: "Why they meet",
        statement: "Explain why the two pointers must meet if there is a cycle.",
        opening:
          '"A list runs into a loop of 23 nodes. Why can `fast` never jump over `slow` inside the loop?"',
        level4:
          '"Once both are in the loop, count how many steps `fast` is behind `slow` along the arrows. Each turn `slow` moves one and `fast` moves two, so that distance drops by exactly one. Whatever it starts at, it is below 23 and counts down by one to 0, and 0 means the same node; a drop of one can never skip past 0. So they meet before `slow` finishes one lap of the loop, and the whole run is O(n). Without a cycle `fast` reaches `None` and the loop ends instead."',
        belowLevel4:
          'The player says "fast catches up eventually" without the gap shrinking by one, or thinks fast can jump over slow.',
        followUps: [
          {
            when: "The player suggests `fast` move three steps for a quicker answer.",
            ask: '"Then the gap drops by two each turn. Starting from an odd gap in a loop of even length, does it ever hit 0?"',
          },
        ],
      },
      {
        id: "fixed-gap",
        title: "Fixed gap",
        statement: "Create a fixed gap between two pointers to find a node counted from the end.",
        opening:
          '"Find the 6th node from the end of a list you may walk only once. Where do the two pointers start, and when do you stop?"',
        level4:
          '"Both start at the head. I move `lead` six steps on its own, then move both one step at a time until `lead` is `None`. The gap stays six, so `trail` is then six nodes from the end. If `lead` hits `None` during the first six steps, the list is shorter than six and I report that. To delete that node I would want `trail` one node earlier, so I start both on a dummy. One pass, O(n) time and O(1) space; counting the length first takes two passes."',
        belowLevel4:
          "The player's gap is off by one, or they walk the list twice without saying why one pass matters.",
      },
      {
        id: "chain-steps",
        title: "Chain known steps",
        statement:
          "Break a multi-step list problem into known steps: find the middle, reverse the second half, then compare or interleave.",
        opening:
          '"A list holds 30 readings. Pair the first with the last, the second with the second-last, and so on, and report the largest pair sum, with O(1) extra memory. Name each step and what it hands to the next."',
        level4:
          '"First the middle, with fast and slow: with `while fast and fast.next`, `slow` stops on the 16th node, the first node of the back half. Then I reverse the back half from there with `prev`, `curr` and `nxt`, which returns its new first node, the old 30th. Then I walk both halves together, adding each pair and keeping the largest sum, until the back half runs out after 15 pairs. That is three O(n) passes and O(1) space. Copying the values into a Python list and pairing index i with n - 1 - i is simpler but O(n) space. If the caller needs the list back, I reverse the back half again; the 15th node still points at the 16th, so it hangs back on."',
        belowLevel4:
          "The player can do each step alone but cannot say which node one step hands to the next, or reaches for a Python list first.",
      },
      {
        id: "cut-middle",
        title: "Cut at the middle",
        statement: "Cut the list at the middle so that no cycle is left behind.",
        opening:
          '"A list holds 1 to 10. You find the middle, reverse the back half and interleave the halves to get 1, 10, 2, 9 and so on, but you never cut after the middle. What does a walk from the head do?"',
        level4:
          "\"It never ends. The front half's last node still points at the old first node of the back half, which the reversal made the back half's last node. When the interleave reaches it, it hooks that node into a chain that already leads to it, so the end of the list becomes a loop. With `slow` stopping on the 5, the walk prints 1, 10, 2, 9, 3, 8, 4, 7, 5, 6 and then 6 for ever, because the 6 ends up pointing at itself. The cut is one line, `slow.next = None`, right after finding the middle and before anything is rewired; every later step relies on each half ending in `None`.\"",
        belowLevel4:
          "The player does not see that the front half's last arrow still leads into the back half.",
      },
      {
        id: "against-set",
        title: "Against a seen set",
        statement:
          "Compare with storing visited nodes in a set: same time, O(1) space instead of O(n).",
        opening:
          '"A list may hold 50 million nodes and may loop. A set of visited nodes or two pointers?"',
        level4:
          '"Both are O(n) time. The set holds a reference to every node it has passed, so up to 50 million entries, O(n) space; the two pointers hold two references, O(1). I would use the pointers here. The set wins when I also need to know which node is the first repeat, or when the structure is not a single chain, and nodes can go in a set because Python hashes an object by its identity unless the class changes that."',
        belowLevel4:
          "The player says the pointers are faster, or does not know why the set costs O(n) memory.",
      },
    ],
  },

  drills: [
    {
      id: "gap-closes",
      type: "trace",
      title: "chase on a list with a loop",
      subskills: ["must-meet", "two-speeds"],
      prompt: [
        "`nodes.py` holds `Node`, `build(values)`, `values(head)` and `close_loop(head, i)`, which points the last node back at node `i`, counting from 0. `ahead(a, b)` counts the steps from `b` forwards to `a`.",
        "Trace `main.py` by hand and answer each question.",
      ],
      tag: "trace:multi-file",
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import build, close_loop

            def ahead(a, b):
                for hops in range(50):
                    if b is a:
                        return hops
                    b = b.next
                return None

            def chase(head):
                slow = fast = head
                turns = 0
                while fast and fast.next:
                    slow = slow.next
                    fast = fast.next.next
                    turns += 1
                    if slow is fast:
                        return turns
                return -1

            ring = close_loop(build([1, 2, 3, 4, 5, 6, 7]), 2)
            print(chase(ring))
            print(chase(build([1, 2, 3, 4, 5, 6, 7])))
          `,
        },
      ],
      checkpoints: [
        {
          question:
            "In the first call, what are `slow.val` and `fast.val` after each turn, at line 17?",
          answer: "(2, 3), (3, 5), (4, 7), (5, 4), (6, 6).",
          check: {
            kind: "value",
            expr: "(slow.val, fast.val)",
            expected: "[(2, 3), (3, 5), (4, 7), (5, 4), (6, 6)]",
            at: { line: 17, hit: "all", when: "ring is head" },
          },
        },
        {
          question:
            "From turn 2, both are inside the loop 3, 4, 5, 6, 7. What is `ahead(slow, fast)`, the steps from `fast` forwards to `slow`, after each of turns 2 to 5?",
          answer: "3, 2, 1, 0: the gap drops by exactly one per turn, so it cannot skip past 0.",
          check: {
            kind: "value",
            expr: "ahead(slow, fast)",
            expected: "[3, 2, 1, 0]",
            at: { line: 17, hit: "all", when: "ring is head and turns >= 2" },
          },
        },
        {
          question: "What is printed?",
          answer: "`5`, then `-1`.",
          check: { kind: "stdout", expected: "5\n-1\n" },
        },
        {
          question: "How many times does line 15, `fast = fast.next.next`, run in the second call?",
          answer:
            "3: after three turns `fast` is on the 7, whose `next` is `None`, so the loop stops.",
          check: { kind: "runs", line: 15, when: "ring is not head", expected: 3 },
        },
        {
          question: "Which value is `slow` on when the second call's loop stops?",
          answer: "4, on the middle of seven nodes.",
          check: {
            kind: "value",
            expr: "slow.val",
            expected: "4",
            at: { line: 19, when: "ring is not head" },
          },
        },
        {
          question:
            "Why can `fast` not overtake `slow` without landing on it, and what bounds the number of turns?",
          answer:
            "Inside the loop the gap shrinks by one each turn, and a gap that shrinks by one must pass through 0. It starts smaller than the loop's length, so they meet before `slow` completes one lap: the run is O(n).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "which-middle",
      type: "predict",
      title: "Two loop conditions, two middles",
      subskills: ["two-speeds"],
      prompt: [
        "`nodes.py` holds `Node`, `build(values)` and `values(head)`.",
        "Give the output without running the code.",
      ],
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import build

            def mid_a(head):
                slow = fast = head
                while fast and fast.next:
                    slow = slow.next
                    fast = fast.next.next
                return slow.val

            def mid_b(head):
                slow = fast = head
                while fast.next and fast.next.next:
                    slow = slow.next
                    fast = fast.next.next
                return slow.val

            six = build([10, 20, 30, 40, 50, 60])
            five = build([10, 20, 30, 40, 50])
            print(mid_a(six), mid_b(six))
            print(mid_a(five), mid_b(five))
            print(mid_a(build([10])), mid_b(build([10])))
            print(mid_b(None))
          `,
        },
      ],
      expected: { kind: "raises", exception: "AttributeError", stdout: "40 30\n30 30\n10 10\n" },
      explanation: [
        "With six nodes `mid_a` runs three turns and stops when `fast` falls off the end, so `slow` is on 40, the second middle. `mid_b` stops when `fast` is on 50, whose `next.next` is `None`, so `slow` is on 30, the first middle.",
        "With an odd length the two agree.",
        "`mid_b` reads `fast.next` before checking `fast`, so an empty list raises `AttributeError`. `mid_a` would also fail on `None`, but at `slow.val`, after the loop.",
      ],
    },
    {
      id: "split-off",
      type: "implement",
      title: "split_off(head)",
      subskills: ["two-speeds", "cut-middle"],
      prompt: [
        "A card dealer splits a deck, stored as a linked list, into a front half and a back half. With an odd number of cards the extra card stays in the front half.",
        "`split_off(head)` must cut the list after the front half and return the first node of the back half, or `None` for an empty list or a single card. The cut is written for you. Write the lines before it that put `slow` on the last node of the front half, in one pass, without counting the nodes first: `len` is not allowed.",
        "`Node`, `build` and `values` are given.",
      ],
      starter: withNodes(py`
        def split_off(head):
            if head is None:
                return None
            slow = head
            second = slow.next
            slow.next = None
            return second
      `),
      tests: [
        {
          setup: "h = build([1, 2, 3, 4, 5])\ns = split_off(h)",
          call: "(values(h), values(s))",
          expected: "([1, 2, 3], [4, 5])",
        },
        {
          setup: "h = build([1, 2, 3, 4])\ns = split_off(h)",
          call: "(values(h), values(s))",
          expected: "([1, 2], [3, 4])",
        },
        {
          setup: "h = build([7, 8])\ns = split_off(h)",
          call: "(values(h), values(s))",
          expected: "([7], [8])",
        },
        {
          setup: "h = build([7])\ns = split_off(h)",
          call: "(values(h), s)",
          expected: "([7], None)",
        },
        { call: "split_off(None)", expected: "None" },
        {
          setup: "h = build(list(range(10)))\ns = split_off(h)",
          call: "(values(h), values(s))",
          expected: "([0, 1, 2, 3, 4], [5, 6, 7, 8, 9])",
        },
      ],
      reference: withNodes(py`
        def split_off(head):
            if head is None:
                return None
            slow = head
            fast = head.next
            while fast and fast.next:
                slow = slow.next
                fast = fast.next.next
            second = slow.next
            slow.next = None
            return second
      `),
      alsoAccepted: [
        withNodes(py`
          def split_off(head):
              if head is None:
                  return None
              slow = fast = head
              while fast.next and fast.next.next:
                  slow = slow.next
                  fast = fast.next.next
              second = slow.next
              slow.next = None
              return second
        `),
      ],
      wrong: [
        {
          why: "Starts `fast` on the head with `while fast and fast.next`, which stops `slow` on the second middle, so an even deck gets one card too many in the front.",
          code: withNodes(py`
            def split_off(head):
                if head is None:
                    return None
                slow = fast = head
                while fast and fast.next:
                    slow = slow.next
                    fast = fast.next.next
                second = slow.next
                slow.next = None
                return second
          `),
        },
        {
          why: "Counts the nodes with `len`, which the task rules out, and so walks the list twice.",
          code: withNodes(py`
            def split_off(head):
                if head is None:
                    return None
                n = len(values(head))
                slow = head
                for _ in range((n - 1) // 2):
                    slow = slow.next
                second = slow.next
                slow.next = None
                return second
          `),
        },
        {
          why: "Moves `fast` only one step per turn, so `slow` and `fast` walk together to the end and the back half is empty.",
          code: withNodes(py`
            def split_off(head):
                if head is None:
                    return None
                slow = head
                fast = head.next
                while fast and fast.next:
                    slow = slow.next
                    fast = fast.next
                second = slow.next
                slow.next = None
                return second
          `),
        },
      ],
      forbidden: ["len"],
    },
    {
      id: "last-k",
      type: "trace",
      title: "all_but_last with a fixed gap",
      subskills: ["fixed-gap"],
      prompt: [
        "A video editor trims the closing frames of a clip. `all_but_last(head, k)` returns the values of every node except the last `k`, or `[]` if the list has no more than `k` nodes, in one walk. `nodes.py` holds `Node`, `build(values)` and `values(head)`.",
        "Trace `main.py` by hand and answer each question.",
      ],
      tag: "trace:multi-file",
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import build, values

            def all_but_last(head, k):
                lead = trail = head
                for _ in range(k):
                    if lead is None:
                        return []
                    lead = lead.next
                kept = []
                while lead:
                    kept.append(trail.val)
                    lead = lead.next
                    trail = trail.next
                return kept

            print(all_but_last(build([3, 1, 4, 1, 5, 9, 2, 6]), 3))
            print(all_but_last(build([3, 1, 4]), 3))
            print(all_but_last(build([3, 1, 4]), 5))
          `,
        },
      ],
      checkpoints: [
        {
          question:
            "In the first call, which value is `lead` on when the `while` loop is first reached?",
          answer: "The second 1, at index 3: three steps from the head.",
          check: {
            kind: "value",
            expr: "lead.val",
            expected: "1",
            accept: ["'second 1'"],
            at: { line: 10, hit: 1 },
          },
        },
        {
          question: "How many times does line 11, `kept.append(trail.val)`, run in the first call?",
          answer: "5: `lead` has 5 nodes left to pass, and `trail` keeps one value for each.",
          check: { kind: "runs", line: 11, when: "k == 3 and len(values(head)) == 8", expected: 5 },
        },
        {
          question: "What is printed?",
          answer: "`[3, 1, 4, 1, 5]`, `[]` and `[]`.",
          check: { kind: "stdout", expected: "[3, 1, 4, 1, 5]\n[]\n[]\n" },
        },
        {
          question:
            "In the second call `k` equals the length. Where is `lead` when the `for` loop ends?",
          answer:
            "`None`: it took three steps from the head of a three-node list, so the `while` loop does not run and nothing is kept.",
          check: {
            kind: "value",
            expr: "lead",
            expected: "None",
            at: { line: 10, when: "k == 3 and len(values(head)) == 3" },
          },
        },
        {
          question:
            "In the third call, on which turn of the `for` loop does the function return? Count from 1.",
          answer: "The fourth, at line 7: `lead` became `None` after three steps.",
          check: {
            kind: "value",
            expr: "_ + 1",
            expected: "4",
            accept: ["(7, 4)", "'4th'", "'4th turn'", "'fourth'", "'fourth turn'"],
            at: { line: 7 },
          },
        },
        {
          question:
            "What stays the same throughout the `while` loop, and why does that give the answer?",
          answer:
            "`lead` is always exactly `k` nodes ahead of `trail`. So `trail` keeps a value only while at least `k` nodes follow it, and the loop stops just as `trail` reaches the first of the last `k`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "gap-off-by-one",
      type: "predict",
      title: "from_end stops one short",
      subskills: ["fixed-gap"],
      prompt: [
        "`from_end(head, k)` should return the value `k` nodes from the end, where `k = 1` is the last node. `nodes.py` holds `Node`, `build(values)` and `values(head)`.",
        "Give the output without running the code.",
      ],
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import build

            def from_end(head, k):
                lead = trail = head
                for _ in range(k):
                    lead = lead.next
                while lead.next:
                    lead = lead.next
                    trail = trail.next
                return trail.val

            print(from_end(build([7, 8, 9, 10]), 1))
            print(from_end(build([7, 8, 9, 10]), 4))
          `,
        },
      ],
      expected: { kind: "raises", exception: "AttributeError", stdout: "9\n" },
      explanation: [
        "The gap is `k`, so `trail` is `k` nodes from the end when `lead` is `None`. Stopping when `lead` is on the last node leaves `trail` one node too early: 9 instead of 10.",
        "With `k = 4` the `for` loop walks `lead` off the end, and `lead.next` on `None` raises `AttributeError`.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints `10` and then `7`.",
          line: 7,
          replacement: "while lead:",
          expected: { kind: "prints", stdout: "10\n7\n" },
        },
      ],
    },
    {
      id: "reads-same",
      type: "trace",
      title: "reads_same from three steps",
      subskills: ["chain-steps"],
      prompt: [
        "`steps.py` holds two known steps: `middle(head)` and `backwards(head)`, which reverses a list and returns its new first node. `main.py` chains them to test whether a word reads the same both ways in O(1) extra space.",
        "Trace `main.py` by hand and answer each question.",
      ],
      tag: "trace:multi-file",
      program: [
        nodesFile,
        {
          path: "steps.py",
          code: py`
            def middle(head):
                slow = fast = head
                while fast and fast.next:
                    slow = slow.next
                    fast = fast.next.next
                return slow

            def backwards(head):
                prev = None
                while head:
                    nxt = head.next
                    head.next = prev
                    prev = head
                    head = nxt
                return prev
          `,
        },
        {
          path: "main.py",
          code: py`
            from nodes import build, values
            from steps import middle, backwards

            def reads_same(head):
                back = backwards(middle(head))
                a, b = head, back
                checks = 0
                while b:
                    checks += 1
                    if a.val != b.val:
                        return False, checks
                    a, b = a.next, b.next
                return True, checks

            word = build(list("rotor"))
            print(reads_same(word))
            print(values(word))
            print(reads_same(build(list("rover"))))
            print(reads_same(build(list("deed"))))
          `,
        },
      ],
      checkpoints: [
        {
          question: "In the first call, what does `values(back)` give once line 5 has run?",
          answer:
            "`['r', 'o', 't']`: the middle is the `t`, and the back half from it is reversed.",
          check: {
            kind: "value",
            expr: "values(back)",
            expected: "['r', 'o', 't']",
            at: { line: 5, moment: "after", hit: 1 },
          },
        },
        {
          question: "What is printed?",
          answer: "`(True, 3)`, `['r', 'o', 't']`, `(False, 2)` and `(True, 2)`.",
          check: {
            kind: "stdout",
            expected: "(True, 3)\n['r', 'o', 't']\n(False, 2)\n(True, 2)\n",
          },
        },
        {
          question: "Why does `values(word)` show only three letters after the call?",
          answer:
            "Reversing the back half pointed the `t` at `None`, and the front half's `o` still points at the `t`. So the walk from `word` stops after `t`, and the caller's list is cut short.",
          check: { kind: "judged" },
        },
        {
          question: "For `deed`, how many comparisons run?",
          answer:
            "The second `e`, the second middle of four. The back half reversed is `d`, `e`, so two comparisons run.",
          check: {
            kind: "value",
            expr: "checks",
            expected: "2",
            at: { line: 13, when: "values(back) == ['d', 'e']" },
          },
        },
        {
          question: "Why does the compare loop test `b` and not `a`?",
          answer:
            "The back half is never longer than the front half. Testing `b` stops after the back half, and the front half's extra middle letter needs no partner.",
          check: { kind: "judged" },
        },
        {
          question: "Give the time and extra space, and the simpler alternative with its cost.",
          answer:
            "Three linear walks, O(n) time, O(1) extra space. Copying the values into a Python list and comparing it with its reverse is O(n) time but O(n) space.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "no-cut",
      type: "predict",
      title: "Back half to the front, uncut",
      subskills: ["cut-middle", "chain-steps"],
      prompt: [
        "`back_to_front` moves the back half of a playlist in front of the front half. `first(head, n)` reads at most `n` values, so it stops even on a list that loops. `nodes.py` holds `Node`, `build(values)` and `values(head)`.",
        "Give the output without running the code.",
      ],
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import build

            def first(head, n):
                out = []
                while head and len(out) < n:
                    out.append(head.val)
                    head = head.next
                return out

            def back_to_front(head):
                slow = fast = head
                while fast.next and fast.next.next:
                    slow = slow.next
                    fast = fast.next.next
                second = slow.next
                end = second
                while end.next:
                    end = end.next
                end.next = head
                return second

            print(first(back_to_front(build([1, 2, 3, 4, 5, 6])), 9))
          `,
        },
      ],
      expected: { kind: "prints", stdout: "[4, 5, 6, 1, 2, 3, 4, 5, 6]\n" },
      explanation: [
        "`slow` stops on the 3, so the back half starts at 4, and the 6 is pointed at the 1.",
        "Nothing cut the arrow from 3 to 4, so the walk goes 4, 5, 6, 1, 2, 3 and then back to 4: the list is now one big cycle, and only the limit in `first` stops it.",
      ],
      followUps: [
        {
          question:
            "Replace one line with one or two lines so that the program prints `[4, 5, 6, 1, 2, 3]`.",
          line: 15,
          replacement: "second = slow.next\nslow.next = None",
          expected: { kind: "prints", stdout: "[4, 5, 6, 1, 2, 3]\n" },
        },
      ],
    },
    {
      id: "set-or-speed",
      type: "trace",
      title: "A seen set against two speeds",
      subskills: ["against-set"],
      prompt: [
        "Both functions walk the same looping list. A node can go in a set because, by default, Python hashes an object by its identity. `nodes.py` holds `Node`, `build(values)`, `values(head)` and `close_loop(head, i)`.",
        "Trace `main.py` by hand and answer each question.",
      ],
      tag: "trace:multi-file",
      program: [
        nodesFile,
        {
          path: "main.py",
          code: py`
            from nodes import build, close_loop

            def loop_by_set(head):
                seen = set()
                node = head
                while node and node not in seen:
                    seen.add(node)
                    node = node.next
                return node is not None, len(seen)

            def turns_to_meet(head):
                slow = fast = head
                turns = 0
                while fast and fast.next:
                    slow = slow.next
                    fast = fast.next.next
                    turns += 1
                    if slow is fast:
                        return turns
                return None

            ring = close_loop(build([2, 4, 6, 8, 10, 12, 14, 16]), 5)
            print(loop_by_set(ring))
            print(turns_to_meet(ring))
          `,
        },
      ],
      checkpoints: [
        {
          question: "How many times does line 7, `seen.add(node)`, run?",
          answer: "8: once for every node, before the walk comes back round to the 12.",
          check: { kind: "runs", line: 7, expected: 8 },
        },
        {
          question: "Which value is `node` on when the set loop stops?",
          answer: "12, the first node met twice: the 16 points back at it.",
          check: { kind: "value", expr: "node.val", expected: "12", at: { line: 9 } },
        },
        {
          question: "What is printed?",
          answer: "`(True, 8)`, then `6`.",
          check: { kind: "stdout", expected: "(True, 8)\n6\n" },
        },
        {
          question:
            "At its peak, how many nodes does `seen` hold, and how many pointers does `turns_to_meet` move?",
          answer: "8, one per node, against 2, `slow` and `fast`, whatever the length.",
          check: { kind: "judged" },
        },
        {
          question:
            "For a list of n nodes, give each function's time and extra space, and say when you would still pick the set.",
          answer:
            "Both are O(n) time. The set is O(n) extra space, the pointers O(1). Pick the set when memory is not tight and you also want the first repeated node, which it hands you directly.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "set-or-pointers",
      type: "trigger",
      title: "Eight unlabelled statements",
      subskills: ["against-set", "fixed-gap", "chain-steps"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it. Where memory is the deciding word, say so.",
      ],
      statements: [
        {
          text: "A tram route is stored as a singly linked list of stops on a ticket machine with memory for a few references only. Say whether following the route can go round a cycle for ever.",
          answer: "Fast and slow pointers",
          subconcept: "dsa.linked-lists.fast-and-slow-pointers",
          why: '"Cycle" with memory for a few references rules out a set of visited stops, so two speeds.',
        },
        {
          text: "A slideshow is a singly linked list of slides. Jump to the slide in the middle of the list without counting the slides first.",
          answer: "Fast and slow pointers",
          subconcept: "dsa.linked-lists.fast-and-slow-pointers",
          why: '"Middle of the list" in one walk: `fast` at double speed.',
        },
        {
          text: "A print queue is a singly linked list. Report the job that is n-th from the end, reading the queue only once.",
          answer: "Fast and slow pointers",
          subconcept: "dsa.linked-lists.fast-and-slow-pointers",
          why: '"N-th from the end" in one pass is a leader `n` steps ahead of a follower.',
        },
        {
          text: "A deck is held as a singly linked list of cards. Reorder the list so that the back half comes first, back to front, followed by the front half, using no second list.",
          answer: "Fast and slow pointers, then a reversal",
          subconcept: "dsa.linked-lists.fast-and-slow-pointers",
          why: '"Reorder the list" breaks into known steps: find the middle, cut, reverse the back half, join.',
        },
        {
          text: "A web crawler on a server with plenty of memory follows links one page at a time. Stop at the first page it has seen before, and report which page it was.",
          answer: "Hash tracking",
          subconcept: "dsa.arrays.hash-tracking",
          why: '"Seen before" with memory to spare, and the repeated page is wanted: a seen set, DSA-G2.1.',
        },
        {
          text: "Orders are kept in a singly linked list, oldest first. Reverse the list in place so the newest order is served first.",
          answer: "Traversal and rewiring",
          subconcept: "dsa.linked-lists.traversal-and-deletion",
          why: '"Reverse the list" alone is the three-pointer loop of DSA-G4.1; no second pointer speed is needed.',
        },
        {
          text: "A singly linked list holds a shopping list. Remove nodes that hold an item already bought.",
          answer: "Traversal and rewiring",
          subconcept: "dsa.linked-lists.traversal-and-deletion",
          why: '"Remove nodes that" is unlinking through the node before, from a dummy head, DSA-G4.1.',
        },
        {
          text: "An editor keeps every change a user makes. Undo always takes back the most recent change first.",
          answer: "Stack",
          subconcept: "dsa.abstract-data-types.stack-and-queue-adts",
          why: '"Most recent" first is last in, first out: a stack, DSA-S3.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "list", type: "linked-list" }],
    programs: [
      {
        id: "chase",
        code: py`
          def chase(head):
              slow = fast = head
              turns = 0
              while fast and fast.next:
                  slow = slow.next
                  fast = fast.next.next
                  turns += 1
                  if slow is fast:
                      return turns
              return -1
        `,
        bind: [
          {
            type: "linked-list",
            pointers: [
              { name: "head", expr: "head" },
              { name: "slow", expr: "slow" },
              { name: "fast", expr: "fast" },
            ],
          },
        ],
      },
      {
        id: "gap",
        code: py`
          def rises(head, k):
              lead = trail = head
              for _ in range(k):
                  lead = lead.next
              out = []
              while lead:
                  out.append(lead.val - trail.val)
                  lead = lead.next
                  trail = trail.next
              return out
        `,
        bind: [
          {
            type: "linked-list",
            pointers: [
              { name: "trail", expr: "trail" },
              { name: "lead", expr: "lead" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "a to f, with f pointing back at b",
        program: "chase",
        setup: `${NODE_SETUP}head = chain(["a", "b", "c", "d", "e", "f"], back_to=1)\n`,
        call: "chase(head)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "`slow` and `fast` both start on a.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n1",
                  },
                  {
                    name: "fast",
                    node: "n1",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "No turns yet.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n1",
                  },
                  {
                    name: "fast",
                    node: "n1",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`fast` and `fast.next` are both nodes, so the loop runs.",
            result: {
              expr: "bool(fast and fast.next)",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n1",
                  },
                  {
                    name: "fast",
                    node: "n1",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`slow` moves one step, to b.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n2",
                  },
                  {
                    name: "fast",
                    node: "n1",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`fast` moves two steps, to c.",
            ask: {
              kind: "choice",
              prompt: "Where does `fast` land?",
              options: ["b", "c", "d"],
              answer: "c",
              check: {
                expr: "fast.val",
                expected: "'c'",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n2",
                  },
                  {
                    name: "fast",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "They are on different nodes.",
            result: {
              expr: "slow is fast",
              value: false,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n2",
                  },
                  {
                    name: "fast",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`fast` can still move two, so the loop runs.",
            result: {
              expr: "bool(fast and fast.next)",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n2",
                  },
                  {
                    name: "fast",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`slow` moves to c.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n3",
                  },
                  {
                    name: "fast",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`fast` moves to e. Both are now inside the loop b, c, d, e, f.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n3",
                  },
                  {
                    name: "fast",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption:
              "Different nodes. Counting along the arrows, `fast` is 3 steps behind `slow`: e, f, b, c.",
            result: {
              expr: "slow is fast",
              value: false,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n3",
                  },
                  {
                    name: "fast",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "The loop runs.",
            result: {
              expr: "bool(fast and fast.next)",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n3",
                  },
                  {
                    name: "fast",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`slow` moves to d.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n4",
                  },
                  {
                    name: "fast",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`fast` goes from e through f and round the cycle to b.",
            ask: {
              kind: "choice",
              prompt: "Where does `fast` land?",
              options: ["f", "a", "b"],
              answer: "b",
              check: {
                expr: "fast.val",
                expected: "'b'",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n4",
                  },
                  {
                    name: "fast",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Different nodes. The gap is down to 2.",
            result: {
              expr: "slow is fast",
              value: false,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n4",
                  },
                  {
                    name: "fast",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "The loop runs.",
            result: {
              expr: "bool(fast and fast.next)",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n4",
                  },
                  {
                    name: "fast",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`slow` moves to e.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n5",
                  },
                  {
                    name: "fast",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`fast` moves to d.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n5",
                  },
                  {
                    name: "fast",
                    node: "n4",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Still different. The gap is down to 1.",
            result: {
              expr: "slow is fast",
              value: false,
            },
            ask: {
              kind: "choice",
              prompt: "Is `fast.next` the node `slow` is on?",
              options: ["Yes", "No"],
              answer: "Yes",
              check: {
                expr: "fast.next is slow",
                expected: "True",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n5",
                  },
                  {
                    name: "fast",
                    node: "n4",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "The loop runs.",
            result: {
              expr: "bool(fast and fast.next)",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n5",
                  },
                  {
                    name: "fast",
                    node: "n4",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`slow` moves to f.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n6",
                  },
                  {
                    name: "fast",
                    node: "n4",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`fast` moves two, from d to f, and lands on `slow`.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n6",
                  },
                  {
                    name: "fast",
                    node: "n6",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Same node: the pointers have met.",
            result: {
              expr: "slow is fast",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n6",
                  },
                  {
                    name: "fast",
                    node: "n6",
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Return 5, the number of turns it took.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: "n2",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n6",
                  },
                  {
                    name: "fast",
                    node: "n6",
                  },
                ],
              },
            ],
            returns: 5,
          },
        ],
      },
      {
        id: "B",
        label: "a to f, no cycle",
        program: "chase",
        setup: `${NODE_SETUP}head = chain(["a", "b", "c", "d", "e", "f"])\n`,
        call: "chase(head)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "`slow` and `fast` both start on a.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n1",
                  },
                  {
                    name: "fast",
                    node: "n1",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "No turns yet.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n1",
                  },
                  {
                    name: "fast",
                    node: "n1",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`fast` and `fast.next` are both nodes, so the loop runs.",
            result: {
              expr: "bool(fast and fast.next)",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n1",
                  },
                  {
                    name: "fast",
                    node: "n1",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`slow` moves to b.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n2",
                  },
                  {
                    name: "fast",
                    node: "n1",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`fast` moves to c.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n2",
                  },
                  {
                    name: "fast",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Different nodes.",
            result: {
              expr: "slow is fast",
              value: false,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n2",
                  },
                  {
                    name: "fast",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "The loop runs.",
            result: {
              expr: "bool(fast and fast.next)",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n2",
                  },
                  {
                    name: "fast",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`slow` moves to c.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n3",
                  },
                  {
                    name: "fast",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`fast` moves to e.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n3",
                  },
                  {
                    name: "fast",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Different nodes.",
            result: {
              expr: "slow is fast",
              value: false,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n3",
                  },
                  {
                    name: "fast",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "e has a next node, f, so the loop runs.",
            result: {
              expr: "bool(fast and fast.next)",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n3",
                  },
                  {
                    name: "fast",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`slow` moves to d.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n4",
                  },
                  {
                    name: "fast",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`fast` jumps past f, off the end, to `None`.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n4",
                  },
                  {
                    name: "fast",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`None` is not `slow`.",
            result: {
              expr: "slow is fast",
              value: false,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n4",
                  },
                  {
                    name: "fast",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`fast` is `None`, so there is no cycle, and the loop ends.",
            result: {
              expr: "bool(fast and fast.next)",
              value: false,
            },
            ask: {
              kind: "choice",
              prompt: "Which node is `slow` on?",
              options: ["c", "d", "e"],
              answer: "d",
              check: {
                expr: "slow.val",
                expected: "'d'",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n4",
                  },
                  {
                    name: "fast",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Return -1. `slow` stopped on d, the second of the two middle nodes.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: "a",
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: "b",
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: "c",
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: "d",
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: "e",
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: "f",
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "slow",
                    node: "n4",
                  },
                  {
                    name: "fast",
                    node: null,
                  },
                ],
              },
            ],
            returns: -1,
          },
        ],
      },
      {
        id: "C",
        label: "rise over 2 readings of 40, 42, 47, 45, 53, 49",
        program: "gap",
        setup: `${NODE_SETUP}head = chain([40, 42, 47, 45, 53, 49])\n`,
        call: "rises(head, 2)",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "`lead` and `trail` both start on 40.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 40,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n1",
                  },
                  {
                    name: "lead",
                    node: "n1",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "First step of the head start.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 40,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n1",
                  },
                  {
                    name: "lead",
                    node: "n1",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`lead` moves to 42.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 40,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n1",
                  },
                  {
                    name: "lead",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Second step of the head start.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 40,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n1",
                  },
                  {
                    name: "lead",
                    node: "n2",
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`lead` moves to 47, two nodes ahead of `trail`.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 40,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n1",
                  },
                  {
                    name: "lead",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "The head start is done.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 40,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n1",
                  },
                  {
                    name: "lead",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Start an empty list of rises.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 40,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n1",
                  },
                  {
                    name: "lead",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`lead` is a node, so there is a pair to compare.",
            result: {
              expr: "lead is not None",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 40,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n1",
                  },
                  {
                    name: "lead",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "47 minus 40: a rise of 7.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 40,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n1",
                  },
                  {
                    name: "lead",
                    node: "n3",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`lead` moves to 45.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: 40,
                    next: "n2",
                  },
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n1",
                  },
                  {
                    name: "lead",
                    node: "n4",
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "`trail` moves to 42. The gap is still 2.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n2",
                  },
                  {
                    name: "lead",
                    node: "n4",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`lead` is a node.",
            result: {
              expr: "lead is not None",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n2",
                  },
                  {
                    name: "lead",
                    node: "n4",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "45 minus 42: a rise of 3.",
            ask: {
              kind: "value",
              prompt: "Which rise is recorded on this step?",
              answer: "3",
              check: {
                expr: "lead.val - trail.val",
                expected: "3",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n2",
                  },
                  {
                    name: "lead",
                    node: "n4",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`lead` moves to 53.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n2",
                    value: 42,
                    next: "n3",
                  },
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n2",
                  },
                  {
                    name: "lead",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "`trail` moves to 47.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n3",
                  },
                  {
                    name: "lead",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`lead` is a node.",
            result: {
              expr: "lead is not None",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n3",
                  },
                  {
                    name: "lead",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "53 minus 47: a rise of 6.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n3",
                  },
                  {
                    name: "lead",
                    node: "n5",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`lead` moves to 49, the last node.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n3",
                    value: 47,
                    next: "n4",
                  },
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n3",
                  },
                  {
                    name: "lead",
                    node: "n6",
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "`trail` moves to 45.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n4",
                  },
                  {
                    name: "lead",
                    node: "n6",
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`lead` is still a node.",
            result: {
              expr: "lead is not None",
              value: true,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n4",
                  },
                  {
                    name: "lead",
                    node: "n6",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "49 minus 45: a rise of 4.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n4",
                  },
                  {
                    name: "lead",
                    node: "n6",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`lead` steps off the end, to `None`.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n4",
                    value: 45,
                    next: "n5",
                  },
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n4",
                  },
                  {
                    name: "lead",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "`trail` moves to 53.",
            ask: {
              kind: "choice",
              prompt: "Where does `trail` land?",
              options: ["45", "53", "49"],
              answer: "53",
              check: {
                expr: "trail.val",
                expected: "53",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n5",
                  },
                  {
                    name: "lead",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`lead` is `None`, so the loop ends with `trail` two nodes from the end.",
            result: {
              expr: "lead is not None",
              value: false,
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n5",
                  },
                  {
                    name: "lead",
                    node: null,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption:
              "Return `[7, 3, 6, 4]`: one rise for each node that has a node two ahead of it.",
            returns: [7, 3, 6, 4],
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n5",
                    value: 53,
                    next: "n6",
                  },
                  {
                    id: "n6",
                    value: 49,
                    next: null,
                  },
                ],
                pointers: [
                  {
                    name: "trail",
                    node: "n5",
                  },
                  {
                    name: "lead",
                    node: null,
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
      number: 141,
      title: "Linked List Cycle",
      url: "https://leetcode.com/problems/linked-list-cycle/",
      difficulty: "easy",
      lists: ["NC", "TI"],
      reason: "Two speeds that meet if there is a cycle.",
    },
    {
      order: 2,
      number: 19,
      title: "Remove Nth Node From End of List",
      url: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A fixed gap between two pointers, plus a dummy head for the deletion.",
    },
    {
      order: 3,
      number: 143,
      title: "Reorder List",
      url: "https://leetcode.com/problems/reorder-list/",
      difficulty: "medium",
      lists: ["NC"],
      reason:
        "Find the middle, reverse the second half and interleave, which uses every linked list skill so far.",
    },
  ],

  exercises: [
    {
      id: "middle",
      kind: "code",
      title: "middle(head)",
      subskills: ["two-speeds"],
      statement: [
        "A slideshow is a singly linked list of slides, and the presenter's remote has a button that jumps to the middle slide. With an even number of slides it should jump to the first of the two middle slides.",
        "Write `middle(head)`, which returns that node, or `None` for an empty list, in one walk with two pointers. In a comment above the loop, say which node your loop condition gives for an even length and why.",
        "`Node`, `build` and `values` are given.",
      ],
      starter: withNodes(py`
        def middle(head):
            pass
      `),
      tests: [
        { call: "middle(build([1, 2, 3, 4])).val", expected: "2" },
        { call: "middle(build([1, 2, 3])).val", expected: "2" },
        { call: "middle(build([5])).val", expected: "5" },
        { call: "middle(build([8, 9])).val", expected: "8" },
        { call: "middle(None)", expected: "None" },
        { call: "middle(build(list(range(1, 11)))).val", expected: "5" },
        { setup: "h = build([4, 6, 2])", call: "middle(h) is h.next", expected: "True" },
      ],
      reference: withNodes(py`
        def middle(head):
            if head is None:
                return None
            slow = fast = head
            # Stops while fast still has two nodes ahead, so an even length gives the first middle.
            while fast.next and fast.next.next:
                slow = slow.next
                fast = fast.next.next
            return slow
      `),
      alsoAccepted: [
        withNodes(py`
          def middle(head):
              if head is None:
                  return None
              slow = head
              fast = head.next
              # fast starts one ahead, so slow stops one node earlier on an even length.
              while fast and fast.next:
                  slow = slow.next
                  fast = fast.next.next
              return slow
        `),
      ],
      wrong: [
        {
          why: "Uses `while fast and fast.next` from the head, which gives the second middle on an even length.",
          code: withNodes(py`
            def middle(head):
                slow = fast = head
                while fast and fast.next:
                    slow = slow.next
                    fast = fast.next.next
                return slow
          `),
        },
        {
          why: "Reads `fast.next` before checking for an empty list, so `middle(None)` raises `AttributeError`.",
          code: withNodes(py`
            def middle(head):
                slow = fast = head
                while fast.next and fast.next.next:
                    slow = slow.next
                    fast = fast.next.next
                return slow
          `),
        },
        {
          why: "Returns the value instead of the node.",
          code: withNodes(py`
            def middle(head):
                if head is None:
                    return None
                slow = fast = head
                while fast.next and fast.next.next:
                    slow = slow.next
                    fast = fast.next.next
                return slow.val
          `),
        },
      ],
    },
    {
      id: "kth-from-end",
      kind: "code",
      title: "kth_from_end(head, k)",
      subskills: ["fixed-gap"],
      statement: [
        "A train's departure board lists the stops as a singly linked list, from here to the terminus. Passengers ask for the stop `k` before the end, where `k = 1` is the terminus itself.",
        "Write `kth_from_end(head, k)`, which returns the value of that stop, or `None` if there are fewer than `k` stops. Walk the list once, with two pointers a fixed gap apart; do not count the stops first.",
        "`Node`, `build` and `values` are given.",
      ],
      starter: withNodes(py`
        def kth_from_end(head, k):
            pass
      `),
      tests: [
        { call: 'kth_from_end(build(["A", "B", "C", "D"]), 1)', expected: "'D'" },
        { call: 'kth_from_end(build(["A", "B", "C", "D"]), 3)', expected: "'B'" },
        { call: 'kth_from_end(build(["A", "B", "C", "D"]), 4)', expected: "'A'" },
        { call: 'kth_from_end(build(["A", "B"]), 3)', expected: "None" },
        { call: "kth_from_end(None, 1)", expected: "None" },
        { call: "kth_from_end(build(list(range(100))), 25)", expected: "75" },
      ],
      reference: withNodes(py`
        def kth_from_end(head, k):
            lead = trail = head
            for _ in range(k):
                if lead is None:
                    return None
                lead = lead.next
            while lead:
                lead = lead.next
                trail = trail.next
            return trail.val
      `),
      wrong: [
        {
          why: "Stops when `lead` is on the last node, so `trail` ends one node too early.",
          code: withNodes(py`
            def kth_from_end(head, k):
                lead = trail = head
                for _ in range(k):
                    if lead is None:
                        return None
                    lead = lead.next
                while lead and lead.next:
                    lead = lead.next
                    trail = trail.next
                return trail.val
          `),
        },
        {
          why: "Never checks that the list is long enough, so a short list makes `lead` step from `None` and raise `AttributeError`.",
          code: withNodes(py`
            def kth_from_end(head, k):
                lead = trail = head
                for _ in range(k):
                    lead = lead.next
                while lead:
                    lead = lead.next
                    trail = trail.next
                return trail.val
          `),
        },
        {
          why: "Opens a gap of `k - 1` and then reads one node past `trail`, so it returns the stop one nearer the end, and `None` for the terminus itself.",
          code: withNodes(py`
            def kth_from_end(head, k):
                lead = trail = head
                for _ in range(k - 1):
                    if lead is None:
                        return None
                    lead = lead.next
                if lead is None:
                    return None
                while lead.next:
                    lead = lead.next
                    trail = trail.next
                return trail.next.val if trail.next else None
          `),
        },
      ],
    },
    {
      id: "endless-twice",
      kind: "code",
      title: "Endless redirects, two ways",
      subskills: ["against-set", "must-meet"],
      statement: [
        "A link shortener stores its redirects in a dictionary: `redirects[page]` is the page that `page` forwards to, or `None` if `page` is a real page. Every page that appears is a key. Following the redirects from `start` either reaches a real page or goes round for ever.",
        "Write `endless_with_set(redirects, start)`, which keeps a set of the pages it has passed. Then write `endless_two_pointers(redirects, start)`, which uses a slow and a fast reference and no other storage. Both return `True` when following the redirects never ends.",
      ],
      starter: py`
        def endless_with_set(redirects, start):
            pass


        def endless_two_pointers(redirects, start):
            pass
      `,
      tests: [
        { call: 'endless_with_set({"a": "b", "b": "c", "c": None}, "a")', expected: "False" },
        { call: 'endless_two_pointers({"a": "b", "b": "c", "c": None}, "a")', expected: "False" },
        { call: 'endless_with_set({"a": "b", "b": "c", "c": "a"}, "a")', expected: "True" },
        { call: 'endless_two_pointers({"a": "b", "b": "c", "c": "a"}, "a")', expected: "True" },
        { call: 'endless_with_set({"x": "x"}, "x")', expected: "True" },
        { call: 'endless_two_pointers({"x": "x"}, "x")', expected: "True" },
        { call: 'endless_two_pointers({"p": None}, "p")', expected: "False" },
        {
          setup: 'r = {"s": "t", "t": "u", "u": "v", "v": "w", "w": "u", "q": None}',
          call: '(endless_with_set(r, "s"), endless_two_pointers(r, "s"), endless_two_pointers(r, "q"))',
          expected: "(True, True, False)",
        },
        {
          setup: "r = {i: i + 1 for i in range(999)}\nr[999] = None",
          call: "(endless_with_set(r, 0), endless_two_pointers(r, 0))",
          expected: "(False, False)",
        },
      ],
      reference: py`
        def endless_with_set(redirects, start):
            seen = set()
            page = start
            while page is not None:
                if page in seen:
                    return True
                seen.add(page)
                page = redirects[page]
            return False


        def endless_two_pointers(redirects, start):
            slow = fast = start
            while fast is not None and redirects[fast] is not None:
                slow = redirects[slow]
                fast = redirects[redirects[fast]]
                if slow == fast:
                    return True
            return False
      `,
      wrong: [
        {
          why: "Adds the page to the set before checking it, so every chain looks endless.",
          code: py`
            def endless_with_set(redirects, start):
                seen = set()
                page = start
                while page is not None:
                    seen.add(page)
                    if page in seen:
                        return True
                    page = redirects[page]
                return False


            def endless_two_pointers(redirects, start):
                slow = fast = start
                while fast is not None and redirects[fast] is not None:
                    slow = redirects[slow]
                    fast = redirects[redirects[fast]]
                    if slow == fast:
                        return True
                return False
          `,
        },
        {
          why: "Moves both references one step at a time, so they are always on the same page and any redirect at all looks endless.",
          code: py`
            def endless_with_set(redirects, start):
                seen = set()
                page = start
                while page is not None:
                    if page in seen:
                        return True
                    seen.add(page)
                    page = redirects[page]
                return False


            def endless_two_pointers(redirects, start):
                slow = fast = start
                while fast is not None and redirects[fast] is not None:
                    slow = redirects[slow]
                    fast = redirects[fast]
                    if slow == fast:
                        return True
                return False
          `,
        },
        {
          why: "Compares the two references before moving them, so it returns `True` at once, while both are still on `start`.",
          code: py`
            def endless_with_set(redirects, start):
                seen = set()
                page = start
                while page is not None:
                    if page in seen:
                        return True
                    seen.add(page)
                    page = redirects[page]
                return False


            def endless_two_pointers(redirects, start):
                slow = fast = start
                while fast is not None and redirects[fast] is not None:
                    if slow == fast:
                        return True
                    slow = redirects[slow]
                    fast = redirects[redirects[fast]]
                return False
          `,
        },
      ],
    },
  ],

  defence: [
    '"Which node does your loop stop on for an even length, and which line decides that?"',
    '"Why must the two pointers meet when there is a cycle, and how many turns can it take?"',
    '"Where exactly does your gap start, and what happens when the list is shorter than k?"',
    '"What would a set of visited nodes cost here, and when would you use it anyway?"',
  ],
} satisfies SubconceptInput;
