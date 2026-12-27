// DSA-S3.1 Stack and Queue ADTs: the first Silver 3 subconcept.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.abstract-data-types.stack-and-queue-adts",
  code: "DSA-S3.1",
  track: "dsa",
  tier: "silver",
  subtier: 3,
  pattern: "Abstract Data Types",
  name: "Stack and Queue ADTs",
  summary:
    "Name a stack or a queue from the order a process needs items back, and build each one on the Python structure that keeps both of its operations cheap: a list for a stack, a `deque` for a queue.",
  buildsOn: [
    "dsa.sequences.lists-and-tuples",
    "dsa.object-oriented-programming.classes-and-instances",
    "dsa.object-oriented-programming.encapsulation-and-invariants",
  ],
  followedBy: [
    "dsa.abstract-data-types.exceptions",
    "dsa.stacks.stack-matching",
    "dsa.binary-trees.level-order-bfs",
    "dsa.stacks.monotonic-stack",
    "dsa.binary-trees.tree-traversals",
    "dsa.efficiency.big-o-from-code-structure",
  ],

  triggers: ["last in, first out", "first come, first served", "most recent", "in arrival order"],

  primer: {
    body: [
      {
        kind: "text",
        text: "A stack and a queue are abstract data types: each is defined by what you may do to it, not by how it stores items. A stack lets you `push` an item on top, `pop` the top item off and `peek` at it. The item that went in last comes out first. A queue lets you `enqueue` at the back and `dequeue` from the front, so items leave in the order they arrived.",
      },
      {
        kind: "text",
        text: "On a Python list, make the end of the list the top of the stack: push with `append` and pop with `pop()`. Both are O(1), which means their cost stays the same whether the list holds ten items or ten million.",
      },
      {
        kind: "text",
        text: "The front of a list is a poor place to take items from. `pop(0)` removes the first cell, and every item behind it moves one place left to close the gap, so the work grows in step with the length: O(n). `collections.deque` is open at both ends. `append` adds on the right and `popleft` takes from the left, each in O(1).",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          from collections import deque

          line = deque(["fig", "kiwi"])
          line.append("lime")
          print(line.popleft())  # fig
        `,
      },
      {
        kind: "text",
        text: "To choose, ask which item the process needs next. If it is the newest one still waiting, use a stack. If it is the one that has waited longest, use a queue.",
      },
    ],
    links: [
      {
        title: "Python tutorial: Data Structures",
        url: "https://docs.python.org/3/tutorial/datastructures.html",
        note: "the sections on using lists as stacks and as queues",
      },
      {
        title: "Python library: collections",
        url: "https://docs.python.org/3/library/collections.html",
        note: "the section on deque objects",
      },
      {
        title: "Stack Overview",
        url: "https://www.hellointerview.com/learn/code/stack/overview",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "operations-and-order",
        title: "Operations and order",
        statement:
          "State the operations of a stack and a queue and the order each one removes items.",
        opening:
          '"A stack gets these calls: add 31, add 58, peek, remove, peek, add 12, remove, remove, remove. What does each peek and each remove give? Now make the same calls on a queue."',
        level4:
          '"On the stack they give 58, 58, 31, 12 and 31, and the last remove finds it empty. A peek reads the item that would leave next without taking it, so the remove after it gets the same item. On the queue they give 31, 31, 58, 58 and 12, and the last remove again finds it empty. The stack adds and removes at one end, so the newest item leaves first; the queue adds at the back and removes at the front, so the oldest leaves first. Each call is O(1), a fixed amount of work however many items are waiting. The empty remove is the edge case: a list or a `deque` raises `IndexError`, so I check the size first or let it raise."',
        belowLevel4:
          "The player gets the queue order wrong after the interleaved add, or treats `peek` as a remove.",
        followUps: [
          {
            when: "The player gives the queue the same order as the stack.",
            ask: '"After the first dequeue, which item has been waiting longest? That is the one the next dequeue returns."',
          },
        ],
      },
      {
        id: "list-stack",
        title: "Stack on a list",
        statement: "Implement a stack on a Python list and say why both operations are O(1).",
        opening:
          '"Your stack keeps its items in a list. `push` uses `append`, and `pop` runs `top = self.items[-1]`, then `self.items = self.items[:-1]`, then `return top`. It gives the right answers. What would you change, and why?"',
        level4:
          '"I would make `pop` return `self.items.pop()`. The results are the same, but `self.items[:-1]` builds a new list and copies every item except the top into it, so with n items each pop does n - 1 copies, which is O(n). `pop()` removes the last cell in place and nothing else moves, so it is O(1), and `append` is O(1) for the same reason. Rebinding `self.items` also leaves any other name for the old list looking at stale items. On an empty stack, `self.items[-1]` and `pop()` both raise `IndexError`, so my `pop` either checks `is_empty` first or lets that error through. I keep the list in an attribute set in `__init__`, so two stacks never share one list."',
        belowLevel4:
          "The player calls the slice free, or cannot say why `append` and `pop()` at the end of a list move nothing.",
        followUps: [
          {
            when: "The player says the slice costs nothing.",
            ask: '"The stack holds five items and you pop once. How many items does `self.items[:-1]` copy?"',
          },
        ],
      },
      {
        id: "deque-queue",
        title: "deque for a queue",
        statement: "Explain why `list.pop(0)` is O(n) and use `collections.deque` for a queue.",
        opening:
          '"A print queue on a plain list holds 40,000 jobs. How many jobs move when the first one is removed with `pop(0)`, and what do you use instead?"',
        level4:
          '"39,999: every job behind the first moves one place left to close the gap, so one `pop(0)` on n items does n - 1 moves, which is O(n), and emptying the whole queue that way is about n squared over 2 moves. I would store the jobs in a `collections.deque`, add with `append` and remove with `popleft`, both O(1). Appending at the back of a list is fine; only the front is slow. A `deque` still raises `IndexError` on `popleft` when it is empty, so the empty case stays my job."',
        belowLevel4:
          'The player says `pop(0)` is "a bit slower" with no count of what moves, or reaches for `pop()` and gets the wrong order.',
      },
      {
        id: "choose",
        title: "Stack or queue",
        statement: "Choose a stack or a queue for a described process.",
        opening:
          "\"A text editor's undo button, and a call centre's hold line. Which structure for each, and which words told you?\"",
        level4:
          '"Undo is a stack: it reverses the most recent change first, so the newest item leaves first. The hold line is a queue: callers are answered in arrival order, so the item that has waited longest leaves first. I ask which item the process needs next, the newest or the oldest. If the process needs to look something up by name, or needs the largest item, neither fits and I need a dictionary or something that keeps order by value. Both structures do O(1) work per call when built on a list and a `deque` respectively."',
        belowLevel4:
          "The player picks by habit, or cannot point to the words in the description that decided it.",
      },
    ],
  },

  drills: [
    {
      id: "back-button",
      type: "trace",
      title: "A Back button on a stack",
      subskills: ["operations-and-order", "choose"],
      prompt: [
        'A viewer remembers the pages you came from on a stack. `"<"` means press Back.',
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:multi-class",
      program: py`
        class Stack:
            def __init__(self):
                self.items = []

            def push(self, x):
                self.items.append(x)

            def pop(self):
                return self.items.pop()

            def is_empty(self):
                return self.items == []


        class Viewer:
            def __init__(self, start):
                self.page = start
                self.back = Stack()

            def open(self, page):
                self.back.push(self.page)
                self.page = page

            def go_back(self):
                if not self.back.is_empty():
                    self.page = self.back.pop()


        v = Viewer("home")
        for step in ["news", "sport", "<", "weather", "<", "<", "<"]:
            if step == "<":
                v.go_back()
            else:
                v.open(step)
        print(v.page, v.back.items)
      `,
      checkpoints: [
        {
          question: "What is in `v.back.items` after each turn of the loop?",
          answer:
            "`['home']`, `['home', 'news']`, `['home']`, `['home', 'news']`, `['home']`, `[]` and `[]`.",
          check: {
            kind: "value",
            expr: "list(v.back.items)",
            expected: "[['home'], ['home', 'news'], ['home'], ['home', 'news'], ['home'], [], []]",
            at: { line: 30, when: "loop_index(30) >= 1", hit: "all" },
          },
        },
        {
          question: "Which page is showing just after the first Back?",
          answer: '`"news"`: the most recent page pushed was `"news"`, so the pop returns it.',
          check: {
            kind: "value",
            expr: "v.page",
            expected: "'news'",
            at: { line: 32, moment: "after", hit: 1 },
          },
        },
        {
          question: "How many times does `self.items.pop()` run?",
          answer: "Three. The fourth Back finds the stack empty and does nothing.",
          check: { kind: "runs", line: 9, expected: 3 },
        },
        {
          question: "What is printed?",
          answer: "`home []`",
          check: { kind: "stdout", expected: "home []\n" },
        },
        {
          question:
            "If `Stack` popped from the front with `pop(0)`, which page would the first Back show?",
          answer:
            '`"home"`: the oldest page would come off first, so Back would jump to the start of the history instead of the page before.',
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "printer-turns",
      type: "trace",
      title: "A printer that takes turns",
      subskills: ["operations-and-order", "deque-queue"],
      prompt: [
        "A shared printer prints at most `per_turn` pages of a job, then sends any unfinished job to the back of the queue.",
        "`name, pages = pair` unpacks a two-item tuple into two names.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:multi-class",
      program: py`
        from collections import deque


        class Queue:
            def __init__(self):
                self.items = deque()

            def enqueue(self, x):
                self.items.append(x)

            def dequeue(self):
                return self.items.popleft()

            def size(self):
                return len(self.items)


        class Printer:
            def __init__(self, per_turn):
                self.per_turn = per_turn
                self.waiting = Queue()
                self.finished = []

            def add(self, name, pages):
                self.waiting.enqueue((name, pages))

            def turn(self):
                name, pages = self.waiting.dequeue()
                pages = pages - self.per_turn
                if pages > 0:
                    self.waiting.enqueue((name, pages))
                else:
                    self.finished.append(name)


        p = Printer(2)
        p.add("ana", 3)
        p.add("ben", 1)
        p.add("cy", 4)
        turns = 0
        while p.waiting.size() > 0:
            p.turn()
            turns += 1
        print(p.finished, turns)
      `,
      checkpoints: [
        {
          question:
            "What is in the queue, front first, after the first turn? Give each job as `(name, pages left)`.",
          answer:
            "`[('ben', 1), ('cy', 4), ('ana', 1)]`: ana printed 2 pages and rejoined at the back.",
          check: {
            kind: "value",
            expr: "list(p.waiting.items)",
            expected: "[('ben', 1), ('cy', 4), ('ana', 1)]",
            at: { line: 43, hit: 1 },
          },
        },
        {
          question:
            "What is in the queue, front first, after the third turn? Give each job as `(name, pages left)`.",
          answer: "`[('ana', 1), ('cy', 2)]`",
          check: {
            kind: "value",
            expr: "list(p.waiting.items)",
            expected: "[('ana', 1), ('cy', 2)]",
            at: { line: 43, hit: 3 },
          },
        },
        {
          question: "How many times does a job rejoin the queue?",
          answer: "Twice: ana after turn 1 and cy after turn 3.",
          check: { kind: "runs", line: 31, expected: 2 },
        },
        {
          question: "What is printed?",
          answer: "`['ben', 'ana', 'cy'] 5`",
          check: { kind: "stdout", expected: "['ben', 'ana', 'cy'] 5\n" },
        },
        {
          question: "cy was ahead of ana after turn 1. Why does ana finish first?",
          answer:
            "cy needs two turns. After cy's first turn it rejoins behind ana, and a queue serves whoever has waited longest.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "two-stacks",
      type: "trace",
      title: "The top at the end or at the front",
      subskills: ["list-stack"],
      prompt: [
        "Two stack classes store their items in a list. One keeps the top at the end, the other at index 0. `list.insert(0, x)` puts `x` at the front.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:multi-class",
      program: py`
        class EndStack:
            def __init__(self):
                self.items = []

            def push(self, x):
                self.items.append(x)

            def pop(self):
                return self.items.pop()


        class FrontStack:
            def __init__(self):
                self.items = []

            def push(self, x):
                self.items.insert(0, x)

            def pop(self):
                return self.items.pop(0)


        for s in [EndStack(), FrontStack()]:
            for x in [6, 2, 9]:
                s.push(x)
            print(s.pop(), s.items)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`9 [6, 2]`, then `9 [2, 6]`.",
          check: { kind: "stdout", expected: "9 [6, 2]\n9 [2, 6]\n" },
        },
        {
          question: "What is `s.items` in the `FrontStack` just before its pop?",
          answer: "`[9, 2, 6]`: each push went in front of the others, so the top is index 0.",
          check: {
            kind: "value",
            expr: "s.items",
            expected: "[9, 2, 6]",
            at: { line: 26, hit: 2 },
          },
        },
        {
          question: "Do the two classes behave the same as stacks? Why?",
          answer:
            "Yes. Both pop the newest item first; they differ only in which end of the list is the top.",
          check: { kind: "judged" },
        },
        {
          question:
            "A `FrontStack` holds 1,000 items. How many items move when you push one more, and how many with an `EndStack`?",
          answer:
            "1,000 move one place right to make room at index 0. With `EndStack` none move: the new item goes after the last one.",
          check: { kind: "judged" },
        },
        {
          question: "Why are `EndStack`'s push and pop both O(1)?",
          answer:
            "They touch only the last cell, so the work is the same however many items are below it.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "count-the-moves",
      type: "trace",
      title: "What pop(0) does inside",
      subskills: ["deque-queue"],
      prompt: [
        "`pop_front` does by hand what `list.pop(0)` does inside: it copies every later item one place left, then drops the last cell.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def pop_front(items):
            first = items[0]
            for i in range(1, len(items)):
                items[i - 1] = items[i]
            items.pop()
            return first


        line = [10, 20, 30, 40, 50]
        served = []
        while line:
            served.append(pop_front(line))
        print(served)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[10, 20, 30, 40, 50]`: the items leave in arrival order.",
          check: { kind: "stdout", expected: "[10, 20, 30, 40, 50]\n" },
        },
        {
          question: "How many times does the copy on line 4 run during the first call?",
          answer: "4: every item behind the first moves once.",
          check: { kind: "runs", line: 4, when: "len(items) == 5", expected: 4 },
        },
        {
          question: "How many times does line 4 run in the whole program?",
          answer: "10: 4 + 3 + 2 + 1 + 0.",
          check: { kind: "runs", line: 4, expected: 10 },
        },
        {
          question:
            "For a line of n people, how many moves does one `pop_front` make, and how many to serve everyone?",
          answer:
            "n - 1 for one call. Serving everyone is (n - 1) + (n - 2) + ... + 0, which is n(n - 1) / 2.",
          check: { kind: "judged" },
        },
        {
          question: "What do you write instead, and how many moves does it make per person?",
          answer:
            "Store the line in a `collections.deque` and call `popleft()`. No item moves, so each removal is O(1).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "same-calls",
      type: "predict",
      title: "The same calls on a stack and a queue",
      subskills: ["operations-and-order"],
      prompt: ["Give the output without running the code."],
      program: py`
        from collections import deque

        stack = []
        queue = deque()
        for x in [4, 8, 15]:
            stack.append(x)
            queue.append(x)
        print(stack.pop(), queue.popleft())
        stack.append(16)
        queue.append(16)
        print(stack.pop(), stack.pop(), queue.popleft(), queue.popleft())
        print(stack, list(queue))
      `,
      expected: { kind: "prints", stdout: "15 4\n16 8 8 15\n[4] [16]\n" },
      explanation: [
        "The stack gives back the newest item each time: 15, then the 16 just pushed, then 8.",
        "The queue gives back the oldest: 4, then 8, then 15. The 16 joined last, so it is still waiting.",
      ],
      followUps: [
        {
          question: "Change line 8 so that the queue also gives back its newest item first.",
          line: 8,
          replacement: "print(stack.pop(), queue.pop())",
          expected: { kind: "prints", stdout: "15 15\n16 8 4 8\n[4] [16]\n" },
        },
      ],
    },
    {
      id: "wrong-end",
      type: "predict",
      title: "A queue that removes from the wrong end",
      subskills: ["operations-and-order", "deque-queue"],
      prompt: ["The class is meant to be a queue.", "Give the output without running the code."],
      program: py`
        class Queue:
            def __init__(self):
                self.items = []

            def enqueue(self, x):
                self.items.append(x)

            def dequeue(self):
                return self.items.pop()


        q = Queue()
        for name in ["Ola", "Bea", "Kit"]:
            q.enqueue(name)
        print(q.dequeue(), q.dequeue())
        q.enqueue("Rui")
        print(q.dequeue(), q.items)
      `,
      expected: { kind: "prints", stdout: "Kit Bea\nRui ['Ola']\n" },
      explanation: [
        "`pop()` takes from the end, where `append` adds, so the class is a stack: the newest name leaves first.",
        "Ola arrived first and is still waiting at the end.",
      ],
      followUps: [
        {
          question: "Change line 9 so that the names leave in arrival order.",
          line: 9,
          replacement: "return self.items.pop(0)",
          expected: { kind: "prints", stdout: "Ola Bea\nKit ['Rui']\n" },
        },
      ],
    },
    {
      id: "both-ends",
      type: "predict",
      title: "Both ends of a deque, then none",
      subskills: ["deque-queue"],
      prompt: [
        "`d[0]` and `d[-1]` read the two ends of a deque without removing anything.",
        "Give the output without running the code.",
      ],
      program: py`
        from collections import deque

        d = deque()
        d.append("b")
        d.appendleft("a")
        d.append("c")
        print(d[0], d[-1], len(d))
        print(d.pop(), d.popleft())
        print(list(d))
        d.pop()
        d.popleft()
      `,
      expected: { kind: "raises", exception: "IndexError", stdout: "a c 3\nc a\n['b']\n" },
      explanation: [
        "`appendleft` adds at the front, so the deque is a, b, c. Reading `d[0]` and `d[-1]` removes nothing.",
        "`pop` takes from the right and `popleft` from the left, so `b` is left alone in the middle.",
        "Line 10 removes `b`, and line 11 asks an empty deque for an item, which raises `IndexError`.",
      ],
      followUps: [
        {
          question: "Change line 11 so that the program prints `0` instead of failing.",
          line: 11,
          replacement: "print(len(d))",
          expected: { kind: "prints", stdout: "a c 3\nc a\n['b']\n0\n" },
        },
      ],
    },
    {
      id: "enqueue-dequeue",
      type: "implement",
      title: "enqueue and dequeue on a deque",
      subskills: ["deque-queue"],
      prompt: [
        "A ferry loads cars in the order they reach the ramp. `Queue` keeps them in a `deque` named `items`, made in `__init__`.",
        "Write `enqueue(car)`, which adds a car at the back, and `dequeue()`, which removes and returns the car at the front, raising `IndexError` when the queue is empty. Both must be O(1), so the deque must stay a deque.",
      ],
      starter: py`
        from collections import deque


        class Queue:
            def __init__(self):
                self.items = deque()

            def enqueue(self, car):
                pass

            def dequeue(self):
                pass

            def __len__(self):
                return len(self.items)
      `,
      tests: [
        {
          setup: 'q = Queue()\nfor c in ["van", "bus", "mini"]:\n    q.enqueue(c)',
          call: "[q.dequeue(), q.dequeue(), len(q)]",
          expected: "['van', 'bus', 1]",
        },
        {
          setup: 'q = Queue()\nq.enqueue("a")\nfirst = q.dequeue()\nq.enqueue("b")\nq.enqueue("c")',
          call: "[first, q.dequeue(), q.dequeue()]",
          expected: "['a', 'b', 'c']",
        },
        {
          setup: 'q = Queue()\nq.enqueue("x")\nq.enqueue("y")',
          call: "type(q.items).__name__",
          expected: "'deque'",
        },
        { setup: "q = Queue()", call: "q.dequeue()", raises: "IndexError" },
      ],
      reference: py`
        from collections import deque


        class Queue:
            def __init__(self):
                self.items = deque()

            def enqueue(self, car):
                self.items.append(car)

            def dequeue(self):
                return self.items.popleft()

            def __len__(self):
                return len(self.items)
      `,
      alsoAccepted: [
        py`
          from collections import deque


          class Queue:
              def __init__(self):
                  self.items = deque()

              def enqueue(self, car):
                  self.items.appendleft(car)

              def dequeue(self):
                  return self.items.pop()

              def __len__(self):
                  return len(self.items)
        `,
      ],
      wrong: [
        {
          why: "Removes from the same end it adds to, so the newest car leaves first: a stack, not a queue.",
          code: py`
            from collections import deque


            class Queue:
                def __init__(self):
                    self.items = deque()

                def enqueue(self, car):
                    self.items.append(car)

                def dequeue(self):
                    return self.items.pop()

                def __len__(self):
                    return len(self.items)
          `,
        },
        {
          why: "Turns the deque into a list and uses `pop(0)`, which gives the right order but moves every other car on each removal.",
          code: py`
            from collections import deque


            class Queue:
                def __init__(self):
                    self.items = deque()

                def enqueue(self, car):
                    self.items = list(self.items) + [car]

                def dequeue(self):
                    return self.items.pop(0)

                def __len__(self):
                    return len(self.items)
          `,
        },
        {
          why: "Reads the front car but never removes it, so the same car is returned again and again.",
          code: py`
            from collections import deque


            class Queue:
                def __init__(self):
                    self.items = deque()

                def enqueue(self, car):
                    self.items.append(car)

                def dequeue(self):
                    return self.items[0]

                def __len__(self):
                    return len(self.items)
          `,
        },
      ],
    },
    {
      id: "returned-books",
      type: "scenario",
      title: "Returned books",
      subskills: ["choose", "list-stack"],
      prompt: [
        "People drop returned books on a pile at the library desk. From time to time the librarian takes one book off the pile and puts it back on its shelf. It is always the book on top: of the books still on the pile, the one dropped last.",
        "Write `reshelve(events)`. `events` is a list in time order. A string is the title of a book dropped on the pile, and `None` means the librarian takes one book. The library may own several copies of a title. Return the list of titles in the order the librarian took them.",
        "The pile starts empty. When the librarian comes and the pile is empty, nothing happens. Books still on the pile at the end are not in the result. No events gives `[]`.",
      ],
      starter: py`
        def reshelve(events):
            shelved = []
            for event in events:
                pass
            return shelved
      `,
      tests: [
        { call: "reshelve(['Emma', 'Dune', None, None])", expected: "['Dune', 'Emma']" },
        {
          call: "reshelve(['Emma', 'Dune', None, 'Kim', None, None])",
          expected: "['Dune', 'Kim', 'Emma']",
        },
        {
          call: "reshelve(['Emma', None, 'Dune', 'Kim', None])",
          expected: "['Emma', 'Kim']",
        },
        {
          call: "reshelve([None, 'Emma', None, None, 'Dune', None])",
          expected: "['Emma', 'Dune']",
        },
        {
          call: "reshelve(['Emma', 'Dune', 'Emma', None, None])",
          expected: "['Emma', 'Dune']",
        },
        { call: "reshelve(['Emma', 'Dune'])", expected: "[]" },
        { call: "reshelve([])", expected: "[]" },
      ],
      reference: py`
        def reshelve(events):
            shelved = []
            pile = []
            for event in events:
                if event is not None:
                    pile.append(event)
                elif pile:
                    shelved.append(pile.pop())
            return shelved
      `,
      alsoAccepted: [
        py`
          from collections import deque


          def reshelve(events):
              shelved = []
              pile = deque()
              for event in events:
                  if event is None:
                      if len(pile) > 0:
                          shelved.append(pile.popleft())
                  else:
                      pile.appendleft(event)
              return shelved
        `,
        py`
          def reshelve(events):
              shelved = []
              pile = []
              for event in events:
                  if event is None:
                      if pile != []:
                          top = pile[-1]
                          pile = pile[:-1]
                          shelved.append(top)
                  else:
                      pile = pile + [event]
              return shelved
        `,
      ],
      wrong: [
        {
          why: "Takes the book that has been on the pile longest, so the bottom book goes back first.",
          code: py`
            def reshelve(events):
                shelved = []
                pile = []
                for event in events:
                    if event is not None:
                        pile.append(event)
                    elif pile:
                        shelved.append(pile.pop(0))
                return shelved
          `,
        },
        {
          why: "Collects every title and reverses the list at the end, which ignores when the librarian came.",
          code: py`
            def reshelve(events):
                shelved = []
                for event in events:
                    if event is not None:
                        shelved.append(event)
                return shelved[::-1]
          `,
        },
        {
          why: "Takes a book without checking that there is one, so an empty pile raises IndexError.",
          code: py`
            def reshelve(events):
                shelved = []
                pile = []
                for event in events:
                    if event is not None:
                        pile.append(event)
                    else:
                        shelved.append(pile.pop())
                return shelved
          `,
        },
        {
          why: "Reads the top book but leaves it on the pile, so the same book is shelved twice.",
          code: py`
            def reshelve(events):
                shelved = []
                pile = []
                for event in events:
                    if event is not None:
                        pile.append(event)
                    elif pile:
                        shelved.append(pile[-1])
                return shelved
          `,
        },
      ],
    },
    {
      id: "bakery-minutes",
      type: "scenario",
      title: "A morning at the bakery",
      subskills: ["choose", "operations-and-order"],
      prompt: [
        "One person works at a bakery counter and serves one customer a minute.",
        "Write `serve(minutes)`. `minutes` is a list with one entry per minute, in time order. Each entry is the list of names that came in during that minute, in the order they came in, and it may be empty. No two customers have the same name.",
        "At the end of each minute, after its customers have come in, one customer is served and leaves: of everyone still waiting, the one who came in first. When nobody is waiting, nobody is served in that minute.",
        "Return the list of names in the order they were served. The bakery closes after the last minute, so anyone still waiting then is not in the result. No minutes gives `[]`.",
      ],
      starter: py`
        def serve(minutes):
            served = []
            for names in minutes:
                pass
            return served
      `,
      tests: [
        { call: "serve([['Ola', 'Bea'], ['Kit'], []])", expected: "['Ola', 'Bea', 'Kit']" },
        {
          call: "serve([['Ola', 'Bea', 'Rui'], ['Kit'], [], ['Mae'], []])",
          expected: "['Ola', 'Bea', 'Rui', 'Kit', 'Mae']",
        },
        { call: "serve([['Ola', 'Bea', 'Rui'], ['Kit']])", expected: "['Ola', 'Bea']" },
        { call: "serve([[], ['Ola'], [], ['Bea', 'Kit']])", expected: "['Ola', 'Bea']" },
        { call: "serve([[], []])", expected: "[]" },
        { call: "serve([])", expected: "[]" },
      ],
      reference: py`
        from collections import deque


        def serve(minutes):
            served = []
            waiting = deque()
            for names in minutes:
                waiting.extend(names)
                if waiting:
                    served.append(waiting.popleft())
            return served
      `,
      alsoAccepted: [
        py`
          def serve(minutes):
              served = []
              waiting = []
              for names in minutes:
                  for name in names:
                      waiting.append(name)
                  if len(waiting) > 0:
                      served.append(waiting.pop(0))
              return served
        `,
        py`
          def serve(minutes):
              arrived = []
              count = 0
              for names in minutes:
                  arrived = arrived + names
                  if count < len(arrived):
                      count += 1
              return arrived[:count]
        `,
      ],
      wrong: [
        {
          why: "Serves the customer who came in last, so the first people to arrive wait while later ones are served.",
          code: py`
            def serve(minutes):
                served = []
                waiting = []
                for names in minutes:
                    waiting.extend(names)
                    if waiting:
                        served.append(waiting.pop())
                return served
          `,
        },
        {
          why: "Serves the first name of each minute and forgets anyone left over from the minutes before.",
          code: py`
            def serve(minutes):
                served = []
                for names in minutes:
                    if names:
                        served.append(names[0])
                return served
          `,
        },
        {
          why: "Returns everyone in the order they came in, including people still waiting when the bakery closes.",
          code: py`
            def serve(minutes):
                served = []
                for names in minutes:
                    served.extend(names)
                return served
          `,
        },
        {
          why: "Takes as many names as there are minutes, but in a quiet minute with nobody waiting no one is served.",
          code: py`
            def serve(minutes):
                everyone = [name for names in minutes for name in names]
                return everyone[:len(minutes)]
          `,
        },
        {
          why: "Serves without checking that anyone is waiting, so a quiet minute raises IndexError.",
          code: py`
            from collections import deque


            def serve(minutes):
                served = []
                waiting = deque()
                for names in minutes:
                    waiting.extend(names)
                    served.append(waiting.popleft())
                return served
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "container", type: "sequence" }],
    programs: [
      {
        id: "stack-ops",
        code: py`
          stack = []
          for op in ops:
              if op == "pop":
                  stack.pop()
              else:
                  stack.append(op)
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              { expr: "ops", pointers: [{ name: "op", expr: "loop_index(2)" }] },
              { expr: "stack" },
            ],
          },
        ],
      },
      {
        id: "queue-ops",
        code: py`
          from collections import deque

          queue = deque()
          for op in ops:
              if op == "pop":
                  queue.popleft()
              else:
                  queue.append(op)
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              { expr: "ops", pointers: [{ name: "op", expr: "loop_index(4)" }] },
              { expr: "list(queue)" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'Stack: ops = ["ink", "pen", "pop", "nib", "pop", "pop"]',
        program: "stack-ops",
        setup: 'ops = ["ink", "pen", "pop", "nib", "pop", "pop"]',
        lines: "selected",
        steps: [
          {
            line: 1,
            caption: "Start with an empty stack. Its only open end is the right-hand end.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: null,
                      },
                    ],
                  },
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
            line: 6,
            caption: "Push `ink`: it goes on top.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "stack",
                    cells: ["ink"],
                    pointers: [],
                    highlight: [0],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Push `pen` on top of `ink`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "stack",
                    cells: ["ink", "pen"],
                    pointers: [],
                    highlight: [1],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Pop: the top item, `pen`, leaves.",
            ask: {
              kind: "choice",
              prompt: "Which item does this pop remove?",
              options: ["ink", "pen"],
              answer: "pen",
              check: {
                expr: "'pen' not in stack and 'ink' in stack",
                expected: "True",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "stack",
                    cells: ["ink"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Push `nib`. It sits on top of `ink`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "stack",
                    cells: ["ink", "nib"],
                    pointers: [],
                    highlight: [1],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Pop: `nib` was pushed last, so it leaves first.",
            ask: {
              kind: "choice",
              prompt: "Which item does this pop remove?",
              options: ["ink", "nib"],
              answer: "nib",
              check: {
                expr: "stack",
                expected: "['ink']",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "stack",
                    cells: ["ink"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Pop: `ink`, the oldest item, leaves last. The stack is empty.",
            ask: {
              kind: "value",
              prompt: "How many items are left?",
              answer: "0",
              check: {
                expr: "len(stack)",
                expected: "0",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: 5,
                      },
                    ],
                  },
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
        label: 'Queue: ops = ["ink", "pen", "pop", "nib", "pop", "pop"]',
        program: "queue-ops",
        setup: 'ops = ["ink", "pen", "pop", "nib", "pop", "pop"]',
        lines: "selected",
        steps: [
          {
            line: 3,
            caption: "Start with an empty queue. Items join on the right and leave on the left.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: null,
                      },
                    ],
                  },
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
            line: 8,
            caption: "Enqueue `ink` at the back.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "queue",
                    cells: ["ink"],
                    pointers: [],
                    highlight: [0],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Enqueue `pen` behind `ink`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "queue",
                    cells: ["ink", "pen"],
                    pointers: [],
                    highlight: [1],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Dequeue: `ink` has waited longest, so it leaves from the front.",
            ask: {
              kind: "choice",
              prompt: "Which item does this dequeue remove?",
              options: ["ink", "pen"],
              answer: "ink",
              check: {
                expr: "list(queue)",
                expected: "['pen']",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "queue",
                    cells: ["pen"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Enqueue `nib` behind `pen`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "queue",
                    cells: ["pen", "nib"],
                    pointers: [],
                    highlight: [1],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Dequeue: `pen` leaves, though `nib` arrived later.",
            ask: {
              kind: "choice",
              prompt: "Which item does this dequeue remove?",
              options: ["pen", "nib"],
              answer: "pen",
              check: {
                expr: "list(queue)",
                expected: "['nib']",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "queue",
                    cells: ["nib"],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Dequeue: `nib` leaves. Same calls as the stack, opposite order out.",
            ask: {
              kind: "value",
              prompt: "How many items are left?",
              answer: "0",
              check: {
                expr: "len(queue)",
                expected: "0",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ops",
                    cells: ["ink", "pen", "pop", "nib", "pop", "pop"],
                    pointers: [
                      {
                        name: "op",
                        index: 5,
                      },
                    ],
                  },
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

  problems: [],

  exercises: [
    {
      id: "stack-class",
      kind: "code",
      title: "A Stack class",
      subskills: ["list-stack", "operations-and-order"],
      statement: [
        "A canteen's plate dispenser only ever gives out the plate on top.",
        "Write a `Stack` class with `push(x)`, `pop()`, which removes and returns the top item, `peek()`, which returns the top item without removing it, and `is_empty()`, which returns `True` or `False`. Store the items in a list and keep push and pop O(1). `pop` and `peek` on an empty stack must raise `IndexError`, as a list does.",
      ],
      starter: py`
        class Stack:
            pass
      `,
      tests: [
        {
          setup: "s = Stack()\nfor x in [5, 1, 7]:\n    s.push(x)",
          call: "[s.pop(), s.pop(), s.pop()]",
          expected: "[7, 1, 5]",
        },
        {
          setup: "s = Stack()\ns.push(3)\ns.push(4)\ntop = s.peek()",
          call: "[top, s.pop(), s.pop()]",
          expected: "[4, 4, 3]",
        },
        {
          setup: "s = Stack()\ne1 = s.is_empty()\ns.push(0)\ne2 = s.is_empty()",
          call: "[e1, e2]",
          expected: "[True, False]",
        },
        {
          setup: "s = Stack()\ns.push(2)\ns.pop()",
          call: "s.is_empty() is True",
          expected: "True",
        },
        {
          setup: "a = Stack()\nb = Stack()\na.push(1)",
          call: "b.is_empty()",
          expected: "True",
        },
        { setup: "s = Stack()", call: "s.pop()", raises: "IndexError" },
      ],
      reference: py`
        class Stack:
            def __init__(self):
                self.items = []

            def push(self, x):
                self.items.append(x)

            def pop(self):
                return self.items.pop()

            def peek(self):
                return self.items[-1]

            def is_empty(self):
                return len(self.items) == 0
      `,
      wrong: [
        {
          why: "Makes `items` a class attribute, so every stack shares one list and a push onto one shows up in all of them.",
          code: py`
            class Stack:
                items = []

                def push(self, x):
                    self.items.append(x)

                def pop(self):
                    return self.items.pop()

                def peek(self):
                    return self.items[-1]

                def is_empty(self):
                    return len(self.items) == 0
          `,
        },
        {
          why: "`peek` calls `pop`, so reading the top also removes it.",
          code: py`
            class Stack:
                def __init__(self):
                    self.items = []

                def push(self, x):
                    self.items.append(x)

                def pop(self):
                    return self.items.pop()

                def peek(self):
                    return self.items.pop()

                def is_empty(self):
                    return len(self.items) == 0
          `,
        },
        {
          why: "Pops from index 0 while pushing at the end, so the oldest item comes out first: a queue.",
          code: py`
            class Stack:
                def __init__(self):
                    self.items = []

                def push(self, x):
                    self.items.append(x)

                def pop(self):
                    return self.items.pop(0)

                def peek(self):
                    return self.items[0]

                def is_empty(self):
                    return len(self.items) == 0
          `,
        },
        {
          why: "`is_empty` tests `len(self.items) > 0`, the wrong way round, so it says a stack with items is empty and an empty one is not.",
          code: py`
            class Stack:
                def __init__(self):
                    self.items = []

                def push(self, x):
                    self.items.append(x)

                def pop(self):
                    return self.items.pop()

                def peek(self):
                    return self.items[-1]

                def is_empty(self):
                    return len(self.items) > 0
          `,
        },
      ],
    },
    {
      id: "queue-class",
      kind: "code",
      title: "A Queue class",
      subskills: ["deque-queue", "operations-and-order"],
      statement: [
        "A clinic calls patients in the order they checked in.",
        "Write a `Queue` class with `enqueue(x)`, `dequeue()`, which removes and returns the item that has waited longest, `peek()`, which returns that item without removing it, and `is_empty()`. Keep the items in a `collections.deque` stored as `self.items`, so that both enqueue and dequeue are O(1). `dequeue` and `peek` on an empty queue must raise `IndexError`, as a deque does.",
      ],
      starter: py`
        from collections import deque


        class Queue:
            pass
      `,
      tests: [
        {
          setup: 'q = Queue()\nfor p in ["Ivo", "Mae", "Tom"]:\n    q.enqueue(p)',
          call: "[q.dequeue(), q.dequeue(), q.dequeue()]",
          expected: "['Ivo', 'Mae', 'Tom']",
        },
        {
          setup: "q = Queue()\nq.enqueue(1)\nq.enqueue(2)\nfront = q.peek()",
          call: "[front, q.dequeue(), q.peek()]",
          expected: "[1, 1, 2]",
        },
        {
          setup: "q = Queue()\ne1 = q.is_empty()\nq.enqueue(9)\ne2 = q.is_empty()\nq.dequeue()",
          call: "[e1, e2, q.is_empty()]",
          expected: "[True, False, True]",
        },
        {
          setup: "q = Queue()\nq.enqueue(1)",
          call: "type(q.items).__name__",
          expected: "'deque'",
        },
        { setup: "q = Queue()", call: "q.dequeue()", raises: "IndexError" },
      ],
      reference: py`
        from collections import deque


        class Queue:
            def __init__(self):
                self.items = deque()

            def enqueue(self, x):
                self.items.append(x)

            def dequeue(self):
                return self.items.popleft()

            def peek(self):
                return self.items[0]

            def is_empty(self):
                return len(self.items) == 0
      `,
      wrong: [
        {
          why: "Uses a list with `pop(0)`: the order is right, but every dequeue moves all the other items.",
          code: py`
            class Queue:
                def __init__(self):
                    self.items = []

                def enqueue(self, x):
                    self.items.append(x)

                def dequeue(self):
                    return self.items.pop(0)

                def peek(self):
                    return self.items[0]

                def is_empty(self):
                    return len(self.items) == 0
          `,
        },
        {
          why: "`peek` reads the back of the deque, which is the newest item, not the next one to leave.",
          code: py`
            from collections import deque


            class Queue:
                def __init__(self):
                    self.items = deque()

                def enqueue(self, x):
                    self.items.append(x)

                def dequeue(self):
                    return self.items.popleft()

                def peek(self):
                    return self.items[-1]

                def is_empty(self):
                    return len(self.items) == 0
          `,
        },
        {
          why: "Dequeues with `pop`, so the newest patient is called first.",
          code: py`
            from collections import deque


            class Queue:
                def __init__(self):
                    self.items = deque()

                def enqueue(self, x):
                    self.items.append(x)

                def dequeue(self):
                    return self.items.pop()

                def peek(self):
                    return self.items[0]

                def is_empty(self):
                    return len(self.items) == 0
          `,
        },
      ],
    },
    {
      id: "reverse-with-stack",
      kind: "code",
      title: "reverse_with_stack(items)",
      subskills: ["operations-and-order", "list-stack"],
      statement: [
        "A playlist app wants a button that plays the list backwards.",
        "Write `reverse_with_stack(items)`, which returns a new list with the items in reverse order and leaves `items` unchanged. Use only a stack: push every item, then pop them all. Do not use slicing, `reversed` or `reverse`.",
      ],
      starter: py`
        def reverse_with_stack(items):
            pass
      `,
      forbidden: ["reversed", "reverse"],
      tests: [
        { call: 'reverse_with_stack(["a", "b", "c"])', expected: "['c', 'b', 'a']" },
        { call: "reverse_with_stack([])", expected: "[]" },
        { call: "reverse_with_stack([7])", expected: "[7]" },
        {
          setup: "data = [1, 2, 3, 4]\nout = reverse_with_stack(data)",
          call: "[out, data]",
          expected: "[[4, 3, 2, 1], [1, 2, 3, 4]]",
        },
      ],
      reference: py`
        def reverse_with_stack(items):
            stack = []
            for x in items:
                stack.append(x)
            out = []
            while stack:
                out.append(stack.pop())
            return out
      `,
      wrong: [
        {
          why: "Pops straight from `items`, so the caller's list is emptied.",
          code: py`
            def reverse_with_stack(items):
                out = []
                while items:
                    out.append(items.pop())
                return out
          `,
        },
        {
          why: "Takes items from the front with `pop(0)`, which is a queue, so the order comes back unchanged.",
          code: py`
            def reverse_with_stack(items):
                stack = []
                for x in items:
                    stack.append(x)
                out = []
                while stack:
                    out.append(stack.pop(0))
                return out
          `,
        },
        {
          why: "Uses `reversed`, which the task rules out: the point is to let the stack do the reversing.",
          code: py`
            def reverse_with_stack(items):
                return list(reversed(items))
          `,
        },
      ],
    },
  ],

  defence: [
    '"Which item does your structure give back next, and which words in the task told you that order?"',
    '"What does each operation cost, and what would change if you used the other end of the list?"',
    '"What happens when someone removes from it while it is empty?"',
    '"Why a `deque` and not a list for this queue?"',
  ],
} satisfies SubconceptInput;
