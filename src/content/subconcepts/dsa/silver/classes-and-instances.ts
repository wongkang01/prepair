// DSA-S2.1 Classes, Instances and Special Methods: the first Object-Oriented Programming subconcept.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.object-oriented-programming.classes-and-instances",
  code: "DSA-S2.1",
  track: "dsa",
  tier: "silver",
  subtier: 2,
  pattern: "Object-Oriented Programming",
  name: "Classes, Instances and Special Methods",
  summary:
    "Write a class whose instances each keep their own state, read a method call as a function call with the instance as `self`, and give the class the special methods that make printing, `==`, sorting and sets work.",
  buildsOn: [
    "dsa.python-in-depth.memory-model-and-call-frames",
    "dsa.functions.functions-and-scope",
    "dsa.lookup-structures.dictionaries-and-sets",
  ],
  followedBy: [
    "dsa.object-oriented-programming.encapsulation-and-invariants",
    "dsa.object-oriented-programming.inheritance-and-overriding",
    "dsa.abstract-data-types.stack-and-queue-adts",
    "dsa.linked-lists.traversal-and-deletion",
    "dsa.binary-trees.tree-traversals",
  ],

  triggers: [
    "each account has its own",
    "shared by all instances",
    "print the object nicely",
    "compare two objects",
    "sort these objects",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A class describes a kind of object. Calling it, as in `Kettle(1.5)`, makes a new instance and runs `__init__` on it, with the new object passed in as `self`. Each `self.litres = litres` line stores a value on that one instance, so two kettles keep separate values.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          class Kettle:
              brand = "Volt"

              def __init__(self, litres):
                  self.litres = litres

              def boil(self, degrees):
                  return str(self.litres) + " l at " + str(degrees)
        `,
      },
      {
        kind: "text",
        text: "A method is a function stored on the class. `k.boil(90)` finds `boil` on the class and calls it with `k` as `self`, exactly like `Kettle.boil(k, 90)`.",
      },
      {
        kind: "text",
        text: "Reading `k.brand` looks in the instance's own attributes first, then in the class. A name assigned in the class body is one value shared by every instance. Assigning `k.brand = ...` never changes the class: it gives `k` its own attribute, which hides the shared one from then on.",
      },
      {
        kind: "text",
        text: "Special methods are the ones Python calls for you. `repr(k)`, and any list or dict that shows `k`, calls `__repr__`; `print(k)` calls `__str__` and falls back to `__repr__`. `k == j` calls `k.__eq__(j)`, and without one, `==` is true only when both names refer to the same object. `k < j` calls `k.__lt__(j)`, which is what `sorted` uses.",
      },
      {
        kind: "text",
        text: "A class that defines `__eq__` and no `__hash__` cannot have its instances put in a set or used as dictionary keys. The fix is a `__hash__` built from the same fields that `__eq__` compares.",
      },
    ],
    links: [
      {
        title: "Python tutorial: Classes",
        url: "https://docs.python.org/3/tutorial/classes.html",
        note: "the sections on class objects, instance objects and class and instance variables",
      },
      {
        title: "Python reference: Data model",
        url: "https://docs.python.org/3/reference/datamodel.html",
        note: "the section on basic customization",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "init-and-self",
        title: "__init__ and self",
        statement: "Write `__init__`, explain `self`, and create several instances.",
        opening:
          '"A parking meter starts with a number of minutes. Walk me through what happens, line by line, when someone writes `m = Meter(25)`."',
        level4:
          '"Python makes a new, empty Meter object, then calls `__init__` with that object as `self` and 25 as `minutes`. The line `self.minutes = minutes` stores 25 on that one object; without `self.` it would be a local name that is gone when `__init__` returns. `__init__` itself returns None, and the call hands back the new object, which `m` is bound to. A second `Meter(40)` runs the same body on a different object, so the two keep separate minutes: each instance is one object with its own attribute table, and the body of `__init__` runs once per instance. The bug I test for is per-meter state put in the class body, because then every meter shares one value; two meters and one change to the first show it at once."',
        belowLevel4:
          "The player thinks `self` is a keyword or the class itself, or leaves out `self.` and is surprised that the attribute is missing.",
        followUps: [
          {
            when: "The player says `__init__` returns the new object.",
            ask: '"What does `__init__` return, and where does the object that `m` names come from?"',
          },
        ],
      },
      {
        id: "class-vs-instance",
        title: "Class or instance attribute",
        statement:
          "Distinguish an instance attribute from a class attribute and predict which one a lookup finds.",
        opening:
          '"A `Shirt` class has `size = "M"` in its body. You run `s = Shirt()`, then `s.size = "XL"`, then `Shirt.size = "S"`. What are `s.size`, `Shirt().size` and `Shirt.size`?"',
        level4:
          '"`s.size` is XL: the assignment gave `s` its own attribute, and the instance is searched before the class. A new Shirt has nothing of its own, so the lookup falls through to the class and finds S, the value the class holds now, and `Shirt.size` is S too. A lookup reads at most two tables here, the instance and then the class. The trap runs the other way as well: assigning through `s` never changes the class, but mutating a shared list with `s.tags.append(...)` does change it for every shirt, because that reads the class attribute and changes the object instead of binding a name. So per-object state goes in `__init__`, and only values every instance should share go in the class body."',
        belowLevel4:
          "The player thinks `s.size = ...` changes the class, or cannot say why `self.count += 1` leaves the class attribute unchanged.",
        followUps: [
          {
            when: "The player says assigning through the instance changes the class.",
            ask: '"After `s.size = "XL"`, what does a brand-new `Shirt().size` give, and why?"',
          },
        ],
      },
      {
        id: "method-call",
        title: "A method call is a call",
        statement: "Trace a method call as a function call with the instance bound to `self`.",
        opening:
          '"`Oven` has a method `heat(self, deg)`. You write `o = Oven()`, then `h = o.heat`, then `h(220)`. What arguments does `heat` receive, and how would you write the same call without the dot?"',
        level4:
          '"`o.heat` finds heat on the class and binds it to `o`, so `h` remembers the instance. `h(220)` calls heat with `self` as `o` and `deg` as 220, the same as `Oven.heat(o, 220)`. A new frame is pushed for the call with those two names, exactly as for any function, and popped when it returns. If heat had been written without `self`, the call would raise TypeError, because Python passes one more argument than the function takes. Inside heat, `self.other()` makes a second call with the same object as its `self`, so one call from client code can stack two frames that share one instance."',
        belowLevel4:
          "The player cannot say which object `self` is inside a method called from another method, or thinks `self` must be passed by hand on every call.",
        followUps: [
          {
            when: "The player says the instance must be passed as an argument in `o.heat(220)`.",
            ask: '"How many arguments does `heat` receive from `o.heat(220)`, and where does the first one come from?"',
          },
        ],
      },
      {
        id: "repr-and-eq",
        title: "__repr__ and __eq__",
        statement:
          "Implement `__repr__` and `__eq__`, and explain the default identity comparison that `__eq__` replaces.",
        opening:
          '"Two `Coin` objects are both made with `Coin(200, "EUR")`. With no special methods written, what does `c1 == c2` give, and what does printing `[c1]` show? What would you add?"',
        level4:
          '"`c1 == c2` is False: the default `__eq__` compares identity, so it is True only when both names refer to the same object, the same as `is`. A list shows each item through `__repr__`, and the default shows the class name and an address, which tells a reader nothing. I would add `__repr__` returning text like the call that makes the coin, and `__eq__` comparing the value and the currency. In `__eq__` I check that `other` is a Coin first, so `c1 == 20` is False instead of an AttributeError. `!=` then follows from `__eq__` without more code. Defining `__eq__` removes the default hash, so if coins must go in a set I also add `__hash__` on the same two fields."',
        belowLevel4:
          "The player expects two objects with the same attributes to be equal by default, or writes `__repr__` that prints instead of returning a string.",
      },
      {
        id: "lt-and-sort",
        title: "__lt__ and sorting",
        statement: "Implement `__lt__` so that instances can be sorted.",
        opening:
          '"You have a list of `Exam` objects, each with a `mark` and a `name`. Make `sorted(exams)` put the highest mark first, and break ties by name. What do you write, and what happens if you skip it?"',
        level4:
          '"I write `__lt__(self, other)` returning True when `self` should come first: `self.mark > other.mark`, or equal marks and `self.name < other.name`. `sorted` only ever asks `a < b`, so that one method is enough; without it, `sorted` raises TypeError because these objects have no order. `>` also works, through the reflected `__lt__` of the right operand, but `<=` does not unless I add `__le__`. Each comparison is one `__lt__` call: `min` over n exams makes exactly n minus 1, and `sorted` makes more. If this order were needed for one report only, `sorted(exams, key=...)` would do it without fixing one order on the class."',
        belowLevel4:
          "The player writes `__lt__` that returns the other object or a number, or cannot say what `sorted` does when `__lt__` is missing.",
      },
      {
        id: "eq-and-hash",
        title: "__eq__ needs __hash__",
        statement:
          "Explain why a class that defines `__eq__` needs a matching `__hash__` to be used in a set.",
        opening:
          '"A `Postcode` class compares two postcodes by their text in `__eq__`. Someone adds postcodes to a set and gets an error. Why, and what is the fix?"',
        level4:
          '"Defining `__eq__` sets `__hash__` to None, so instances are unhashable and adding one to a set raises TypeError. A set first goes to the place the hash points to and only then compares with `==`, so two equal objects must have equal hashes, or the set would keep both. Python refuses rather than keep the default identity hash, which would break that rule. The fix is `__hash__` returning `hash(self.text)`, built from the field `__eq__` compares. That field must not change while the postcode is in the set: if it did, the object would sit in the place of its old hash and `in` would miss it. Two unequal postcodes may share a hash; that costs only an extra comparison."',
        belowLevel4:
          "The player adds a `__hash__` on different fields from `__eq__`, or cannot say why changing a field after insertion breaks `in`.",
      },
    ],
  },

  drills: [
    {
      id: "travel-cards",
      type: "trace",
      title: "Two travel cards and a gate",
      subskills: ["init-and-self", "method-call", "repr-and-eq"],
      prompt: [
        "Trace the program by hand and answer each question.",
        "`print(a, b)` prints both values with a space between.",
      ],
      tag: "trace:multi-class",
      program: py`
        class TravelCard:
            fare = 3

            def __init__(self, owner, balance):
                self.owner = owner
                self.balance = balance
                self.trips = 0

            def top_up(self, amount):
                self.balance = self.balance + amount

            def tap(self):
                if self.balance < self.fare:
                    return False
                self.balance = self.balance - self.fare
                self.trips = self.trips + 1
                return True

            def __repr__(self):
                return "TravelCard(" + self.owner + ", " + str(self.balance) + ")"

            def __eq__(self, other):
                return self.balance == other.balance


        class Gate:
            def __init__(self, name):
                self.name = name
                self.opened = 0

            def let_through(self, card):
                if card.tap():
                    self.opened = self.opened + 1


        ana = TravelCard("ana", 7)
        ben = TravelCard("ben", 2)
        gate = Gate("north")
        gate.let_through(ana)
        gate.let_through(ben)
        ben.top_up(2)
        gate.let_through(ben)
        gate.let_through(ana)
        print(ana, ben)
        print(ana == ben, ana is ben)
      `,
      checkpoints: [
        {
          question: "On `ben`'s first tap, is the test on line 13 True or False?",
          answer:
            "True: 2 is less than the fare of 3, so `tap` returns False and `opened` stays as it was.",
          check: {
            kind: "value",
            expr: "self.balance < self.fare",
            expected: "True",
            at: { line: 13, when: "self.owner == 'ben'", hit: 1 },
          },
        },
        {
          question:
            "When line 13 reads `self.fare` on `ana`'s first tap, is `fare` found on `ana` itself or on the class?",
          answer: "On the class `TravelCard`. No card has a `fare` attribute of its own.",
          check: {
            kind: "value",
            expr: "'fare' in vars(self)",
            expected: "False",
            accept: [
              "'TravelCard'",
              "'class'",
              "'class TravelCard'",
              "'TravelCard class'",
              "'class attribute'",
              "'class variable'",
              "'TravelCard.fare'",
            ],
            at: { line: 13, when: "self.owner == 'ana'", hit: 1 },
          },
        },
        {
          question:
            "What is the call stack when line 15 runs for `ben`, outermost first? Give the function names, separated by commas, starting with `module`.",
          answer:
            "The module, then `let_through` (with `self` as the gate), then `tap` (with `self` as `ben`).",
          check: {
            kind: "value",
            expr: "call_stack()",
            expected: "['<module>', 'let_through', 'tap']",
            at: { line: 15, when: "self.owner == 'ben'" },
          },
        },
        {
          question: "Which method runs for `ana == ben`, and which card is `self` in it?",
          answer:
            "`TravelCard.__eq__`, with `ana`, the left operand, as `self` and `ben` as `other`.",
          check: {
            kind: "value",
            expr: "(self.owner, other.owner)",
            expected: "('ana', 'ben')",
            accept: [
              "('__eq__', 'ana')",
              "('TravelCard.__eq__', 'ana')",
              "('__eq__()', 'ana')",
              "('TravelCard.__eq__()', 'ana')",
            ],
            at: { line: 23 },
          },
        },
        {
          question: "How many times does line 20 run?",
          answer:
            "Twice: `print(ana, ben)` needs a string for each card, and with no `__str__` it falls back to `__repr__`.",
          check: { kind: "runs", line: 20, expected: 2 },
        },
        {
          question: "What are `gate.opened`, `ana.trips` and `ben.trips` at the end?",
          answer: "3, 2 and 1. Only `ben`'s first tap was refused.",
          check: {
            kind: "value",
            expr: "(gate.opened, ana.trips, ben.trips)",
            expected: "(3, 2, 1)",
          },
        },
        {
          question: "What is printed?",
          answer: "`TravelCard(ana, 1) TravelCard(ben, 1)`, then `True False`.",
          check: {
            kind: "stdout",
            expected: "TravelCard(ana, 1) TravelCard(ben, 1)\nTrue False\n",
          },
        },
      ],
    },
    {
      id: "issued-count",
      type: "predict",
      title: "A counter in the class body",
      subskills: ["class-vs-instance"],
      prompt: ["Give the output without running the code."],
      program: py`
        class Ticket:
            issued = 0

            def __init__(self, seat):
                self.seat = seat
                self.issued += 1


        t1 = Ticket("A1")
        t2 = Ticket("A2")
        print(t1.issued, t2.issued, Ticket.issued)
        Ticket.issued = 10
        t3 = Ticket("A3")
        print(t1.issued, t3.issued, Ticket.issued)
      `,
      expected: { kind: "prints", stdout: "1 1 0\n1 11 10\n" },
      explanation: [
        "`self.issued += 1` is `self.issued = self.issued + 1`. The right side finds the class attribute, and the assignment then creates an attribute on the instance. The class attribute never moves.",
        "After `Ticket.issued = 10`, `t1` still has its own 1. `t3` reads 10 from the class and stores 11 on itself.",
      ],
      followUps: [
        {
          question: "Line 6 becomes `Ticket.issued += 1`. What is printed now?",
          line: 6,
          replacement: "Ticket.issued += 1",
          expected: { kind: "prints", stdout: "2 2 2\n11 11 11\n" },
        },
      ],
    },
    {
      id: "shared-songs",
      type: "trace",
      title: "A list in the class body",
      subskills: ["class-vs-instance", "init-and-self"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:multi-class",
      program: py`
        class Playlist:
            songs = []

            def __init__(self, name):
                self.name = name

            def add(self, song):
                self.songs.append(song)


        class FixedPlaylist:
            def __init__(self, name):
                self.name = name
                self.songs = []

            def add(self, song):
                self.songs.append(song)


        a = Playlist("gym")
        b = Playlist("sleep")
        a.add("drums")
        b.add("rain")
        c = FixedPlaylist("work")
        d = FixedPlaylist("road")
        c.add("piano")
        b.songs = ["waves"]
        b.add("wind")
        print(a.songs, b.songs)
        print(Playlist.songs)
        print(c.songs, d.songs)
      `,
      checkpoints: [
        {
          question: "What is `a.songs` after line 23?",
          answer: "`['drums', 'rain']`: both adds appended to the one list on the class.",
          check: {
            kind: "value",
            expr: "a.songs",
            expected: "['drums', 'rain']",
            at: { line: 24 },
          },
        },
        {
          question: "After line 23, is `a.songs is b.songs` True or False?",
          answer:
            "True. Neither instance has a `songs` of its own, so both names find the class's list.",
          check: { kind: "value", expr: "a.songs is b.songs", expected: "True", at: { line: 24 } },
        },
        {
          question: "What are `c.songs` and `d.songs` after line 26?",
          answer: "`['piano']` and `[]`. `__init__` made a new list for each instance.",
          check: {
            kind: "value",
            expr: "(c.songs, d.songs)",
            expected: "(['piano'], [])",
            at: { line: 27 },
          },
        },
        {
          question: "Line 27 assigns to `b.songs`. What is `Playlist.songs` after it?",
          answer:
            "Still `['drums', 'rain']`. Assigning through `b` gives `b` its own attribute and leaves the class alone.",
          check: {
            kind: "value",
            expr: "Playlist.songs",
            expected: "['drums', 'rain']",
            at: { line: 28 },
          },
        },
        {
          question: "What is printed?",
          answer:
            "`['drums', 'rain'] ['waves', 'wind']`, then `['drums', 'rain']`, then `['piano'] []`.",
          check: {
            kind: "stdout",
            expected: "['drums', 'rain'] ['waves', 'wind']\n['drums', 'rain']\n['piano'] []\n",
          },
        },
        {
          question: "How many separate list objects hold songs at the end?",
          answer: "4: the class's list, which `a` still finds, `b`'s own list, `c`'s and `d`'s.",
          check: {
            kind: "value",
            expr: "len({id(Playlist.songs), id(a.songs), id(b.songs), id(c.songs), id(d.songs)})",
            expected: "4",
          },
        },
      ],
    },
    {
      id: "robot-steps",
      type: "trace",
      title: "Robot.step(r2, 5) and a bound method",
      subskills: ["method-call"],
      prompt: [
        "Trace the program by hand and answer each question.",
        "`str(n)` turns the number `n` into text.",
      ],
      tag: "trace:multi-class",
      program: py`
        class Robot:
            def __init__(self, name):
                self.name = name
                self.x = 0
                self.log = []

            def step(self, n):
                self.x = self.x + n
                self.note("step " + str(n))
                return self.x

            def note(self, text):
                self.log.append(self.name + ": " + text)


        r1 = Robot("r1")
        r2 = Robot("r2")
        r1.step(2)
        Robot.step(r2, 5)
        go = r1.step
        go(4)
        print(r1.x, r2.x)
        print(r1.log)
        print(r2.log)
      `,
      checkpoints: [
        {
          question: "During line 19, what are `self` and `n` inside `step`?",
          answer: "`self` is `r2` and `n` is 5. `Robot.step(r2, 5)` passes the instance by hand.",
          check: {
            kind: "value",
            expr: "(self.name, n)",
            expected: "('r2', 5)",
            at: { line: 8, when: "n == 5" },
          },
        },
        {
          question: "Still during line 19, which object is `self` inside `note`?",
          answer: "`r2`. `self.note(...)` in `step` passes on the same `self`.",
          check: {
            kind: "value",
            expr: "self is r2",
            expected: "True",
            accept: ["'r2'"],
            at: { line: 13, when: "text == 'step 5'" },
          },
        },
        {
          question:
            "What is the call stack the first time line 13 runs, outermost first? Give the function names, separated by commas, starting with `module`.",
          answer: "The module, then `step`, then `note`.",
          check: {
            kind: "value",
            expr: "call_stack()",
            expected: "['<module>', 'step', 'note']",
            at: { line: 13, hit: 1 },
          },
        },
        {
          question: "`go` is set on line 20. What is `r1.x` after line 21?",
          answer:
            "`go` is `step` bound to `r1`, so `go(4)` runs `step` with `r1` as `self`. `r1.x` goes from 2 to 6.",
          check: { kind: "value", expr: "r1.x", expected: "6", at: { line: 22 } },
        },
        {
          question: "How many times does line 13 run?",
          answer: "3: once for each call of `step`, whichever way it was written.",
          check: { kind: "runs", line: 13, expected: 3 },
        },
        {
          question: "What is printed?",
          answer: "`6 5`, then `['r1: step 2', 'r1: step 4']`, then `['r2: step 5']`.",
          check: {
            kind: "stdout",
            expected: "6 5\n['r1: step 2', 'r1: step 4']\n['r2: step 5']\n",
          },
        },
      ],
    },
    {
      id: "forgot-self",
      type: "predict",
      title: "A method with no self",
      subskills: ["method-call", "init-and-self"],
      prompt: ["Give the output without running the code."],
      program: py`
        class Lamp:
            def __init__(self):
                self.on = False

            def toggle():
                return "click"


        print(Lamp.toggle())
        lamp = Lamp()
        print(lamp.on)
        print(lamp.toggle())
      `,
      expected: { kind: "raises", exception: "TypeError", stdout: "click\nFalse\n" },
      explanation: [
        "`Lamp.toggle()` calls the function stored on the class with no arguments, which matches its definition.",
        "`lamp.toggle()` passes `lamp` as the first argument, and `toggle` takes none, so the last line raises `TypeError`.",
      ],
      followUps: [
        {
          question: "Line 5 becomes `def toggle(self):`. What happens now?",
          line: 5,
          replacement: "def toggle(self):",
          expected: { kind: "raises", exception: "TypeError", stdout: "" },
        },
      ],
    },
    {
      id: "plain-and-badge",
      type: "predict",
      title: "== and in, with and without __eq__",
      subskills: ["repr-and-eq"],
      prompt: [
        "Give the output without running the code.",
        "`x in some_list` is True when some item of the list is the same object as `x` or `==` to it.",
      ],
      program: py`
        class Plain:
            def __init__(self, code):
                self.code = code


        class Badge:
            def __init__(self, code):
                self.code = code

            def __eq__(self, other):
                return self.code == other.code


        p, q = Plain(17), Plain(17)
        b, c = Badge(17), Badge(17)
        print(p == q, p in [q], p in [q, p])
        print(b == c, b in [c], b is c)
        print(p != q, b != c)
      `,
      expected: {
        kind: "prints",
        stdout: "False False True\nTrue True False\nTrue False\n",
      },
      explanation: [
        "`Plain` has no `__eq__`, so `==` falls back to identity: `p == q` is False, and `p in [q, p]` is True only because `p` itself is in the list.",
        "`Badge.__eq__` compares codes, so `b == c` and `b in [c]` are True, while `b is c` stays False: they are two objects.",
        "`!=` with no `__ne__` gives the opposite of `__eq__`.",
      ],
      followUps: [
        {
          question: "The last line becomes `print(b == 17)`. What happens now?",
          line: 18,
          replacement: "print(b == 17)",
          expected: {
            kind: "raises",
            exception: "AttributeError",
            stdout: "False False True\nTrue True False\n",
          },
        },
      ],
    },
    {
      id: "repr-or-str",
      type: "predict",
      title: "Which method prints the object",
      subskills: ["repr-and-eq"],
      prompt: ["Give the output without running the code."],
      program: py`
        class Size:
            def __init__(self, cm):
                self.cm = cm

            def __repr__(self):
                return "Size(" + str(self.cm) + ")"

            def __str__(self):
                return str(self.cm) + " cm"


        s = Size(42)
        print(s)
        print([s, Size(7)])
        print(str(s) + "!", repr(s))
        print({"m": s})
      `,
      expected: {
        kind: "prints",
        stdout: "42 cm\n[Size(42), Size(7)]\n42 cm! Size(42)\n{'m': Size(42)}\n",
      },
      explanation: [
        "`print(s)` and `str(s)` use `__str__`.",
        "A list or a dict shows each item with `__repr__`, whatever the item's `__str__` says.",
      ],
      followUps: [
        {
          question: "Line 8 becomes `def label(self):`. What is printed now?",
          line: 8,
          replacement: "def label(self):",
          expected: {
            kind: "prints",
            stdout: "Size(42)\n[Size(42), Size(7)]\nSize(42)! Size(42)\n{'m': Size(42)}\n",
          },
        },
      ],
    },
    {
      id: "timer",
      type: "implement",
      title: "class Timer",
      subskills: ["init-and-self"],
      prompt: [
        "A kitchen has several timers running at once.",
        "Write a class `Timer`. `Timer(minutes)` starts a timer with that many whole minutes left, stored as `self.minutes`. `tick()` takes one minute off, never going below 0, and returns the minutes left. `finished()` returns True once no minutes are left, and False before. Each timer keeps its own minutes.",
      ],
      starter: py`
        class Timer:
            def __init__(self, minutes):
                pass

            def tick(self):
                pass

            def finished(self):
                pass
      `,
      tests: [
        { call: "Timer(4).minutes", expected: "4" },
        { setup: "t = Timer(3)", call: "(t.tick(), t.tick())", expected: "(2, 1)" },
        {
          setup: "t = Timer(2)\nt.tick()",
          call: "(t.finished(), t.tick(), t.finished())",
          expected: "(False, 0, True)",
        },
        { setup: "t = Timer(1)\nt.tick()", call: "t.tick()", expected: "0" },
        { call: "Timer(0).finished()", expected: "True" },
        {
          setup: "a = Timer(3)\nb = Timer(5)\na.tick()",
          call: "(a.tick(), b.tick())",
          expected: "(1, 4)",
        },
      ],
      reference: py`
        class Timer:
            def __init__(self, minutes):
                self.minutes = minutes

            def tick(self):
                if self.minutes > 0:
                    self.minutes = self.minutes - 1
                return self.minutes

            def finished(self):
                return self.minutes == 0
      `,
      alsoAccepted: [
        py`
          class Timer:
              def __init__(self, minutes):
                  self.minutes = minutes

              def tick(self):
                  self.minutes = max(0, self.minutes - 1)
                  return self.minutes

              def finished(self):
                  return self.minutes <= 0
        `,
      ],
      wrong: [
        {
          why: "Stores the minutes on the class, so every timer shares one count and the last timer made wins.",
          code: py`
            class Timer:
                minutes = 0

                def __init__(self, minutes):
                    Timer.minutes = minutes

                def tick(self):
                    if Timer.minutes > 0:
                        Timer.minutes = Timer.minutes - 1
                    return Timer.minutes

                def finished(self):
                    return Timer.minutes == 0
          `,
        },
        {
          why: "Leaves out `self.` in `__init__`, so `minutes` is a local name and the instance never gets the attribute.",
          code: py`
            class Timer:
                def __init__(self, minutes):
                    minutes = minutes

                def tick(self):
                    if self.minutes > 0:
                        self.minutes = self.minutes - 1
                    return self.minutes

                def finished(self):
                    return self.minutes == 0
          `,
        },
        {
          why: "Never stops at 0, so a finished timer keeps counting into negative minutes.",
          code: py`
            class Timer:
                def __init__(self, minutes):
                    self.minutes = minutes

                def tick(self):
                    self.minutes = self.minutes - 1
                    return self.minutes

                def finished(self):
                    return self.minutes <= 0
          `,
        },
      ],
    },
    {
      id: "card",
      type: "implement",
      title: "__eq__ and __lt__ for Card",
      subskills: ["repr-and-eq", "lt-and-sort"],
      prompt: [
        "A card has a `rank` from 2 to 14 and a `suit`, one of `'clubs'`, `'diamonds'`, `'hearts'` and `'spades'`. The starter gives `__init__` and `__repr__`.",
        "Write `__eq__` and `__lt__`. Two cards are equal when both rank and suit match, and a card is never equal to anything that is not a card. One card is less than another when its rank is lower, or when the ranks match and its suit comes first in alphabetical order.",
        "`isinstance(x, Card)` is True when `x` is a `Card`.",
      ],
      starter: py`
        class Card:
            def __init__(self, rank, suit):
                self.rank = rank
                self.suit = suit

            def __repr__(self):
                return "Card(" + str(self.rank) + ", " + repr(self.suit) + ")"

            def __eq__(self, other):
                pass

            def __lt__(self, other):
                pass
      `,
      tests: [
        { call: 'Card(5, "hearts") == Card(5, "hearts")', expected: "True" },
        { call: 'Card(5, "hearts") == Card(5, "spades")', expected: "False" },
        { call: 'Card(5, "hearts") != Card(6, "hearts")', expected: "True" },
        { call: 'Card(9, "clubs") == 9', expected: "False" },
        { call: 'Card(3, "spades") < Card(10, "clubs")', expected: "True" },
        { call: 'Card(10, "clubs") < Card(3, "spades")', expected: "False" },
        { call: 'Card(7, "clubs") < Card(7, "hearts")', expected: "True" },
        { call: 'Card(7, "hearts") < Card(7, "hearts")', expected: "False" },
        {
          call: 'repr(sorted([Card(12, "spades"), Card(2, "hearts"), Card(12, "diamonds"), Card(2, "clubs")]))',
          expected:
            "\"[Card(2, 'clubs'), Card(2, 'hearts'), Card(12, 'diamonds'), Card(12, 'spades')]\"",
        },
      ],
      reference: py`
        class Card:
            def __init__(self, rank, suit):
                self.rank = rank
                self.suit = suit

            def __repr__(self):
                return "Card(" + str(self.rank) + ", " + repr(self.suit) + ")"

            def __eq__(self, other):
                if not isinstance(other, Card):
                    return False
                return self.rank == other.rank and self.suit == other.suit

            def __lt__(self, other):
                return (self.rank, self.suit) < (other.rank, other.suit)
      `,
      alsoAccepted: [
        py`
          class Card:
              def __init__(self, rank, suit):
                  self.rank = rank
                  self.suit = suit

              def __repr__(self):
                  return "Card(" + str(self.rank) + ", " + repr(self.suit) + ")"

              def __eq__(self, other):
                  return isinstance(other, Card) and (self.rank, self.suit) == (other.rank, other.suit)

              def __lt__(self, other):
                  if self.rank != other.rank:
                      return self.rank < other.rank
                  return self.suit < other.suit
        `,
      ],
      wrong: [
        {
          why: "Compares only the rank in `__eq__`, so the five of hearts equals the five of spades.",
          code: py`
            class Card:
                def __init__(self, rank, suit):
                    self.rank = rank
                    self.suit = suit

                def __repr__(self):
                    return "Card(" + str(self.rank) + ", " + repr(self.suit) + ")"

                def __eq__(self, other):
                    return isinstance(other, Card) and self.rank == other.rank

                def __lt__(self, other):
                    return (self.rank, self.suit) < (other.rank, other.suit)
          `,
        },
        {
          why: "Reads `other.rank` without checking that `other` is a card, so `Card(9, 'clubs') == 9` raises AttributeError.",
          code: py`
            class Card:
                def __init__(self, rank, suit):
                    self.rank = rank
                    self.suit = suit

                def __repr__(self):
                    return "Card(" + str(self.rank) + ", " + repr(self.suit) + ")"

                def __eq__(self, other):
                    return self.rank == other.rank and self.suit == other.suit

                def __lt__(self, other):
                    return (self.rank, self.suit) < (other.rank, other.suit)
          `,
        },
        {
          why: "Orders by rank only, so cards of equal rank keep their input order and the seven of clubs is not less than the seven of hearts.",
          code: py`
            class Card:
                def __init__(self, rank, suit):
                    self.rank = rank
                    self.suit = suit

                def __repr__(self):
                    return "Card(" + str(self.rank) + ", " + repr(self.suit) + ")"

                def __eq__(self, other):
                    return isinstance(other, Card) and (self.rank, self.suit) == (other.rank, other.suit)

                def __lt__(self, other):
                    return self.rank < other.rank
          `,
        },
        {
          why: "Uses `<=` inside `__lt__`, so a card counts as less than an equal card.",
          code: py`
            class Card:
                def __init__(self, rank, suit):
                    self.rank = rank
                    self.suit = suit

                def __repr__(self):
                    return "Card(" + str(self.rank) + ", " + repr(self.suit) + ")"

                def __eq__(self, other):
                    return isinstance(other, Card) and (self.rank, self.suit) == (other.rank, other.suit)

                def __lt__(self, other):
                    return (self.rank, self.suit) <= (other.rank, other.suit)
          `,
        },
      ],
    },
    {
      id: "fastest-runner",
      type: "trace",
      title: "min, sorted and > with only __lt__",
      subskills: ["lt-and-sort"],
      prompt: [
        "Trace the program by hand and answer each question.",
        "`min(items)` keeps the best item so far and asks `item < best` for each later item.",
      ],
      tag: "trace:multi-class",
      program: py`
        class Runner:
            def __init__(self, name, secs):
                self.name = name
                self.secs = secs

            def __lt__(self, other):
                return self.secs < other.secs

            def __repr__(self):
                return self.name


        def fastest(field):
            return min(field)


        field = [Runner("kai", 58), Runner("lou", 51), Runner("max", 55), Runner("ned", 51)]
        best = fastest(field)
        print(best)
        print(sorted(field))
        print(Runner("pat", 60) > Runner("quin", 49))
      `,
      checkpoints: [
        {
          question: "How many times does line 7 run inside `fastest`?",
          answer: "3: one comparison for each runner after the first.",
          check: { kind: "runs", line: 7, when: "'fastest' in call_stack()", expected: 3 },
        },
        {
          question:
            "In the first comparison `min` makes, which runner is `self` and which is `other`?",
          answer:
            "`self` is lou and `other` is kai: `min` asks whether the new item is less than the best so far.",
          check: {
            kind: "value",
            expr: "(self.name, other.name)",
            expected: "('lou', 'kai')",
            at: { line: 7, hit: 1 },
          },
        },
        {
          question: "lou and ned both ran 51 seconds. Which runner does `fastest` return?",
          answer:
            "lou. `ned < lou` is `51 < 51`, which is False, so the first of the tied runners stays the best.",
          check: { kind: "value", expr: "best.name", expected: "'lou'" },
        },
        {
          question:
            "`Runner` has no `__gt__`. Which runner is `self` in `__lt__` when line 21 runs?",
          answer:
            "quin. Python finds no `__gt__` for `pat > quin`, so it asks the right operand instead: `quin < pat`.",
          check: {
            kind: "value",
            expr: "(self.name, other.name)",
            expected: "('quin', 'pat')",
            accept: ["'quin'"],
            at: { line: 7, when: "self.name == 'quin'" },
          },
        },
        {
          question: "What is printed?",
          answer:
            "`lou`, then `[lou, ned, max, kai]`, then `True`. `sorted` keeps tied runners in their input order.",
          check: { kind: "stdout", expected: "lou\n[lou, ned, max, kai]\nTrue\n" },
        },
        {
          question: "What would `print(field[0] <= field[1])` do if it were added at the end?",
          answer:
            "Raise TypeError. There is no `__le__`, and the reflected method for `<=` is `__ge__`, which is missing too.",
          check: { kind: "judged" },
        },
        {
          question: "For a field of n runners, how many times does `min` call `__lt__`?",
          answer:
            "n minus 1: one comparison for every runner after the first, whatever the times are.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "tile-in-a-set",
      type: "predict",
      title: "A set of tiles with __eq__",
      subskills: ["eq-and-hash"],
      prompt: ["Give the output without running the code."],
      program: py`
        class Tile:
            def __init__(self, row, col):
                self.row = row
                self.col = col

            def __eq__(self, other):
                return self.row == other.row and self.col == other.col


        a = Tile(1, 2)
        b = Tile(1, 2)
        print(a == b)
        print(len({a, b}))
      `,
      expected: { kind: "raises", exception: "TypeError", stdout: "True\n" },
      explanation: [
        "`a == b` uses `__eq__` and is True.",
        "Defining `__eq__` without `__hash__` makes `Tile` unhashable, so building the set raises `TypeError`.",
      ],
      followUps: [
        {
          question:
            "Line 6 becomes three lines: `def __hash__(self):`, `    return hash((self.row, self.col))` and `def __eq__(self, other):`. What is printed now?",
          line: 6,
          replacement:
            "def __hash__(self):\n    return hash((self.row, self.col))\ndef __eq__(self, other):",
          expected: { kind: "prints", stdout: "True\n1\n" },
        },
      ],
    },
    {
      id: "moved-seat",
      type: "trace",
      title: "Changing a seat after it is in the set",
      subskills: ["eq-and-hash"],
      prompt: [
        "Trace the program by hand and answer each question.",
        "`hash((r, n))` gives one number for the pair; equal pairs give equal numbers.",
      ],
      tag: "trace:multi-class",
      program: py`
        class Seat:
            def __init__(self, row, num):
                self.row = row
                self.num = num

            def __eq__(self, other):
                return self.row == other.row and self.num == other.num

            def __hash__(self):
                return hash((self.row, self.num))


        booked = {Seat(3, 4), Seat(3, 5)}
        probe = Seat(3, 4)
        print(probe in booked, len(booked))
        s = Seat(8, 1)
        booked.add(s)
        s.num = 2
        print(Seat(8, 2) in booked, Seat(8, 1) in booked, s in booked)
        print(len(booked))
      `,
      checkpoints: [
        {
          question: "Is `probe in booked` True on line 15, although `probe` was never added?",
          answer: "Yes. `probe` hashes like the first seat and `__eq__` says they are equal.",
          check: { kind: "value", expr: "probe in booked", expected: "True", at: { line: 15 } },
        },
        {
          question: "How many times does `__hash__` run in the whole program?",
          answer:
            "7: twice to build the set, once for `add`, and once for each of the four `in` tests. Every lookup starts from the hash.",
          check: { kind: "runs", line: 10, expected: 7 },
        },
        {
          question: "What does line 19 print?",
          answer: "`False False False`.",
          check: {
            kind: "value",
            expr: "(Seat(8, 2) in booked, Seat(8, 1) in booked, s in booked)",
            expected: "(False, False, False)",
            accept: ["'False False False'"],
            at: { line: 20 },
          },
        },
        {
          question: "Why is `s in booked` False, when `s` is in the set?",
          answer:
            "`s` now hashes as row 8, seat 2, so the set looks in the place for that hash. `s` sits in the place for its old hash, row 8, seat 1.",
          check: { kind: "judged" },
        },
        {
          question: "Why is `Seat(8, 1) in booked` False too?",
          answer:
            "The set looks in the right place and finds `s`, but `__eq__` compares the current fields, 2 against 1, and says no.",
          check: { kind: "judged" },
        },
        {
          question: "What is printed?",
          answer: "`True 2`, then `False False False`, then `3`.",
          check: { kind: "stdout", expected: "True 2\nFalse False False\n3\n" },
        },
        {
          question: "What rule would have kept this from happening?",
          answer:
            "Hash only fields that never change while the object is in a set or is a dictionary key, and compare the same fields in `__eq__`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "library-loan",
      type: "scenario",
      title: "How long a loan lasts",
      subskills: ["class-vs-instance", "init-and-self"],
      prompt: [
        "A library lends every book for the same number of days, and sometimes changes that number. Write the class `Loan`.",
        "`Loan(day)` records a book borrowed on day number `day`, a whole number.",
        "`loan.due()` returns the day number the book is due back: the day it was borrowed plus the number of days the library allows now. The library allows 21 days to begin with. It changes that with a line such as `Loan.days = 14`, and from then on `due()` uses the new number for every loan, including loans made before the change.",
        "`loan.notes` is a list that starts empty. Staff add to it with lines such as `loan.notes.append('torn cover')`, and a note on one loan must not show up on any other.",
      ],
      starter: py`
        class Loan:
            def __init__(self, day):
                pass

            def due(self):
                pass
      `,
      tests: [
        { call: "Loan(100).due()", expected: "121" },
        { setup: "a = Loan(3)\nb = Loan(40)", call: "(a.due(), b.due())", expected: "(24, 61)" },
        { setup: "a = Loan(3)\nLoan.days = 14", call: "a.due()", expected: "17" },
        {
          setup: "a = Loan(3)\nLoan.days = 14\nb = Loan(5)\nLoan.days = 30",
          call: "(a.due(), b.due())",
          expected: "(33, 35)",
        },
        { call: "Loan(1).notes", expected: "[]" },
        {
          setup: "a = Loan(3)\nb = Loan(4)\na.notes.append('torn cover')\nc = Loan(5)",
          call: "(a.notes, b.notes, c.notes)",
          expected: "(['torn cover'], [], [])",
        },
      ],
      reference: py`
        class Loan:
            days = 21

            def __init__(self, day):
                self.day = day
                self.notes = []

            def due(self):
                return self.day + self.days
      `,
      alsoAccepted: [
        py`
          class Loan:
              def __init__(self, day):
                  self.borrowed = day
                  self.notes = list()

              def due(self):
                  return self.borrowed + Loan.days


          Loan.days = 21
        `,
        py`
          class Loan:
              days = 21
              notes = []

              def __init__(self, day):
                  self.start = day
                  self.notes = []

              def due(self):
                  total = self.start
                  total += Loan.days
                  return total
        `,
      ],
      wrong: [
        {
          why: "Gives every loan its own `days` in `__init__`, so a change made on `Loan` never reaches any loan.",
          code: py`
            class Loan:
                def __init__(self, day):
                    self.day = day
                    self.days = 21
                    self.notes = []

                def due(self):
                    return self.day + self.days
          `,
        },
        {
          why: "Works out the due day once, when the loan is made, so loans made before a change keep the old one.",
          code: py`
            class Loan:
                days = 21

                def __init__(self, day):
                    self.due_day = day + Loan.days
                    self.notes = []

                def due(self):
                    return self.due_day
          `,
        },
        {
          why: "Makes the list in the class body, so every loan shares one list of notes.",
          code: py`
            class Loan:
                days = 21
                notes = []

                def __init__(self, day):
                    self.day = day

                def due(self):
                    return self.day + self.days
          `,
        },
        {
          why: "Stores the day on the class, so the last loan made changes the day of every earlier one.",
          code: py`
            class Loan:
                days = 21
                day = 0

                def __init__(self, day):
                    Loan.day = day
                    self.notes = []

                def due(self):
                    return Loan.day + Loan.days
          `,
        },
      ],
    },
    {
      id: "app-versions",
      type: "scenario",
      title: "A list of app versions",
      subskills: ["repr-and-eq", "lt-and-sort"],
      prompt: [
        "An app store keeps the versions of an app as `Version` objects. `Version(1, 10)` has `major` 1 and `minor` 10, both whole numbers. The starter stores them. Add what the class needs for these two things to work.",
        "A version shows as its two numbers with a dot between them, both on its own and inside a list. `print(Version(1, 10))` shows `1.10`, and `print([Version(1, 10), Version(2, 0)])` shows `[1.10, 2.0]`.",
        "`sorted(versions)` gives the oldest version first. The version with the lower `major` is older. When the majors are equal, the one with the lower `minor` is older, so 1.2 is older than 1.10.",
      ],
      starter: py`
        class Version:
            def __init__(self, major, minor):
                self.major = major
                self.minor = minor
      `,
      tests: [
        { call: "str(Version(1, 10))", expected: "'1.10'" },
        { call: "str([Version(1, 10), Version(2, 0)])", expected: "'[1.10, 2.0]'" },
        {
          call: "[(v.major, v.minor) for v in sorted([Version(2, 0), Version(1, 10), Version(1, 2)])]",
          expected: "[(1, 2), (1, 10), (2, 0)]",
        },
        {
          call: "[(v.major, v.minor) for v in sorted([Version(10, 1), Version(9, 1200), Version(9, 3)])]",
          expected: "[(9, 3), (9, 1200), (10, 1)]",
        },
        {
          call: "str(sorted([Version(0, 9), Version(3, 1), Version(0, 2)]))",
          expected: "'[0.2, 0.9, 3.1]'",
        },
      ],
      reference: py`
        class Version:
            def __init__(self, major, minor):
                self.major = major
                self.minor = minor

            def __repr__(self):
                return str(self.major) + "." + str(self.minor)

            def __lt__(self, other):
                return (self.major, self.minor) < (other.major, other.minor)
      `,
      alsoAccepted: [
        py`
          class Version:
              def __init__(self, major, minor):
                  self.major = major
                  self.minor = minor

              def __str__(self):
                  return f"{self.major}.{self.minor}"

              def __repr__(self):
                  return str(self)

              def __lt__(self, other):
                  if self.major == other.major:
                      return self.minor < other.minor
                  return self.major < other.major
        `,
        py`
          class Version:
              def __init__(self, major, minor):
                  self.major = major
                  self.minor = minor

              def __repr__(self):
                  return f"{self.major}.{self.minor}"

              def __gt__(self, other):
                  return self.major > other.major or (
                      self.major == other.major and self.minor > other.minor
                  )
        `,
      ],
      wrong: [
        {
          why: "Defines `__str__` only, so a version inside a list still shows as an address.",
          code: py`
            class Version:
                def __init__(self, major, minor):
                    self.major = major
                    self.minor = minor

                def __str__(self):
                    return str(self.major) + "." + str(self.minor)

                def __lt__(self, other):
                    return (self.major, self.minor) < (other.major, other.minor)
          `,
        },
        {
          why: "Compares the versions as text, and as text `1.10` comes before `1.2`.",
          code: py`
            class Version:
                def __init__(self, major, minor):
                    self.major = major
                    self.minor = minor

                def __repr__(self):
                    return str(self.major) + "." + str(self.minor)

                def __lt__(self, other):
                    return str(self) < str(other)
          `,
        },
        {
          why: "Compares only the major numbers, so versions with the same major stay in the order they were given.",
          code: py`
            class Version:
                def __init__(self, major, minor):
                    self.major = major
                    self.minor = minor

                def __repr__(self):
                    return str(self.major) + "." + str(self.minor)

                def __lt__(self, other):
                    return self.major < other.major
          `,
        },
        {
          why: "Calls a version older when either number is lower, so 3.1 can come before 0.9.",
          code: py`
            class Version:
                def __init__(self, major, minor):
                    self.major = major
                    self.minor = minor

                def __repr__(self):
                    return str(self.major) + "." + str(self.minor)

                def __lt__(self, other):
                    return self.major < other.major or self.minor < other.minor
          `,
        },
        {
          why: "Defines `__eq__` instead of an order, so `sorted` has no `<` to use and raises TypeError.",
          code: py`
            class Version:
                def __init__(self, major, minor):
                    self.major = major
                    self.minor = minor

                def __repr__(self):
                    return str(self.major) + "." + str(self.minor)

                def __eq__(self, other):
                    return (self.major, self.minor) == (other.major, other.minor)
          `,
        },
      ],
    },
    {
      id: "forum-usernames",
      type: "scenario",
      title: "Usernames on a forum",
      subskills: ["repr-and-eq", "eq-and-hash"],
      prompt: [
        "People on a forum type their usernames in any mix of capitals, and `Ana`, `ana` and `ANA` are the same person. The starter stores the text in `Username`. Add what the class needs for these things to work.",
        "`a == b` is `True` for two usernames that differ only in capitals, and `False` for any other two. A username is only ever compared with another username.",
        "A set of usernames holds each person once, and a dictionary with usernames as keys finds a person's entry however the name was typed.",
        "`text` still gives the name exactly as it was typed.",
      ],
      starter: py`
        class Username:
            def __init__(self, text):
                self.text = text
      `,
      tests: [
        { call: "Username('Ana') == Username('ana')", expected: "True" },
        { call: "Username('Ana') == Username('Ana')", expected: "True" },
        { call: "Username('Ana') == Username('Anna')", expected: "False" },
        {
          call: "len({Username('Ana'), Username('ANA'), Username('ben'), Username('ana')})",
          expected: "2",
        },
        {
          setup: "posts = {Username('Ben'): 7}",
          call: "(posts[Username('bEN')], Username('bo') in posts)",
          expected: "(7, False)",
        },
        { call: "Username('AnA').text", expected: "'AnA'" },
      ],
      reference: py`
        class Username:
            def __init__(self, text):
                self.text = text

            def __eq__(self, other):
                return self.text.lower() == other.text.lower()

            def __hash__(self):
                return hash(self.text.lower())
      `,
      alsoAccepted: [
        py`
          class Username:
              def __init__(self, text):
                  self.text = text
                  self.key = text.upper()

              def __eq__(self, other):
                  return isinstance(other, Username) and self.key == other.key

              def __hash__(self):
                  return hash(self.key)
        `,
        py`
          class Username:
              def __init__(self, text):
                  self.text = text

              def __eq__(self, other):
                  return self.text.lower() == other.text.lower()

              def __hash__(self):
                  return len(self.text)
        `,
      ],
      wrong: [
        {
          why: "Defines `__eq__` alone, which leaves the class with no hash, so a username cannot go in a set.",
          code: py`
            class Username:
                def __init__(self, text):
                    self.text = text

                def __eq__(self, other):
                    return self.text.lower() == other.text.lower()
          `,
        },
        {
          why: "Hashes the text as typed, so two equal usernames have different hashes and a set keeps both.",
          code: py`
            class Username:
                def __init__(self, text):
                    self.text = text

                def __eq__(self, other):
                    return self.text.lower() == other.text.lower()

                def __hash__(self):
                    return hash(self.text)
          `,
        },
        {
          why: "Lowers the text when it is stored, so the name as it was typed is lost.",
          code: py`
            class Username:
                def __init__(self, text):
                    self.text = text.lower()

                def __eq__(self, other):
                    return self.text == other.text

                def __hash__(self):
                    return hash(self.text)
          `,
        },
        {
          why: "Defines `__hash__` alone, so `==` still asks whether the two are the same object.",
          code: py`
            class Username:
                def __init__(self, text):
                    self.text = text

                def __hash__(self):
                    return hash(self.text.lower())
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "objects", type: "frames" }],
    programs: [
      {
        id: "parcels",
        code: py`
          class Parcel:
              rate = 2

              def __init__(self, label, kg):
                  self.label = label
                  self.kg = kg

              def cost(self):
                  return self.kg * self.rate

              def __eq__(self, other):
                  return self.kg == other.kg

              def __lt__(self, other):
                  return self.kg < other.kg


          def cheaper(a_kg, b_kg):
              a = Parcel("A", a_kg)
              b = Parcel("B", b_kg)
              if a == b:
                  return 0
              if b < a:
                  return b.cost()
              return a.cost()
        `,
        bind: [{ type: "frames" }],
      },
    ],
    presets: [
      {
        id: "A",
        label: "cheaper(6, 4)",
        program: "parcels",
        call: "cheaper(6, 4)",
        lines: "all",
        steps: [
          {
            line: 4,
            event: "call",
            stack: [
              { function: "cheaper", line: 19 },
              { function: "__init__", line: 4 },
            ],
            caption:
              '`Parcel("A", 6)` makes an empty instance and calls `__init__` with it as `self`.',
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                    ],
                  },
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "instance", class: "Parcel", attrs: [] },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              { function: "cheaper", line: 19 },
              { function: "__init__", line: 5 },
            ],
            caption: "Store `label` on the instance that `self` refers to.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                    ],
                  },
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [{ name: "label", value: "A" }],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              { function: "cheaper", line: 19 },
              { function: "__init__", line: 6 },
            ],
            caption: "Store `kg`. `__init__` returns None, and the call hands back the new object.",
            returns: null,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                    ],
                  },
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                ],
              },
            ],
          },
          {
            line: 19,
            caption: "Bind `a` to the new parcel.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            event: "call",
            stack: [
              { function: "cheaper", line: 20 },
              { function: "__init__", line: 4 },
            ],
            caption: '`Parcel("B", 4)` makes a second instance and calls `__init__` again.',
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                    ],
                  },
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o3" } },
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  { id: "o3", kind: "instance", class: "Parcel", attrs: [] },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              { function: "cheaper", line: 20 },
              { function: "__init__", line: 5 },
            ],
            caption: "Store `label` on the second instance.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                    ],
                  },
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o3" } },
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [{ name: "label", value: "B" }],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              { function: "cheaper", line: 20 },
              { function: "__init__", line: 6 },
            ],
            caption: "Store `kg` on it, apart from the first parcel's.",
            returns: null,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                    ],
                  },
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o3" } },
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 20,
            caption: "Bind `b` to the second parcel.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            event: "call",
            stack: [
              { function: "cheaper", line: 21 },
              { function: "__eq__", line: 11 },
            ],
            caption: "`a == b` jumps to `__eq__`, with `a` as `self` and `b` as `other`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                  {
                    name: "__eq__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "other", value: { ref: "o3" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
              },
            ],
            ask: {
              kind: "choice",
              prompt: "Which parcel is `self` in this call?",
              options: ["A", "B"],
              answer: "A",
              check: { expr: "self.label", expected: "'A'" },
            },
          },
          {
            line: 12,
            stack: [
              { function: "cheaper", line: 21 },
              { function: "__eq__", line: 12 },
            ],
            caption: "6 == 4 is False, so `__eq__` returns False.",
            returns: false,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                  {
                    name: "__eq__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "other", value: { ref: "o3" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 21,
            caption: "The `if` gets False, so the function goes on.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            event: "call",
            stack: [
              { function: "cheaper", line: 23 },
              { function: "__lt__", line: 14 },
            ],
            caption: "`b < a` jumps to `__lt__`, with `b` as `self` this time.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                  {
                    name: "__lt__",
                    vars: [
                      { name: "self", value: { ref: "o3" } },
                      { name: "other", value: { ref: "o1" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
              },
            ],
            ask: {
              kind: "value",
              prompt: "What are `self.kg` and `other.kg`?",
              answer: "4 and 6",
              check: { expr: "(self.kg, other.kg)", expected: "(4, 6)" },
            },
          },
          {
            line: 15,
            stack: [
              { function: "cheaper", line: 23 },
              { function: "__lt__", line: 15 },
            ],
            caption: "4 < 6, so `__lt__` returns True.",
            returns: true,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                  {
                    name: "__lt__",
                    vars: [
                      { name: "self", value: { ref: "o3" } },
                      { name: "other", value: { ref: "o1" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 23,
            caption: "Parcel B is the lighter one, so call `b.cost()`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            event: "call",
            stack: [
              { function: "cheaper", line: 24 },
              { function: "cost", line: 8 },
            ],
            caption: "`cost` starts with `b` as `self`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                  { name: "cost", vars: [{ name: "self", value: { ref: "o3" } }] },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            stack: [
              { function: "cheaper", line: 24 },
              { function: "cost", line: 9 },
            ],
            caption:
              "`self.rate` is not on the instance, so the lookup finds 2 on the class: 4 times 2 is 8.",
            returns: 8,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                  { name: "cost", vars: [{ name: "self", value: { ref: "o3" } }] },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
              },
            ],
            ask: {
              kind: "choice",
              prompt: "Where is `rate` found?",
              options: ["On the instance", "On the class"],
              answer: "On the class",
              check: { expr: "'rate' in vars(self)", expected: "False" },
            },
          },
          {
            line: 24,
            caption: "`cheaper` returns 8.",
            returns: 8,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 6 },
                      { name: "b_kg", value: 4 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 6 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 4 },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "cheaper(3, 3)",
        program: "parcels",
        call: "cheaper(3, 3)",
        lines: "selected",
        steps: [
          {
            line: 19,
            caption: "`a` is parcel A, 3 kg.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 3 },
                      { name: "b_kg", value: 3 },
                      { name: "a", value: { ref: "o1" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 3 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                ],
              },
            ],
          },
          {
            line: 20,
            caption: "`b` is parcel B, also 3 kg: a second object.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 3 },
                      { name: "b_kg", value: 3 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 3 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 3 },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            event: "call",
            stack: [
              { function: "cheaper", line: 21 },
              { function: "__eq__", line: 11 },
            ],
            caption: "`a == b` calls `a.__eq__(b)`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 3 },
                      { name: "b_kg", value: 3 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                  {
                    name: "__eq__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "other", value: { ref: "o3" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 3 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 3 },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            stack: [
              { function: "cheaper", line: 21 },
              { function: "__eq__", line: 12 },
            ],
            caption:
              "Both weigh 3 kg, so `__eq__` returns True. Without `__eq__`, `==` would compare identity and give False.",
            returns: true,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 3 },
                      { name: "b_kg", value: 3 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                  {
                    name: "__eq__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "other", value: { ref: "o3" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 3 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 3 },
                    ],
                  },
                ],
              },
            ],
            ask: {
              kind: "choice",
              prompt: "Does `__eq__` return True or False?",
              options: ["True", "False"],
              answer: "True",
              check: { expr: "self.kg == other.kg", expected: "True" },
            },
          },
          {
            line: 21,
            caption: "The `if` gets True.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 3 },
                      { name: "b_kg", value: 3 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 3 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 3 },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 22,
            caption: "`cheaper` returns 0 without ever using `<`.",
            returns: 0,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "cheaper",
                    vars: [
                      { name: "a_kg", value: 3 },
                      { name: "b_kg", value: 3 },
                      { name: "a", value: { ref: "o1" } },
                      { name: "b", value: { ref: "o3" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "A" },
                      { name: "kg", value: 3 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Parcel",
                    bases: [],
                    methods: ["__init__", "cost", "__eq__", "__lt__"],
                    attrs: [{ name: "rate", value: 2 }],
                  },
                  {
                    id: "o3",
                    kind: "instance",
                    class: "Parcel",
                    attrs: [
                      { name: "label", value: "B" },
                      { name: "kg", value: 3 },
                    ],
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
      id: "bank-account",
      kind: "code",
      title: "BankAccount that rejects overdrafts",
      subskills: ["init-and-self", "method-call"],
      statement: [
        "Write a class `BankAccount`. `BankAccount(owner)` opens an account with a balance of 0, and `BankAccount(owner, balance)` opens one with that balance. Store them as `self.owner` and `self.balance`.",
        "`deposit(amount)` adds to the balance. `withdraw(amount)` takes the money out and returns True, unless that would leave the balance below 0: then it changes nothing and returns False.",
      ],
      starter: py`
        class BankAccount:
            def __init__(self, owner, balance=0):
                pass

            def deposit(self, amount):
                pass

            def withdraw(self, amount):
                pass
      `,
      tests: [
        { call: 'BankAccount("ines").balance', expected: "0" },
        { call: 'BankAccount("ines", 50).owner', expected: "'ines'" },
        {
          setup: 'acc = BankAccount("ines", 50)',
          call: "(acc.withdraw(20), acc.balance)",
          expected: "(True, 30)",
        },
        {
          setup: 'acc = BankAccount("ines", 50)',
          call: "(acc.withdraw(51), acc.balance)",
          expected: "(False, 50)",
        },
        {
          setup: 'acc = BankAccount("ines", 50)',
          call: "(acc.withdraw(50), acc.balance)",
          expected: "(True, 0)",
        },
        {
          setup: 'acc = BankAccount("omar")\nacc.deposit(15)',
          call: "(acc.withdraw(10), acc.balance)",
          expected: "(True, 5)",
        },
        {
          setup: 'a = BankAccount("a", 10)\nb = BankAccount("b", 10)\na.deposit(5)',
          call: "(a.balance, b.balance)",
          expected: "(15, 10)",
        },
      ],
      reference: py`
        class BankAccount:
            def __init__(self, owner, balance=0):
                self.owner = owner
                self.balance = balance

            def deposit(self, amount):
                self.balance = self.balance + amount

            def withdraw(self, amount):
                if amount > self.balance:
                    return False
                self.balance = self.balance - amount
                return True
      `,
      wrong: [
        {
          why: "Refuses when the amount equals the balance, so an account cannot be emptied.",
          code: py`
            class BankAccount:
                def __init__(self, owner, balance=0):
                    self.owner = owner
                    self.balance = balance

                def deposit(self, amount):
                    self.balance = self.balance + amount

                def withdraw(self, amount):
                    if amount >= self.balance:
                        return False
                    self.balance = self.balance - amount
                    return True
          `,
        },
        {
          why: "Takes the money out before checking, so a refused withdrawal still leaves the balance changed.",
          code: py`
            class BankAccount:
                def __init__(self, owner, balance=0):
                    self.owner = owner
                    self.balance = balance

                def deposit(self, amount):
                    self.balance = self.balance + amount

                def withdraw(self, amount):
                    self.balance = self.balance - amount
                    return self.balance >= 0
          `,
        },
        {
          why: "Returns nothing on success, so the caller gets None instead of True.",
          code: py`
            class BankAccount:
                def __init__(self, owner, balance=0):
                    self.owner = owner
                    self.balance = balance

                def deposit(self, amount):
                    self.balance = self.balance + amount

                def withdraw(self, amount):
                    if amount > self.balance:
                        return False
                    self.balance = self.balance - amount
          `,
        },
      ],
    },
    {
      id: "count-accounts",
      kind: "code",
      title: "Count the accounts opened",
      subskills: ["class-vs-instance"],
      statement: [
        "The starter is a working `BankAccount`.",
        "Give it a class attribute `opened` that counts how many accounts have been created. It starts at 0 and goes up by one each time an account is made. Reading `opened` through any account gives the same count as reading it through the class.",
      ],
      starter: py`
        class BankAccount:
            def __init__(self, owner, balance=0):
                self.owner = owner
                self.balance = balance

            def deposit(self, amount):
                self.balance = self.balance + amount
      `,
      tests: [
        { call: "BankAccount.opened", expected: "0" },
        {
          setup: 'a = BankAccount("a")\nb = BankAccount("b", 5)\nc = BankAccount("c")',
          call: "BankAccount.opened",
          expected: "3",
        },
        {
          setup: 'a = BankAccount("a")\nb = BankAccount("b")',
          call: "(a.opened, b.opened, BankAccount.opened)",
          expected: "(2, 2, 2)",
        },
        {
          setup: 'a = BankAccount("a")\na.deposit(4)\na.deposit(4)',
          call: "BankAccount.opened",
          expected: "1",
        },
      ],
      reference: py`
        class BankAccount:
            opened = 0

            def __init__(self, owner, balance=0):
                self.owner = owner
                self.balance = balance
                BankAccount.opened = BankAccount.opened + 1

            def deposit(self, amount):
                self.balance = self.balance + amount
      `,
      wrong: [
        {
          why: "Writes `self.opened += 1`, which gives each account its own count of 1 and leaves the class count at 0.",
          code: py`
            class BankAccount:
                opened = 0

                def __init__(self, owner, balance=0):
                    self.owner = owner
                    self.balance = balance
                    self.opened += 1

                def deposit(self, amount):
                    self.balance = self.balance + amount
          `,
        },
        {
          why: "Counts in `deposit` instead of `__init__`, so it counts deposits, not accounts.",
          code: py`
            class BankAccount:
                opened = 0

                def __init__(self, owner, balance=0):
                    self.owner = owner
                    self.balance = balance

                def deposit(self, amount):
                    self.balance = self.balance + amount
                    BankAccount.opened = BankAccount.opened + 1
          `,
        },
      ],
    },
    {
      id: "fraction",
      kind: "code",
      title: "Fraction with __eq__, __add__ and __repr__",
      subskills: ["repr-and-eq", "method-call"],
      statement: [
        "`Fraction(num, den)` holds a whole-number numerator and a positive denominator. The given `__init__` stores it in lowest terms, using the given `gcd`, so `Fraction(2, 4)` stores 1 and 2.",
        "Write three special methods. `__repr__` returns text in the form `Fraction(1, 2)`. `__eq__` says whether two fractions have the same value, and a fraction is never equal to anything that is not a fraction. `__add__` returns a new fraction for `a + b` and changes neither `a` nor `b`.",
        "`a / b + c / d` is `(a * d + c * b) / (b * d)`, and `isinstance(x, Fraction)` is True when `x` is a `Fraction`.",
      ],
      starter: py`
        def gcd(a, b):
            while b != 0:
                a, b = b, a % b
            return abs(a)


        class Fraction:
            def __init__(self, num, den):
                g = gcd(num, den)
                self.num = num // g
                self.den = den // g

            def __repr__(self):
                pass

            def __eq__(self, other):
                pass

            def __add__(self, other):
                pass
      `,
      tests: [
        { call: "repr(Fraction(2, 4))", expected: "'Fraction(1, 2)'" },
        { call: "repr([Fraction(-3, 6)])", expected: "'[Fraction(-1, 2)]'" },
        { call: "Fraction(1, 2) == Fraction(3, 6)", expected: "True" },
        { call: "Fraction(1, 2) == Fraction(1, 3)", expected: "False" },
        { call: "Fraction(2, 3) == Fraction(2, 5)", expected: "False" },
        { call: "Fraction(1, 2) == 0.5", expected: "False" },
        { call: "repr(Fraction(1, 2) + Fraction(1, 3))", expected: "'Fraction(5, 6)'" },
        { call: "repr(Fraction(1, 4) + Fraction(1, 4))", expected: "'Fraction(1, 2)'" },
        { call: "Fraction(2, 3) + Fraction(1, 3) == Fraction(1, 1)", expected: "True" },
        {
          setup: "a = Fraction(1, 5)\nb = a + a",
          call: "(repr(a), repr(b))",
          expected: "('Fraction(1, 5)', 'Fraction(2, 5)')",
        },
      ],
      reference: py`
        def gcd(a, b):
            while b != 0:
                a, b = b, a % b
            return abs(a)


        class Fraction:
            def __init__(self, num, den):
                g = gcd(num, den)
                self.num = num // g
                self.den = den // g

            def __repr__(self):
                return "Fraction(" + str(self.num) + ", " + str(self.den) + ")"

            def __eq__(self, other):
                if not isinstance(other, Fraction):
                    return False
                return self.num == other.num and self.den == other.den

            def __add__(self, other):
                return Fraction(self.num * other.den + other.num * self.den, self.den * other.den)
      `,
      alsoAccepted: [
        py`
          def gcd(a, b):
              while b != 0:
                  a, b = b, a % b
              return abs(a)


          class Fraction:
              def __init__(self, num, den):
                  g = gcd(num, den)
                  self.num = num // g
                  self.den = den // g

              def __repr__(self):
                  return f"Fraction({self.num}, {self.den})"

              def __eq__(self, other):
                  return isinstance(other, Fraction) and self.num * other.den == other.num * self.den

              def __add__(self, other):
                  num = self.num * other.den + other.num * self.den
                  return Fraction(num, self.den * other.den)
        `,
      ],
      wrong: [
        {
          why: "Adds the numerators and the denominators, so a half plus a third comes out as two fifths.",
          code: py`
            def gcd(a, b):
                while b != 0:
                    a, b = b, a % b
                return abs(a)


            class Fraction:
                def __init__(self, num, den):
                    g = gcd(num, den)
                    self.num = num // g
                    self.den = den // g

                def __repr__(self):
                    return "Fraction(" + str(self.num) + ", " + str(self.den) + ")"

                def __eq__(self, other):
                    return isinstance(other, Fraction) and (self.num, self.den) == (other.num, other.den)

                def __add__(self, other):
                    return Fraction(self.num + other.num, self.den + other.den)
          `,
        },
        {
          why: "Changes `self` inside `__add__`, so `a + a` alters `a`.",
          code: py`
            def gcd(a, b):
                while b != 0:
                    a, b = b, a % b
                return abs(a)


            class Fraction:
                def __init__(self, num, den):
                    g = gcd(num, den)
                    self.num = num // g
                    self.den = den // g

                def __repr__(self):
                    return "Fraction(" + str(self.num) + ", " + str(self.den) + ")"

                def __eq__(self, other):
                    return isinstance(other, Fraction) and (self.num, self.den) == (other.num, other.den)

                def __add__(self, other):
                    num = self.num * other.den + other.num * self.den
                    den = self.den * other.den
                    g = gcd(num, den)
                    self.num = num // g
                    self.den = den // g
                    return self
          `,
        },
        {
          why: "Compares only numerators, so two thirds equals two fifths.",
          code: py`
            def gcd(a, b):
                while b != 0:
                    a, b = b, a % b
                return abs(a)


            class Fraction:
                def __init__(self, num, den):
                    g = gcd(num, den)
                    self.num = num // g
                    self.den = den // g

                def __repr__(self):
                    return "Fraction(" + str(self.num) + ", " + str(self.den) + ")"

                def __eq__(self, other):
                    return isinstance(other, Fraction) and self.num == other.num

                def __add__(self, other):
                    return Fraction(self.num * other.den + other.num * self.den, self.den * other.den)
          `,
        },
        {
          why: "Prints the text in `__repr__` instead of returning it, so `repr` gets None and raises TypeError.",
          code: py`
            def gcd(a, b):
                while b != 0:
                    a, b = b, a % b
                return abs(a)


            class Fraction:
                def __init__(self, num, den):
                    g = gcd(num, den)
                    self.num = num // g
                    self.den = den // g

                def __repr__(self):
                    print("Fraction(" + str(self.num) + ", " + str(self.den) + ")")

                def __eq__(self, other):
                    return isinstance(other, Fraction) and (self.num, self.den) == (other.num, other.den)

                def __add__(self, other):
                    return Fraction(self.num * other.den + other.num * self.den, self.den * other.den)
          `,
        },
      ],
    },
    {
      id: "point-key",
      kind: "code",
      title: "Point as a dictionary key",
      subskills: ["eq-and-hash", "repr-and-eq"],
      statement: [
        "A map program keys a dictionary by `Point` objects. A point made later with the same x and y must find the same entry, and a set of points must hold each position once.",
        "Add the special methods that make this work. A point is never equal to anything that is not a point. `isinstance(x, Point)` is True when `x` is a `Point`.",
      ],
      starter: py`
        class Point:
            def __init__(self, x, y):
                self.x = x
                self.y = y
      `,
      tests: [
        { setup: 'd = {Point(1, 2): "home"}', call: "d[Point(1, 2)]", expected: "'home'" },
        { call: "len({Point(0, 0), Point(0, 0), Point(0, 1)})", expected: "2" },
        { call: "Point(3, 4) == Point(4, 3)", expected: "False" },
        { call: "Point(3, 4) == (3, 4)", expected: "False" },
        {
          setup: "d = {}\nd[Point(5, 5)] = 1\nd[Point(5, 5)] = 2",
          call: "list(d.values())",
          expected: "[2]",
        },
      ],
      reference: py`
        class Point:
            def __init__(self, x, y):
                self.x = x
                self.y = y

            def __eq__(self, other):
                if not isinstance(other, Point):
                    return False
                return self.x == other.x and self.y == other.y

            def __hash__(self):
                return hash((self.x, self.y))
      `,
      wrong: [
        {
          why: "Defines `__eq__` alone, which leaves `Point` with no hash, so it cannot be a key.",
          code: py`
            class Point:
                def __init__(self, x, y):
                    self.x = x
                    self.y = y

                def __eq__(self, other):
                    return isinstance(other, Point) and self.x == other.x and self.y == other.y
          `,
        },
        {
          why: "Hashes the object's identity, so a new point with the same x and y looks in a different place and is never found.",
          code: py`
            class Point:
                def __init__(self, x, y):
                    self.x = x
                    self.y = y

                def __eq__(self, other):
                    return isinstance(other, Point) and self.x == other.x and self.y == other.y

                def __hash__(self):
                    return id(self)
          `,
        },
        {
          why: "Compares the coordinates as an unordered pair, so (3, 4) equals (4, 3).",
          code: py`
            class Point:
                def __init__(self, x, y):
                    self.x = x
                    self.y = y

                def __eq__(self, other):
                    return isinstance(other, Point) and {self.x, self.y} == {other.x, other.y}

                def __hash__(self):
                    return hash(self.x + self.y)
          `,
        },
      ],
    },
  ],

  defence: [
    '"Which of your attributes live on the instance and which on the class, and what would break if one moved?"',
    '"Show me the call your method makes when client code writes `a < b`. Which object is `self`?"',
    '"Two of your objects are equal. Do they have equal hashes, and what would happen in a set if they did not?"',
    '"What does your `__eq__` do when the other value is not one of your objects?"',
  ],
} satisfies SubconceptInput;
