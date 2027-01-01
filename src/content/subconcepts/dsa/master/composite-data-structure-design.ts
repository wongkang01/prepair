// DSA-M8.1 Composite Data Structure Design: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.design.composite-data-structure-design",
  code: "DSA-M8.1",
  track: "dsa",
  tier: "master",
  subtier: 3,
  pattern: "Design",
  name: "Composite Data Structure Design",
  summary:
    "List the operations a class must support and the cost each must meet, then pair structures so that each covers the other's slow operation, and keep them in step in every method.",
  buildsOn: [
    "dsa.lookup-structures.dictionaries-and-sets",
    "dsa.linked-lists.traversal-and-deletion",
    "dsa.object-oriented-programming.encapsulation-and-invariants",
  ],
  followedBy: [],

  triggers: [
    "design a class that supports",
    "each operation in O(1)",
    "least recently used",
    "get a random element",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Start a design question by listing every operation and the cost it must meet. Then find, for each operation, a structure that does it fast. When no single structure covers them all, use two, and let one point into the other.",
      },
      {
        kind: "text",
        text: "A dictionary finds anything by key in O(1) on average, but has no positions and no order you can rearrange. A list reads any index and adds or removes at its end in O(1), but finding a value or removing from the middle is O(n). A doubly linked list unlinks a node in O(1) once you hold it, but cannot find it. A queue that must also answer whether someone is waiting pairs a `deque` with a set of the names in it.",
      },
      {
        kind: "text",
        text: "Every method that changes one structure must change the other in the same call. Write each method as a list of updates to both, and check it against the edge cases: the only element, the first, the last.",
      },
      {
        kind: "text",
        text: "In a doubly linked list, a dummy head and a dummy tail give every real node a neighbour on both sides, so inserting and unlinking need no special cases. Python's `collections.OrderedDict` already pairs a dictionary with such a list; `move_to_end` and `popitem(last=False)` are O(1). Be ready to defend each operation's cost, and say what could make it slower.",
      },
    ],
    links: [],
    references: [
      {
        title: "Python library: collections",
        url: "https://docs.python.org/3/library/collections.html",
      },
    ],
  },

  rubric: {
    subskills: [
      {
        id: "ops-first",
        title: "Operations and costs first",
        statement:
          "List the required operations and the target cost of each before choosing structures.",
        opening:
          '"A drawing app must support doing an action, undo and redo, where a new action wipes out everything that could be redone. What do you write down before you pick a structure?"',
        level4:
          '"A table of operations against target costs: do, undo and redo, each O(1). I also write down the rules that shape the design: undo with nothing done and redo with nothing undone do nothing, and a new action throws away the redo list. Then I check candidates against every row. Two stacks fit: one holds actions I can undo and one actions I can redo, so undo pops the first and pushes onto the second, redo does the reverse, and a new action pushes onto the first and clears the second. Clearing costs one step per action dropped, but each of those got there through one undo, so over any run it averages out to O(1) per call. One list with a cursor also works, cutting off everything after the cursor on a new action. Writing the table first stops me building a structure that is fast for the wrong operation."',
        belowLevel4:
          "The player reaches for a structure before listing the operations, or lists the operations without a target cost for each.",
      },
      {
        id: "combine",
        title: "Pair two structures",
        statement: "Combine two structures so that each covers the other's slow operation.",
        opening:
          '"A hotel keeps its free rooms. Check-in must hand out the lowest-numbered free room, and check-out must refuse a room that is already free, both fast. Which structures do you use, and what does each cover?"',
        level4:
          '"A min-heap of free rooms gives the lowest at check-in in O(log n), but asking whether room 214 is in it means scanning the heap, O(n). A set answers that in O(1) on average, but finding its smallest room is O(n). So I keep both over the same rooms: check-in pops the heap and removes that room from the set; check-out looks in the set, refuses a room already there, and otherwise adds the room to both. Check-in and check-out are O(log n), the free test O(1) on average, and the price is a second copy of every free room and two structures to keep in step. Check-in with no free rooms must say so, because popping an empty heap raises `IndexError`. A sorted list with binary search also finds the lowest room fast, but inserting into it is O(n)."',
        belowLevel4:
          "The player picks one structure and accepts O(n) for the other operation, or keeps both but updates only one of them at check-in or check-out.",
        followUps: [
          {
            when: "The player keeps only the heap and checks a room with `in`.",
            ask: '"What does `room in heap` cost with 300 rooms free, and which structure answers it in O(1)?"',
          },
        ],
      },
      {
        id: "consistent",
        title: "Keep them in step",
        statement: "Keep the structures consistent in every method.",
        opening:
          '"A car park keeps a dictionary from number plate to bay and a set of empty bays. Walk me through moving a car to another bay, including when the driver asks for the bay the car is already in."',
        level4:
          "\"I check everything before I change anything: the plate must be in the dictionary, and the new bay must be empty or be the car's own bay. If it is the car's own bay, I return at once. Without that, taking the new bay out of the empty set raises `KeyError`, because the car's own bay is not empty. Otherwise I remove the new bay from the empty set, add the old bay to it, and write the new bay against the plate. A refused move returns before any write, so it leaves both structures as they were. After each method I check the invariant: no bay is both empty and taken, and together they cover every bay once. Each step is O(1) on average.\"",
        belowLevel4:
          "The player updates one structure and forgets the other, breaks the move when the car stays in its own bay, or changes one structure before refusing the move.",
      },
      {
        id: "dll",
        title: "Linked list or OrderedDict",
        statement:
          "Implement a doubly linked list with sentinel nodes, or justify using `OrderedDict`.",
        opening:
          '"Why do your linked list nodes need a `prev` pointer, and what do the two sentinel nodes buy you?"',
        level4:
          '"To unlink a node I hold, I must point its predecessor past it, and with a singly linked list I would have to walk from the head to find that predecessor, which is O(n). With `prev` it is two assignments. The sentinels are a dummy head and a dummy tail that are never removed, so every real node has a neighbour on both sides: unlinking is always `node.prev.next = node.next` and `node.next.prev = node.prev`, and inserting at the front never meets an empty list. Without them, the first, the last and the only node each need an `if`. In Python, `OrderedDict` gives the same thing ready-made, with `move_to_end` and `popitem(last=False)` in O(1); I would use it unless the interviewer wants the list written out or the nodes must carry extra data."',
        belowLevel4:
          "The player uses a singly linked list and walks to the predecessor, or writes special cases for the ends and misses one.",
      },
      {
        id: "defend-cost",
        title: "Defend every cost",
        statement: "Defend the cost of every operation.",
        opening:
          '"A fitness tracker keeps the last 1,000 heart-rate readings in a deque, with a running total beside it, so `average()` is O(1). Your interviewer says that is impossible, because an average has to add up 1,000 numbers. Defend the cost of each operation."',
        level4:
          '"`add` appends the reading to the deque and adds it to the total, and when the deque holds 1,001 readings it pops the oldest from the left and subtracts it. That is a fixed number of steps, because `deque.popleft` is O(1), where `list.pop(0)` would shift every reading. `average` divides the total by the length, O(1), and nothing loops over the readings. The total stays right because every method that changes the deque changes the total in the same call. Edge cases: no readings yet, where I return `None` rather than divide by zero, and float readings, where adding and subtracting leaves a small error in the total, so I keep whole numbers or rebuild the total now and then. Space is the 1,000 readings."',
        belowLevel4:
          'The player says "deques are fast" with no reason, or misses a hidden O(n) step such as `list.pop(0)` or a `sum` over the readings.',
      },
    ],
  },

  drills: [
    {
      id: "list-only-raffle",
      type: "trace",
      title: "A raffle kept in one list",
      subskills: ["ops-first", "combine"],
      prompt: [
        "A raffle lets people enter once, withdraw, and have a winner drawn. `draw(k)` is given a random number `k` by the caller. This first version keeps everything in one list.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        class ListRaffle:
            def __init__(self):
                self.names = []

            def enter(self, name):
                for n in self.names:
                    if n == name:
                        return False
                self.names.append(name)
                return True

            def withdraw(self, name):
                for i in range(len(self.names)):
                    if self.names[i] == name:
                        self.names.pop(i)
                        return True
                return False

            def draw(self, k):
                return self.names[k % len(self.names)]


        r = ListRaffle()
        for name in ["ivy", "jon", "kai", "lea", "max", "ned"]:
            r.enter(name)
        print(r.withdraw("max"), r.draw(7))
        print(r.names)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`True kai`, then `['ivy', 'jon', 'kai', 'lea', 'ned']`.",
          check: { kind: "stdout", expected: "True kai\n['ivy', 'jon', 'kai', 'lea', 'ned']\n" },
        },
        {
          question: "How many times does line 7 run while the six names enter?",
          answer: "15: 0 + 1 + 2 + 3 + 4 + 5, each new name compared with everyone already in.",
          check: { kind: "runs", line: 7, expected: 15 },
        },
        {
          question: "How many times does line 14 run in `withdraw`?",
          answer: "5: `max` is the fifth name.",
          check: { kind: "runs", line: 14, expected: 5 },
        },
        {
          question:
            "What does each of the three methods cost with n people in the raffle, and why?",
          answer:
            "`enter` is O(n), because it compares the name with everyone already in. `withdraw` is O(n), to find the name and again for `pop(i)` to shift the names after it. `draw` is O(1), because a list reads any index directly.",
          check: { kind: "judged" },
        },
        {
          question:
            "You redesign the class for a raffle with a million people, who enter and withdraw all day. What target cost do you write beside each method before you choose a structure?",
          answer:
            "O(1) for all three, on average, so that no call depends on how many people are in.",
          check: { kind: "judged" },
        },
        {
          question:
            "Suppose `names` became a set, with each method rewritten to suit. Which methods would get faster, which would get slower, and why?",
          answer:
            "`enter` and `withdraw` would be O(1) on average, because a set finds and removes a name without a scan. `draw` would be O(n): a set has no positions, so the names must be copied or walked to reach number `k`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "raffle-withdraw",
      type: "implement",
      title: "Raffle.withdraw(name)",
      subskills: ["consistent", "combine"],
      prompt: [
        "`Raffle` keeps the entrants in the list `names`, and `where` maps each name to its index in `names`.",
        "Write `withdraw(name)`. It removes `name` and returns `True`, or returns `False` if `name` has not entered. It must run in O(1) on average, so it may not use `list.remove` or `list.index`, and it must leave `where` and `names` in step: the same names, and each name's index right.",
      ],
      starter: py`
        class Raffle:
            def __init__(self):
                self.names = []
                self.where = {}

            def enter(self, name):
                if name in self.where:
                    return False
                self.where[name] = len(self.names)
                self.names.append(name)
                return True

            def withdraw(self, name):
                pass

            def draw(self, k):
                return self.names[k % len(self.names)]
      `,
      forbidden: ["remove", "index"],
      tests: [
        {
          setup:
            'def ok(r):\n    return len(r.names) == len(r.where) and all(r.where[n] == i for i, n in enumerate(r.names))\nr = Raffle()\nfor n in ["ann", "bo", "cat", "dan"]:\n    r.enter(n)',
          call: '(r.withdraw("bo"), ok(r), sorted(r.names))',
          expected: '(True, True, ["ann", "cat", "dan"])',
        },
        {
          setup:
            'def ok(r):\n    return len(r.names) == len(r.where) and all(r.where[n] == i for i, n in enumerate(r.names))\nr = Raffle()\nfor n in ["ann", "bo", "cat"]:\n    r.enter(n)',
          call: '(r.withdraw("cat"), ok(r), sorted(r.names))',
          expected: '(True, True, ["ann", "bo"])',
        },
        {
          setup:
            'def ok(r):\n    return len(r.names) == len(r.where) and all(r.where[n] == i for i, n in enumerate(r.names))\nr = Raffle()\nr.enter("ann")',
          call: '(r.withdraw("zed"), ok(r), r.names)',
          expected: '(False, True, ["ann"])',
        },
        {
          setup: 'r = Raffle()\nr.enter("ann")',
          call: '(r.withdraw("ann"), r.names, r.where)',
          expected: "(True, [], {})",
        },
        {
          setup: 'r = Raffle()\nr.enter("ann")\nr.enter("bo")\nr.withdraw("ann")',
          call: '(r.enter("ann"), r.withdraw("ann"), r.withdraw("ann"))',
          expected: "(True, True, False)",
        },
        {
          setup:
            'def ok(r):\n    return len(r.names) == len(r.where) and all(r.where[n] == i for i, n in enumerate(r.names))\nr = Raffle()\nfor n in ["ann", "bo", "cat", "dan", "eve"]:\n    r.enter(n)\nfor n in ["ann", "dan", "bo"]:\n    r.withdraw(n)',
          call: "(ok(r), sorted(r.names))",
          expected: '(True, ["cat", "eve"])',
        },
      ],
      reference: py`
        class Raffle:
            def __init__(self):
                self.names = []
                self.where = {}

            def enter(self, name):
                if name in self.where:
                    return False
                self.where[name] = len(self.names)
                self.names.append(name)
                return True

            def withdraw(self, name):
                if name not in self.where:
                    return False
                i = self.where[name]
                last = self.names[-1]
                self.names[i] = last
                self.where[last] = i
                self.names.pop()
                del self.where[name]
                return True

            def draw(self, k):
                return self.names[k % len(self.names)]
      `,
      wrong: [
        {
          why: "Moves the last name into the hole but never records its new index, so `where` points it at a slot that no longer exists.",
          code: py`
            class Raffle:
                def __init__(self):
                    self.names = []
                    self.where = {}

                def enter(self, name):
                    if name in self.where:
                        return False
                    self.where[name] = len(self.names)
                    self.names.append(name)
                    return True

                def withdraw(self, name):
                    if name not in self.where:
                        return False
                    i = self.where[name]
                    self.names[i] = self.names[-1]
                    self.names.pop()
                    del self.where[name]
                    return True

                def draw(self, k):
                    return self.names[k % len(self.names)]
          `,
        },
        {
          why: "Deletes the name from `where` before writing the moved name's index. When the name withdrawn is the last one, that write puts it straight back.",
          code: py`
            class Raffle:
                def __init__(self):
                    self.names = []
                    self.where = {}

                def enter(self, name):
                    if name in self.where:
                        return False
                    self.where[name] = len(self.names)
                    self.names.append(name)
                    return True

                def withdraw(self, name):
                    if name not in self.where:
                        return False
                    i = self.where[name]
                    del self.where[name]
                    last = self.names[-1]
                    self.names[i] = last
                    self.where[last] = i
                    self.names.pop()
                    return True

                def draw(self, k):
                    return self.names[k % len(self.names)]
          `,
        },
        {
          why: "Pops the last name first and then writes it into the hole, which raises `IndexError` when the name withdrawn was itself the last one.",
          code: py`
            class Raffle:
                def __init__(self):
                    self.names = []
                    self.where = {}

                def enter(self, name):
                    if name in self.where:
                        return False
                    self.where[name] = len(self.names)
                    self.names.append(name)
                    return True

                def withdraw(self, name):
                    if name not in self.where:
                        return False
                    i = self.where.pop(name)
                    last = self.names.pop()
                    self.names[i] = last
                    self.where[last] = i
                    return True

                def draw(self, k):
                    return self.names[k % len(self.names)]
          `,
        },
        {
          why: "Removes the name from the list only, so a withdrawn name can never enter again.",
          code: py`
            class Raffle:
                def __init__(self):
                    self.names = []
                    self.where = {}

                def enter(self, name):
                    if name in self.where:
                        return False
                    self.where[name] = len(self.names)
                    self.names.append(name)
                    return True

                def withdraw(self, name):
                    if name not in self.where:
                        return False
                    i = self.where[name]
                    last = self.names[-1]
                    self.names[i] = last
                    self.where[last] = i
                    self.names.pop()
                    return True

                def draw(self, k):
                    return self.names[k % len(self.names)]
          `,
        },
      ],
    },
    {
      id: "contacts-change",
      type: "implement",
      title: "Contacts.change(name, number)",
      subskills: ["consistent", "combine"],
      prompt: [
        "`Contacts` answers both who has a number and what someone's number is in O(1), so it keeps two dictionaries: `by_name` from name to number and `by_number` from number to name. Every name has one number and every number one owner.",
        "Write `change(name, number)`, which gives `name` the new `number`. It returns `False` and changes nothing if `name` is unknown or `number` belongs to someone else. Otherwise it returns `True`, and the old number is free for anyone to take.",
      ],
      starter: py`
        class Contacts:
            def __init__(self):
                self.by_name = {}
                self.by_number = {}

            def add(self, name, number):
                if name in self.by_name or number in self.by_number:
                    return False
                self.by_name[name] = number
                self.by_number[number] = name
                return True

            def change(self, name, number):
                pass

            def owner(self, number):
                return self.by_number.get(number)
      `,
      tests: [
        {
          setup: 'c = Contacts()\nc.add("ana", "0711")\nc.add("bo", "0722")',
          call: '(c.change("ana", "0799"), c.by_name, c.by_number)',
          expected: '(True, {"ana": "0799", "bo": "0722"}, {"0722": "bo", "0799": "ana"})',
        },
        {
          setup: 'c = Contacts()\nc.add("ana", "0711")\nc.add("bo", "0722")',
          call: '(c.change("ana", "0722"), c.by_name, c.by_number)',
          expected: '(False, {"ana": "0711", "bo": "0722"}, {"0711": "ana", "0722": "bo"})',
        },
        {
          setup: 'c = Contacts()\nc.add("ana", "0711")\nc.add("bo", "0722")',
          call: '(c.change("ana", "0711"), c.by_name, c.by_number)',
          expected: '(True, {"ana": "0711", "bo": "0722"}, {"0711": "ana", "0722": "bo"})',
        },
        {
          setup: 'c = Contacts()\nc.add("ana", "0711")',
          call: '(c.change("cy", "0733"), c.by_name, c.by_number)',
          expected: '(False, {"ana": "0711"}, {"0711": "ana"})',
        },
        {
          setup: 'c = Contacts()\nc.add("ana", "0711")\nc.add("bo", "0722")',
          call: '(c.change("ana", "0799"), c.add("cy", "0711"), c.owner("0711"), c.owner("0799"))',
          expected: '(True, True, "cy", "ana")',
        },
      ],
      reference: py`
        class Contacts:
            def __init__(self):
                self.by_name = {}
                self.by_number = {}

            def add(self, name, number):
                if name in self.by_name or number in self.by_number:
                    return False
                self.by_name[name] = number
                self.by_number[number] = name
                return True

            def change(self, name, number):
                if name not in self.by_name:
                    return False
                if self.by_number.get(number, name) != name:
                    return False
                del self.by_number[self.by_name[name]]
                self.by_name[name] = number
                self.by_number[number] = name
                return True

            def owner(self, number):
                return self.by_number.get(number)
      `,
      alsoAccepted: [
        py`
          class Contacts:
              def __init__(self):
                  self.by_name = {}
                  self.by_number = {}

              def add(self, name, number):
                  if name in self.by_name or number in self.by_number:
                      return False
                  self.by_name[name] = number
                  self.by_number[number] = name
                  return True

              def change(self, name, number):
                  old = self.by_name.get(name)
                  if old is None:
                      return False
                  if number == old:
                      return True
                  if number in self.by_number:
                      return False
                  del self.by_number[old]
                  self.by_name[name] = number
                  self.by_number[number] = name
                  return True

              def owner(self, number):
                  return self.by_number.get(number)
        `,
      ],
      wrong: [
        {
          why: "Writes the new number into both dictionaries but never removes the old one from `by_number`, so the old number still has an owner and nobody else can take it.",
          code: py`
            class Contacts:
                def __init__(self):
                    self.by_name = {}
                    self.by_number = {}

                def add(self, name, number):
                    if name in self.by_name or number in self.by_number:
                        return False
                    self.by_name[name] = number
                    self.by_number[number] = name
                    return True

                def change(self, name, number):
                    if name not in self.by_name:
                        return False
                    if self.by_number.get(number, name) != name:
                        return False
                    self.by_name[name] = number
                    self.by_number[number] = name
                    return True

                def owner(self, number):
                    return self.by_number.get(number)
          `,
        },
        {
          why: "Deletes the old number after writing the new one. When the new number is the old one, that delete removes the entry just written.",
          code: py`
            class Contacts:
                def __init__(self):
                    self.by_name = {}
                    self.by_number = {}

                def add(self, name, number):
                    if name in self.by_name or number in self.by_number:
                        return False
                    self.by_name[name] = number
                    self.by_number[number] = name
                    return True

                def change(self, name, number):
                    if name not in self.by_name:
                        return False
                    if self.by_number.get(number, name) != name:
                        return False
                    old = self.by_name[name]
                    self.by_name[name] = number
                    self.by_number[number] = name
                    del self.by_number[old]
                    return True

                def owner(self, number):
                    return self.by_number.get(number)
          `,
        },
        {
          why: "Never checks who owns the new number, so it takes another person's number and leaves that person pointing at a number that names someone else.",
          code: py`
            class Contacts:
                def __init__(self):
                    self.by_name = {}
                    self.by_number = {}

                def add(self, name, number):
                    if name in self.by_name or number in self.by_number:
                        return False
                    self.by_name[name] = number
                    self.by_number[number] = name
                    return True

                def change(self, name, number):
                    if name not in self.by_name:
                        return False
                    del self.by_number[self.by_name[name]]
                    self.by_name[name] = number
                    self.by_number[number] = name
                    return True

                def owner(self, number):
                    return self.by_number.get(number)
          `,
        },
      ],
    },
    {
      id: "recent-tabs",
      type: "trace",
      title: "Recent tabs in a dictionary and a linked list",
      subskills: ["dll", "consistent"],
      prompt: [
        "A browser lists open tabs from most to least recently used. `touch` moves a tab to the front, opening it if needed, and `close` removes it. `where` maps each tab to its node, and `head` and `tail` are sentinel nodes that hold no tab.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        class Node:
            def __init__(self, key):
                self.key = key
                self.prev = None
                self.next = None


        class RecentTabs:
            def __init__(self):
                self.head = Node(None)
                self.tail = Node(None)
                self.head.next = self.tail
                self.tail.prev = self.head
                self.where = {}

            def _unlink(self, node):
                node.prev.next = node.next
                node.next.prev = node.prev

            def _push_front(self, node):
                node.prev = self.head
                node.next = self.head.next
                self.head.next.prev = node
                self.head.next = node

            def touch(self, key):
                if key in self.where:
                    node = self.where[key]
                    self._unlink(node)
                else:
                    node = Node(key)
                    self.where[key] = node
                self._push_front(node)

            def close(self, key):
                node = self.where.pop(key)
                self._unlink(node)

            def oldest(self):
                return self.tail.prev.key

            def order(self):
                keys = []
                node = self.head.next
                while node is not self.tail:
                    keys.append(node.key)
                    node = node.next
                return keys


        tabs = RecentTabs()
        for key in ["mail", "docs", "maps", "docs", "news"]:
            tabs.touch(key)
        print(tabs.order(), tabs.oldest())
        tabs.close("mail")
        print(tabs.order(), tabs.oldest(), len(tabs.where))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer:
            "`['news', 'docs', 'maps', 'mail'] mail`, then `['news', 'docs', 'maps'] maps 3`.",
          check: {
            kind: "stdout",
            expected: "['news', 'docs', 'maps', 'mail'] mail\n['news', 'docs', 'maps'] maps 3\n",
          },
        },
        {
          question: 'After the second `touch("docs")`, which tab is just after `head`?',
          format: "A tab",
          answer: "`docs`: touching a tab moves it to the front, even when it is already open.",
          check: {
            kind: "value",
            expr: "tabs.head.next.key",
            expected: '"docs"',
            at: { line: 53, moment: "after", when: 'key == "docs"', hit: 2 },
          },
        },
        {
          question: 'After the second `touch("docs")`, which tab is just before `tail`?',
          format: "A tab",
          answer: "`mail`, the tab touched longest ago.",
          check: {
            kind: "value",
            expr: "tabs.tail.prev.key",
            expected: '"mail"',
            at: { line: 53, moment: "after", when: 'key == "docs"', hit: 2 },
          },
        },
        {
          question: 'When `close("mail")` unlinks its node, what is `node.prev.key`?',
          answer: "`maps`, the tab touched just after `mail` and not since.",
          check: {
            kind: "value",
            expr: "node.prev.key",
            expected: '"maps"',
            at: { line: 17, when: 'node.key == "mail"' },
          },
        },
        {
          question: "At the same moment, what is `node.next.key`?",
          answer:
            "`None`: the node after `mail` is the tail sentinel, so the same two lines unlink it with no special case.",
          check: {
            kind: "value",
            expr: "node.next.key",
            expected: "None",
            at: { line: 17, when: 'node.key == "mail"' },
          },
        },
        {
          question: "How many times does `_push_front` run?",
          answer: "5, once per `touch`, whether the tab is new or already open.",
          check: { kind: "runs", line: 21, expected: 5 },
        },
        {
          question:
            "Suppose there were no sentinels: `head` and `tail` are the first and last real nodes, or `None` when no tab is open. Which lines would then need an `if`, and why?",
          answer:
            "Lines 17 and 18, because the first node has no `prev` and the last has no `next`. Line 23, because an empty list has no first node. Line 40, because an empty list has no last node.",
          check: { kind: "judged" },
        },
        {
          question:
            "How would you write `touch` and `close` with a `collections.OrderedDict`, and when would you still write the linked list out?",
          answer:
            "`touch` stores the tab if it is new, then calls `move_to_end(key, last=False)`; `close` is `del`. Keeping the newest tab at the other end works too. Write the list out when the interviewer asks for the mechanism, or when a node must carry more than a key.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "evicted",
      type: "predict",
      title: "Which thumbnail is dropped",
      subskills: ["combine", "defend-cost"],
      prompt: [
        "A photo viewer keeps at most three thumbnails. Viewing a photo makes it the most recently used; when a fourth photo is viewed, the least recently used thumbnail is dropped. This version keeps the photos in one list, least recent first.",
        "Give the output without running the code.",
      ],
      program: py`
        class Thumbs:
            def __init__(self, capacity):
                self.capacity = capacity
                self.recent = []

            def view(self, photo):
                evicted = None
                if photo in self.recent:
                    self.recent.remove(photo)
                elif len(self.recent) == self.capacity:
                    evicted = self.recent.pop(0)
                self.recent.append(photo)
                return evicted


        t = Thumbs(3)
        for photo in ["p1", "p2", "p3", "p1", "p4", "p2", "p5"]:
            out = t.view(photo)
            if out is not None:
                print(photo, "evicts", out)
        print(t.recent)
      `,
      expected: {
        kind: "prints",
        stdout: "p4 evicts p2\np2 evicts p3\np5 evicts p1\n['p4', 'p2', 'p5']\n",
      },
      explanation: [
        "Viewing `p1` again moves it to the back, so `p2` is the least recently used when `p4` arrives.",
        "`p2` comes back after it was dropped, so it is a new thumbnail and pushes out `p3`.",
        "The answers are right, but lines 8, 9 and 11 each walk or shift the list, O(n) per view. A dictionary from photo to node, with a doubly linked list for the order, makes every view O(1).",
      ],
    },
    {
      id: "no-sentinels",
      type: "predict",
      title: "Unlinking b, then a",
      subskills: ["dll"],
      prompt: [
        "Three nodes are linked in a row, and `unlink` takes one out.",
        "Give the output without running the code.",
      ],
      program: py`
        class Node:
            def __init__(self, key):
                self.key = key
                self.prev = None
                self.next = None


        def unlink(node):
            node.prev.next = node.next
            node.next.prev = node.prev


        a, b, c = Node("a"), Node("b"), Node("c")
        a.next, b.prev, b.next, c.prev = b, a, c, b
        unlink(b)
        print(a.next.key, c.prev.key)
        unlink(a)
        print(c.prev.key)
      `,
      expected: { kind: "raises", exception: "AttributeError", stdout: "c a\n" },
      explanation: [
        "Unlinking `b`, which has a node on both sides, works.",
        "`a` is the first node, so `a.prev` is `None`, and line 9 tries to set `None.next`: `AttributeError`.",
        "With the `if` of the second question, `unlink(a)` works, but it leaves `c.prev` as `None`, so the last line raises instead.",
        "With a dummy node before `a` and another after `c`, every real node has a neighbour on both sides, and the same two lines unlink any of them.",
      ],
      followUps: [
        {
          question: "Look at the changed program, with an `if` around line 9. What happens now?",
          line: 9,
          replacement: "if node.prev is not None:\n    node.prev.next = node.next",
          expected: { kind: "raises", exception: "AttributeError", stdout: "c a\n" },
        },
      ],
    },
    {
      id: "forgot-unlink",
      type: "predict",
      title: "Three tabs opened, one closed",
      subskills: ["consistent"],
      prompt: [
        "A browser keeps its open tabs in a dictionary and in a linked list, newest first. Every tab here is touched once, so this `touch` only has to open new tabs.",
        "Give the output without running the code.",
      ],
      program: py`
        class Node:
            def __init__(self, key):
                self.key = key
                self.prev = None
                self.next = None


        class RecentTabs:
            def __init__(self):
                self.head = Node(None)
                self.tail = Node(None)
                self.head.next = self.tail
                self.tail.prev = self.head
                self.where = {}

            def touch(self, key):
                node = Node(key)
                self.where[key] = node
                node.prev = self.head
                node.next = self.head.next
                self.head.next.prev = node
                self.head.next = node

            def close(self, key):
                del self.where[key]

            def oldest(self):
                return self.tail.prev.key


        tabs = RecentTabs()
        for key in ["wiki", "shop", "blog"]:
            tabs.touch(key)
        tabs.close("wiki")
        print(tabs.oldest(), len(tabs.where))
        tabs.close("wiki")
      `,
      expected: { kind: "raises", exception: "KeyError", stdout: "wiki 2\n" },
      explanation: [
        "`wiki` is gone from the dictionary, so `len(tabs.where)` is 2, but its node is still at the back of the list, so `oldest` still names it.",
        "Closing it a second time looks it up in the dictionary, which no longer has it: `KeyError`.",
        "The two structures now disagree. Every method has to update both, here by unlinking the node as well as deleting the key.",
      ],
      followUps: [
        {
          question:
            "Change line 25, using several lines if you need them, so that the program prints `shop 2` and then ends the same way as before.",
          line: 25,
          replacement:
            "node = self.where.pop(key)\nnode.prev.next = node.next\nnode.next.prev = node.prev",
          expected: { kind: "raises", exception: "KeyError", stdout: "shop 2\n" },
        },
      ],
    },
    {
      id: "cost-defence",
      type: "trace",
      title: "Counting the work per touch",
      subskills: ["defend-cost"],
      prompt: [
        "Both structures keep tabs from most to least recently used. `Recent` uses a dictionary and a linked list; `touch_list` uses a plain list. The loop touches n tabs in turn, three times round.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        class Node:
            def __init__(self, key):
                self.key = key
                self.prev = None
                self.next = None


        class Recent:
            def __init__(self):
                self.head = Node(None)
                self.tail = Node(None)
                self.head.next = self.tail
                self.tail.prev = self.head
                self.where = {}

            def touch(self, key):
                node = self.where.get(key)
                if node is None:
                    node = Node(key)
                    self.where[key] = node
                else:
                    node.prev.next = node.next
                    node.next.prev = node.prev
                node.prev = self.head
                node.next = self.head.next
                self.head.next.prev = node
                self.head.next = node


        def touch_list(recent, key):
            for i in range(len(recent)):
                if recent[i] == key:
                    recent.pop(i)
                    break
            recent.insert(0, key)


        for n in (4, 8):
            keys = [f"k{j}" for j in range(n)] * 3
            linked, plain = Recent(), []
            for key in keys:
                linked.touch(key)
                touch_list(plain, key)
            print(n, len(keys), plain[:2])
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`4 12 ['k3', 'k2']`, then `8 24 ['k7', 'k6']`.",
          check: { kind: "stdout", expected: "4 12 ['k3', 'k2']\n8 24 ['k7', 'k6']\n" },
        },
        {
          question: "With n = 4, how many times does line 32 run?",
          answer:
            "38: 0 + 1 + 2 + 3 = 6 in the first round, when every tab is new, then 4 for each of the 8 later touches, because the tab touched is always the last in the list.",
          check: { kind: "runs", line: 32, when: "n == 4", expected: 38 },
        },
        {
          question: "With n = 8, how many times does line 32 run?",
          answer: "156: 28 in the first round, then 8 for each of the 16 later touches.",
          check: { kind: "runs", line: 32, when: "n == 8", expected: 156 },
        },
        {
          question: "With n = 8, how many times does line 24 run?",
          answer: "24, exactly once per touch, whatever n is.",
          check: { kind: "runs", line: 24, when: "n == 8", expected: 24 },
        },
        {
          question: "What does one touch cost in each version with n tabs open, and why?",
          answer:
            "The list is O(n): up to n comparisons to find the tab, and `pop(i)` and `insert(0, ...)` shift up to n items. The linked version is O(1) on average: one dictionary lookup, at most one insert, and six pointer assignments.",
          check: { kind: "judged" },
        },
        {
          question:
            "Someone says the linked version is not really O(1), because `self.where.get` has to search. Answer them, and name one case where a dictionary does take longer.",
          answer:
            "A dictionary hashes the key and goes to one slot, so on average the number of tabs does not matter. It takes longer when many keys collide, or on the insert that makes it resize: that one copies every entry, but averages out to O(1) per insert.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "till-with-undo",
      type: "scenario",
      title: "A till that can take back a scan",
      subskills: ["ops-first", "combine"],
      prompt: [
        "A shop's till scans items one at a time, and the cashier can take scans back. Item names are strings. Write the class `Till`; a new till has nothing scanned.",
        "`scan(item)` records one more scan of `item`. `undo()` takes back the most recent scan that has not been taken back yet, as if it had never happened, so a second `undo()` takes back the one before it. It is never called when there is no scan left. `how_many(item)` returns how many scans of `item` there are now, and 0 for an item that has none. What `scan` and `undo` return does not matter.",
        "Every method must be O(1) on average. A hidden test scans 500 items and counts how many item names each single call has to look at. It allows at most 30.",
      ],
      starter: py`
        class Till:
            def __init__(self):
                pass

            def scan(self, item):
                pass

            def undo(self):
                pass

            def how_many(self, item):
                pass
      `,
      tests: [
        {
          setup: py`
            till = Till()
            for item in ["tea", "milk", "tea"]:
                till.scan(item)
          `,
          call: '(till.how_many("tea"), till.how_many("milk"), till.how_many("soap"))',
          expected: "(2, 1, 0)",
        },
        {
          setup: py`
            till = Till()
            for item in ["tea", "milk", "tea"]:
                till.scan(item)
            till.undo()
          `,
          call: '(till.how_many("tea"), till.how_many("milk"))',
          expected: "(1, 1)",
        },
        {
          setup: py`
            till = Till()
            for item in ["tea", "milk", "tea"]:
                till.scan(item)
            till.undo()
            till.undo()
          `,
          call: '(till.how_many("tea"), till.how_many("milk"))',
          expected: "(1, 0)",
        },
        {
          setup: py`
            till = Till()
            for item in ["tea", "milk", "tea"]:
                till.scan(item)
            till.undo()
            till.undo()
            till.scan("milk")
            till.scan("jam")
            till.undo()
          `,
          call: '(till.how_many("tea"), till.how_many("milk"), till.how_many("jam"))',
          expected: "(1, 1, 0)",
        },
        {
          setup: py`
            till, other = Till(), Till()
            till.scan("tea")
          `,
          call: '(till.how_many("tea"), other.how_many("tea"))',
          expected: "(1, 0)",
        },
        {
          setup: py`
            work = [0]

            class Item(str):
                def __eq__(self, other):
                    work[0] += 1
                    return str.__eq__(self, other)

                def __ne__(self, other):
                    work[0] += 1
                    return str.__ne__(self, other)

                def __hash__(self):
                    work[0] += 1
                    return str.__hash__(self)

            till = Till()
            most = 0

            def cost(method, *args):
                global most
                work[0] = 0
                result = method(*args)
                most = max(most, work[0])
                return result

            for i in range(500):
                cost(till.scan, Item(f"item{i % 50}"))
            counts = [cost(till.how_many, Item(name)) for name in ("item0", "item49", "soap")]
            cost(till.undo)
            counts.append(cost(till.how_many, Item("item49")))
          `,
          call: "(counts, most <= 30)",
          expected: "([10, 10, 0, 9], True)",
        },
      ],
      reference: py`
        class Till:
            def __init__(self):
                self.items = []
                self.counts = {}

            def scan(self, item):
                self.items.append(item)
                self.counts[item] = self.counts.get(item, 0) + 1

            def undo(self):
                self.counts[self.items.pop()] -= 1

            def how_many(self, item):
                return self.counts.get(item, 0)
      `,
      alsoAccepted: [
        py`
          class Till:
              def __init__(self):
                  self.done = []
                  self.counts = {}

              def scan(self, item):
                  now = self.counts.get(item, 0) + 1
                  self.done.append((item, now - 1))
                  self.counts[item] = now

              def undo(self):
                  item, before = self.done.pop()
                  self.counts[item] = before

              def how_many(self, item):
                  if item in self.counts:
                      return self.counts[item]
                  return 0
        `,
        py`
          class Till:
              def __init__(self):
                  self.last = None
                  self.counts = {}

              def scan(self, item):
                  self.last = (item, self.last)
                  if item not in self.counts:
                      self.counts[item] = 0
                  self.counts[item] += 1

              def undo(self):
                  item, self.last = self.last
                  self.counts[item] -= 1
                  if self.counts[item] == 0:
                      del self.counts[item]

              def how_many(self, item):
                  return self.counts.get(item, 0)
        `,
      ],
      wrong: [
        {
          why: "Keeps only a list, so `how_many` compares the item with all 500 scans.",
          code: py`
            class Till:
                def __init__(self):
                    self.items = []

                def scan(self, item):
                    self.items.append(item)

                def undo(self):
                    self.items.pop()

                def how_many(self, item):
                    return self.items.count(item)
          `,
        },
        {
          why: "Keeps only a dictionary of counts, which cannot say what was scanned last: `undo` takes the item that was new most recently, milk, instead of the second tea.",
          code: py`
            class Till:
                def __init__(self):
                    self.counts = {}

                def scan(self, item):
                    self.counts[item] = self.counts.get(item, 0) + 1

                def undo(self):
                    item = list(self.counts)[-1]
                    self.counts[item] -= 1
                    if self.counts[item] == 0:
                        del self.counts[item]

                def how_many(self, item):
                    return self.counts.get(item, 0)
          `,
        },
        {
          why: "Changes only the list in `undo`, so the count still includes the scan that was taken back.",
          code: py`
            class Till:
                def __init__(self):
                    self.items = []
                    self.counts = {}

                def scan(self, item):
                    self.items.append(item)
                    self.counts[item] = self.counts.get(item, 0) + 1

                def undo(self):
                    self.items.pop()

                def how_many(self, item):
                    return self.counts.get(item, 0)
          `,
        },
        {
          why: "Takes back the oldest scan instead of the most recent one.",
          code: py`
            class Till:
                def __init__(self):
                    self.items = []
                    self.counts = {}

                def scan(self, item):
                    self.items.append(item)
                    self.counts[item] = self.counts.get(item, 0) + 1

                def undo(self):
                    self.counts[self.items.pop(0)] -= 1

                def how_many(self, item):
                    return self.counts.get(item, 0)
          `,
        },
        {
          why: "Looks the count up without a default, so an item that was never scanned raises `KeyError`.",
          code: py`
            class Till:
                def __init__(self):
                    self.items = []
                    self.counts = {}

                def scan(self, item):
                    self.items.append(item)
                    self.counts[item] = self.counts.get(item, 0) + 1

                def undo(self):
                    self.counts[self.items.pop()] -= 1

                def how_many(self, item):
                    return self.counts[item]
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "order", type: "linked-list" },
      { id: "where", type: "mapping" },
    ],
    programs: [
      {
        id: "tabs",
        code: py`
          class Node:
              def __init__(self, key):
                  self.key = key
                  self.prev = None
                  self.next = None


          class RecentTabs:
              def __init__(self):
                  self.head = Node(None)
                  self.tail = Node(None)
                  self.head.next = self.tail
                  self.tail.prev = self.head
                  self.where = {}

              def touch(self, key):
                  if key in self.where:
                      node = self.where[key]
                      node.prev.next = node.next
                      node.next.prev = node.prev
                  else:
                      node = Node(key)
                      self.where[key] = node
                  node.prev = self.head
                  node.next = self.head.next
                  self.head.next.prev = node
                  self.head.next = node

              def close(self, key):
                  node = self.where.pop(key)
                  node.prev.next = node.next
                  node.next.prev = node.prev


          def play(tabs, calls):
              for op, key in calls:
                  if op == "touch":
                      tabs.touch(key)
                  else:
                      tabs.close(key)
        `,
        bind: [
          {
            type: "linked-list",
            pointers: [
              { name: "head", expr: "t.head" },
              { name: "tail", expr: "t.tail" },
              { name: "node", expr: "node" },
            ],
            value: "key",
            next: "next",
            prev: "prev",
          },
          {
            type: "mapping",
            tables: [{ kind: "dict", expr: '{k: "node " + k for k in t.where}' }],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "touch home, wiki, chat, wiki, then close home",
        program: "tabs",
        setup: "t = RecentTabs()",
        call: 'play(t, [("touch", "home"), ("touch", "wiki"), ("touch", "chat"), ("touch", "wiki"), ("close", "home")])',
        lines: "selected",
        steps: [
          {
            line: 22,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 22,
              },
            ],
            caption: "`home` is new: create its node.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: null,
                    prev: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 23,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 23,
              },
            ],
            caption: "Record the node in `where`.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: null,
                    prev: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["home", "node home"]],
                  },
                ],
              },
            ],
          },
          {
            line: 24,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 24,
              },
            ],
            caption: "Point its `prev` at the head sentinel.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: null,
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["home", "node home"]],
                  },
                ],
              },
            ],
          },
          {
            line: 25,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 25,
              },
            ],
            caption: "Point its `next` at the tail sentinel, the head's old next.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["home", "node home"]],
                  },
                ],
              },
            ],
          },
          {
            line: 26,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 26,
              },
            ],
            caption: "The tail sentinel points back to it.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["home", "node home"]],
                  },
                ],
              },
            ],
          },
          {
            line: 27,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 27,
              },
            ],
            caption: "The head points to it: `home` is the most recent tab.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n3",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["home", "node home"]],
                  },
                ],
              },
            ],
            returns: null,
          },
          {
            line: 22,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 22,
              },
            ],
            caption: "`wiki` is new: create its node.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n3",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n1",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: null,
                    prev: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["home", "node home"]],
                  },
                ],
              },
            ],
          },
          {
            line: 23,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 23,
              },
            ],
            caption: "Record the node in `where`.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n3",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n1",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: null,
                    prev: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 24,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 24,
              },
            ],
            caption: "Point its `prev` at the head sentinel.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n3",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n1",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: null,
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 25,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 25,
              },
            ],
            caption: "Point its `next` at `home`, the old first tab.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n3",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n1",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n3",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 26,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 26,
              },
            ],
            caption: "`home`, the old first tab, points back to it.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n3",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n3",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 27,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 27,
              },
            ],
            caption: "The head points to it: `wiki` is the most recent tab.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n3",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                    ],
                  },
                ],
              },
            ],
            returns: null,
          },
          {
            line: 22,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 22,
              },
            ],
            caption: "`chat` is new: create its node.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n3",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: null,
                    prev: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 23,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 23,
              },
            ],
            caption: "Record the node in `where`.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n3",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: null,
                    prev: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 24,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 24,
              },
            ],
            caption: "Point its `prev` at the head sentinel.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n3",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: null,
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 25,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 25,
              },
            ],
            caption: "Point its `next` at `wiki`, the old first tab.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n3",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: "n4",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 26,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 26,
              },
            ],
            caption: "`wiki`, the old first tab, points back to it.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n3",
                    prev: "n5",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: "n4",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 27,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 27,
              },
            ],
            caption: "The head points to it: `chat` is the most recent tab.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n5",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n3",
                    prev: "n5",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: "n4",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
            returns: null,
          },
          {
            line: 19,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 19,
              },
            ],
            caption:
              "`wiki` is already open. Its predecessor, `chat`, now skips over it to `home`.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n5",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n3",
                    prev: "n5",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: "n3",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 20,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 20,
              },
            ],
            caption:
              "`home` points back to `chat`. `wiki` is out of the list, though its own arrows still point at its old neighbours.",
            ask: {
              kind: "choice",
              prompt: "Did `where` change while `wiki` was unlinked?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "len(t.where)",
                expected: "3",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n5",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n3",
                    prev: "n5",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: "n3",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 24,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 24,
              },
            ],
            caption: "Point its `prev` at the head sentinel.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n5",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n3",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: "n3",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 25,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 25,
              },
            ],
            caption: "Point its `next` at `chat`, the old first tab.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n5",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n5",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: "n3",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 26,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 26,
              },
            ],
            caption: "`chat` points back to it.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n5",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n5",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: "n3",
                    prev: "n4",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 27,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 27,
              },
            ],
            caption: "The head points to it: `wiki` is first again.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n5",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: "n3",
                    prev: "n4",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["home", "node home"],
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
            returns: null,
          },
          {
            line: 30,
            stack: [
              {
                function: "play",
                line: 40,
              },
              {
                function: "close",
                line: 30,
              },
            ],
            caption: "Pop `home` from `where`. Its node is still in the list.",
            ask: {
              kind: "choice",
              prompt: "Is `home` still the last tab in the list?",
              options: ["Yes", "No"],
              answer: "Yes",
              check: {
                expr: "t.tail.prev.key",
                expected: "'home'",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n5",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: "n3",
                    prev: "n4",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 31,
            stack: [
              {
                function: "play",
                line: 40,
              },
              {
                function: "close",
                line: 31,
              },
            ],
            caption: "Its predecessor, `chat`, now skips over it to the tail.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n5",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: "n2",
                    prev: "n4",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 32,
            stack: [
              {
                function: "play",
                line: 40,
              },
              {
                function: "close",
                line: 32,
              },
            ],
            caption: "The tail points back to `chat`. The list and `where` agree again: two tabs.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n5",
                  },
                  {
                    id: "n3",
                    value: "home",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n4",
                    value: "wiki",
                    next: "n5",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "chat",
                    next: "n2",
                    prev: "n4",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["wiki", "node wiki"],
                      ["chat", "node chat"],
                    ],
                  },
                ],
              },
            ],
            returns: null,
          },
        ],
      },
      {
        id: "B",
        label: "touch cart, close it, touch help and login, then close help",
        program: "tabs",
        setup: "t = RecentTabs()",
        call: 'play(t, [("touch", "cart"), ("close", "cart"), ("touch", "help"), ("touch", "login"), ("close", "help")])',
        lines: "selected",
        steps: [
          {
            line: 22,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 22,
              },
            ],
            caption: "`cart` is new: create its node.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n3",
                    value: "cart",
                    next: null,
                    prev: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 23,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 23,
              },
            ],
            caption: "Record the node in `where`.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n3",
                    value: "cart",
                    next: null,
                    prev: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["cart", "node cart"]],
                  },
                ],
              },
            ],
          },
          {
            line: 24,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 24,
              },
            ],
            caption: "Point its `prev` at the head sentinel.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n3",
                    value: "cart",
                    next: null,
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["cart", "node cart"]],
                  },
                ],
              },
            ],
          },
          {
            line: 25,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 25,
              },
            ],
            caption: "Point its `next` at the tail sentinel, the head's old next.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n3",
                    value: "cart",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["cart", "node cart"]],
                  },
                ],
              },
            ],
          },
          {
            line: 26,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 26,
              },
            ],
            caption: "The tail sentinel points back to it.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "cart",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["cart", "node cart"]],
                  },
                ],
              },
            ],
          },
          {
            line: 27,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 27,
              },
            ],
            caption: "The head points to it: `cart` is the only tab.",
            returns: null,
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n3",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "cart",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["cart", "node cart"]],
                  },
                ],
              },
            ],
          },
          {
            line: 30,
            stack: [
              {
                function: "play",
                line: 40,
              },
              {
                function: "close",
                line: 30,
              },
            ],
            caption: "Pop `cart` from `where`. Its node is still in the list.",
            ask: {
              kind: "choice",
              prompt: "`cart` is the only tab. What sits on either side of its node?",
              options: ["Nothing", "The two sentinels", "Itself"],
              answer: "The two sentinels",
              check: {
                expr: "(node.prev is t.head, node.next is t.tail)",
                expected: "(True, True)",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n3",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "cart",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 31,
            stack: [
              {
                function: "play",
                line: 40,
              },
              {
                function: "close",
                line: 31,
              },
            ],
            caption: "The head sentinel skips over it to the tail.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n3",
                  },
                  {
                    id: "n3",
                    value: "cart",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 32,
            stack: [
              {
                function: "play",
                line: 40,
              },
              {
                function: "close",
                line: 32,
              },
            ],
            caption:
              "The tail points back to the head. The list is empty again, with no special case.",
            returns: null,
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n3",
                    value: "cart",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n3",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 22,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 22,
              },
            ],
            caption: "`help` is new: create its node.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: null,
                    prev: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 23,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 23,
              },
            ],
            caption: "Record the node in `where`.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: null,
                    prev: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["help", "node help"]],
                  },
                ],
              },
            ],
          },
          {
            line: 24,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 24,
              },
            ],
            caption: "Point its `prev` at the head sentinel.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: null,
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["help", "node help"]],
                  },
                ],
              },
            ],
          },
          {
            line: 25,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 25,
              },
            ],
            caption: "Point its `next` at the tail sentinel, the head's old next.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n1",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["help", "node help"]],
                  },
                ],
              },
            ],
          },
          {
            line: 26,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 26,
              },
            ],
            caption: "The tail sentinel points back to it.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n2",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["help", "node help"]],
                  },
                ],
              },
            ],
          },
          {
            line: 27,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 27,
              },
            ],
            caption: "The head points to it: `help` is the only tab.",
            returns: null,
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["help", "node help"]],
                  },
                ],
              },
            ],
          },
          {
            line: 22,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 22,
              },
            ],
            caption: "`login` is new: create its node.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: "n2",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "login",
                    next: null,
                    prev: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["help", "node help"]],
                  },
                ],
              },
            ],
          },
          {
            line: 23,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 23,
              },
            ],
            caption: "Record the node in `where`.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: "n2",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "login",
                    next: null,
                    prev: null,
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["help", "node help"],
                      ["login", "node login"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 24,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 24,
              },
            ],
            caption: "Point its `prev` at the head sentinel.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: "n2",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "login",
                    next: null,
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["help", "node help"],
                      ["login", "node login"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 25,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 25,
              },
            ],
            caption: "Point its `next` at `help`, the old first tab.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: "n2",
                    prev: "n1",
                  },
                  {
                    id: "n5",
                    value: "login",
                    next: "n4",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["help", "node help"],
                      ["login", "node login"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 26,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 26,
              },
            ],
            caption: "`help`, the old first tab, points back to it.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n4",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n5",
                    value: "login",
                    next: "n4",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["help", "node help"],
                      ["login", "node login"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 27,
            stack: [
              {
                function: "play",
                line: 38,
              },
              {
                function: "touch",
                line: 27,
              },
            ],
            caption: "The head points to it: `login` is the most recent tab.",
            returns: null,
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n5",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n5",
                    value: "login",
                    next: "n4",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n5",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [
                      ["help", "node help"],
                      ["login", "node login"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 30,
            stack: [
              {
                function: "play",
                line: 40,
              },
              {
                function: "close",
                line: 30,
              },
            ],
            caption: "Pop `help` from `where`. Its node is still in the list.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n5",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n5",
                    value: "login",
                    next: "n4",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["login", "node login"]],
                  },
                ],
              },
            ],
          },
          {
            line: 31,
            stack: [
              {
                function: "play",
                line: 40,
              },
              {
                function: "close",
                line: 31,
              },
            ],
            caption: "Its predecessor, `login`, now skips over it to the tail.",
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n5",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n4",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n5",
                    value: "login",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["login", "node login"]],
                  },
                ],
              },
            ],
          },
          {
            line: 32,
            stack: [
              {
                function: "play",
                line: 40,
              },
              {
                function: "close",
                line: 32,
              },
            ],
            caption: "The tail points back to `login`. The list and `where` agree again: one tab.",
            returns: null,
            ask: {
              kind: "value",
              prompt: "Once `help` is unlinked, which tab sits just before the tail?",
              answer: "login",
              check: {
                expr: "t.tail.prev.key",
                expected: "'login'",
              },
            },
            views: [
              {
                type: "linked-list",
                nodes: [
                  {
                    id: "n1",
                    value: null,
                    next: "n5",
                    prev: null,
                  },
                  {
                    id: "n2",
                    value: null,
                    next: null,
                    prev: "n5",
                  },
                  {
                    id: "n4",
                    value: "help",
                    next: "n2",
                    prev: "n5",
                  },
                  {
                    id: "n5",
                    value: "login",
                    next: "n2",
                    prev: "n1",
                  },
                ],
                pointers: [
                  {
                    name: "head",
                    node: "n1",
                  },
                  {
                    name: "tail",
                    node: "n2",
                  },
                  {
                    name: "node",
                    node: "n4",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "where",
                    entries: [["login", "node login"]],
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
      number: 155,
      title: "Min Stack",
      url: "https://leetcode.com/problems/min-stack/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A second stack that makes one query constant time.",
    },
    {
      order: 2,
      number: 146,
      title: "LRU Cache",
      url: "https://leetcode.com/problems/lru-cache/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A dictionary and a linked list kept in step.",
    },
  ],

  defence: [
    '"Which operation forced the second structure, and what would it cost without it?"',
    '"Walk me through your most complex method and show that both structures agree at the end."',
    '"What happens when the structure holds exactly one item and you remove it?"',
    '"Why not use `OrderedDict`, or why did you?"',
  ],
} satisfies SubconceptInput;
