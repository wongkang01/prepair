// DSA-S2.4 Inheritance and Polymorphism: lookup through parents, super(), abstract base classes and composition.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.object-oriented-programming.inheritance-and-overriding",
  code: "DSA-S2.4",
  track: "dsa",
  tier: "silver",
  subtier: 2,
  pattern: "Object-Oriented Programming",
  name: "Inheritance and Polymorphism",
  summary:
    "Build a class on another one, follow a lookup up the chain of parents, extend a method with `super()`, write loops that work for every subclass, and choose composition when one thing only has another.",
  buildsOn: [
    "dsa.object-oriented-programming.classes-and-instances",
    "dsa.object-oriented-programming.encapsulation-and-invariants",
  ],
  followedBy: ["dsa.abstract-data-types.exceptions"],

  triggers: [
    "is a kind of",
    "same as the parent except",
    "treat them all the same way",
    "every shape must provide",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "`class Drum(Instrument):` makes `Drum` a subclass of `Instrument`. A lookup such as `d.play` searches the instance, then `Drum`, then `Instrument`, and uses the first match. A method in the subclass with the same name overrides the parent's; one that calls `super().play()` inside extends it, running the parent's version as part of its own.",
      },
      {
        kind: "text",
        text: "Making an object runs one `__init__`: the first one that lookup finds. A child `__init__` runs the parent's only by calling `super().__init__(...)`.",
      },
      {
        kind: "text",
        text: "A loop that calls `item.play()` on every item of a list does not need to know any item's class: each object answers with its own method. That is polymorphism.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          from abc import ABC, abstractmethod


          class Instrument(ABC):
              @abstractmethod
              def play(self):
                  pass
        `,
      },
      {
        kind: "text",
        text: "The import line brings in two names from the `abc` module. A class that inherits from `ABC` and marks a method `@abstractmethod` is an abstract base class: it cannot be instantiated, and neither can a subclass that leaves out any of its abstract methods.",
      },
      {
        kind: "text",
        text: "Inherit when the new class is a kind of the old one and could stand in for it anywhere. When one thing only has or uses another, store it as an attribute instead. That is composition.",
      },
    ],
    links: [
      {
        title: "Python tutorial: Classes",
        url: "https://docs.python.org/3/tutorial/classes.html",
        note: "the section on inheritance",
      },
      {
        title: "Python library: abc",
        url: "https://docs.python.org/3/library/abc.html",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "lookup-chain",
        title: "Lookup along the chain",
        statement:
          "Trace attribute and method lookup from the instance to its class and then to its parents.",
        opening:
          '"`Tool` defines `use()` and `grip = "smooth"`. `Saw(Tool)` sets `grip = "rubber"`. `JigSaw(Saw)` defines nothing. For `j = JigSaw()`, where is `j.use` found, and what is `j.grip`? Then `j.grip = "foam"`: what do `j.grip` and `JigSaw().grip` give?"',
        level4:
          '"Python searches the instance, then JigSaw, then Saw, then Tool, and takes the first match. `use` is found on Tool, and `grip` on Saw, so rubber. After the assignment `j` has its own `grip`, so `j.grip` is foam, but a new JigSaw still finds rubber on Saw, because assigning through an instance never changes a class. A lookup reads at most four tables here, one per level, and a name found nowhere raises AttributeError only after the whole chain is searched. With composition instead, an object looks only at itself and its own class, and passes calls on by hand."',
        belowLevel4:
          "The player looks in the parent before the child, or thinks an assignment through an instance changes the class it was found on.",
        followUps: [
          {
            when: 'The player says `j.grip = "foam"` changes `Saw.grip`.',
            ask: '"After that line, what does `Saw().grip` give?"',
          },
        ],
      },
      {
        id: "override-or-extend",
        title: "Inherit, override, extend",
        statement: "Tell apart a method that is inherited, overridden, or extended with `super()`.",
        opening:
          '"`Report.render()` returns a title line. `SalesReport` must give the same title with a totals line under it, and `DraftReport` must give only the word DRAFT. Which one replaces `render`, which one extends it, and what does each look like?"',
        level4:
          "\"DraftReport replaces it: its `render` returns DRAFT and never calls the parent. SalesReport extends it: its `render` calls `super().render()` and adds the totals line, so a later change to the title format reaches it for free. A third subclass with no `render` inherits the parent's unchanged. Inside the extending version I must call `super().render()`, not `self.render()`, which would find SalesReport's own method again and call itself until Python gives up. Each `super()` call adds one frame. Copying the title code into SalesReport instead would work today and drift the first time Report changes.\"",
        belowLevel4:
          "The player cannot say which version runs when both parent and child define the method, or uses `self.method()` where `super().method()` is needed.",
      },
      {
        id: "which-init",
        title: "Which __init__ runs",
        statement: "Predict which `__init__` runs and which attributes exist afterwards.",
        opening:
          '"`Printer.__init__` sets `self.ink`. `LabelPrinter(Printer)` has its own `__init__` that sets `self.tape` and never calls `super()`. After `p = LabelPrinter()`, which attributes does `p` have, and what happens at `p.ink`?"',
        level4:
          "\"Only one `__init__` runs: the first the lookup finds, which is LabelPrinter's. It sets `tape` and nothing else, so `p` has only `tape`, and `p.ink` raises AttributeError, or, worse, quietly reads a class attribute called `ink` if Printer has one. The fix is `super().__init__(...)` as the first line, passing what the parent needs, then the child's own attributes, so every parent method can rely on the parent's attributes. If LabelPrinter had no `__init__` at all, Printer's would run, and `tape` would be the one missing. One object, one `__init__` call, plus one more per `super()` in the chain.\"",
        belowLevel4:
          "The player says both `__init__` methods run automatically, or cannot say which attributes exist after the call.",
        followUps: [
          {
            when: "The player says the parent's `__init__` runs first on its own.",
            ask: '"Add a print to `Printer.__init__`. Does it appear when you run `LabelPrinter()`?"',
          },
        ],
      },
      {
        id: "polymorphism",
        title: "One loop, many classes",
        statement: "Explain how one loop can call the same method on objects of different classes.",
        opening:
          '"A music app\'s queue holds songs, podcasts and adverts, and `queue_length` adds up `item.duration()` over every item. Audiobooks arrive as a new class. What changes in `queue_length`, and why does it keep working?"',
        level4:
          '"Nothing changes in `queue_length`. It calls `item.duration()` on each item, and the lookup finds the method on that item\'s own class, so each object answers with its own rule; Audiobook only has to provide `duration()`. The loop makes one call per item, n calls for n items, whatever the mix of classes. If Audiobook forgot `duration` and no parent class supplied one, the loop would fail part-way with AttributeError; an abstract base class with an abstract `duration` moves that error to the moment an audiobook is made. The alternative, an `isinstance` chain inside the loop, has to be edited for every new class and breaks the day someone forgets."',
        belowLevel4:
          "The player would add a branch for the new class inside the loop, or cannot say where Python finds the method for each item.",
      },
      {
        id: "abstract-base",
        title: "Abstract base classes",
        statement:
          "Define an abstract base class and say what happens when a subclass omits an abstract method.",
        opening:
          '"`Plugin(ABC)` has abstract methods `run` and `name`. `Exporter(Plugin)` defines only `run`. What happens at `Exporter()`? Compare it with a plain base class whose `name` just says `pass`."',
        level4:
          '"`Exporter()` raises TypeError straight away, because a class with an abstract method still missing cannot be instantiated, and the message names `name`. `Plugin()` raises too. With a plain base class, `Exporter()` works and `name()` quietly returns None, so the mistake surfaces later, maybe as None printed in a menu. The check runs once, when an object is made, not on every call. Concrete methods in the ABC, such as a `describe` that calls `self.name()`, are inherited as usual. I reach for an ABC when several classes must share an interface that other code relies on."',
        belowLevel4:
          "The player expects the error only when the missing method is called, or cannot say what the decorator adds over a method whose body is `pass`.",
      },
      {
        id: "is-a-or-has-a",
        title: "Is-a or has-a",
        statement:
          "Decide between is-a (inheritance) and has-a (composition) for a described relationship.",
        opening:
          '"An `Itinerary` must keep its stops in date order. Callers add a stop, and ask for the next one. Should the class inherit from `list`, or hold one? Why?"',
        level4:
          '"Hold one. An itinerary is not a kind of list; it has one. Inheriting would hand callers every list method, so they could append a stop at the end, sort by name or clear the list, and the date order would be gone. Holding `self._stops` and exposing only `add_stop` and `next_stop` keeps the interface small, and only my own methods can break the order. My test: could the new class stand in for the parent everywhere the parent is used? A lecturer passes that test against an employee, so there I would inherit. The cost of composing is one short method for each call I pass on."',
        belowLevel4:
          "The player inherits to reuse code whenever two classes share some methods, without asking whether one is a kind of the other.",
      },
    ],
  },

  drills: [
    {
      id: "alarms",
      type: "trace",
      title: "Three alarm classes in one loop",
      subskills: ["lookup-chain", "override-or-extend", "polymorphism"],
      prompt: [
        "Trace the program by hand and answer each question.",
        '`"ab" * 2` repeats the text: `"abab"`.',
      ],
      tag: "trace:multi-class",
      program: py`
        class Alarm:
            volume = 1

            def __init__(self, room):
                self.room = room

            def sound(self):
                return "beep"

            def report(self):
                return self.room + ": " + self.sound() * self.volume


        class SmokeAlarm(Alarm):
            volume = 2

            def sound(self):
                return "BEEP"


        class KitchenAlarm(SmokeAlarm):
            def __init__(self, room, oven):
                super().__init__(room)
                self.oven = oven

            def sound(self):
                if self.oven:
                    return "hush"
                return super().sound() + "!"


        alarms = [Alarm("hall"), SmokeAlarm("loft"), KitchenAlarm("kitchen", False), KitchenAlarm("flat", True)]
        for a in alarms:
            print(a.report())
      `,
      checkpoints: [
        {
          question: 'Which class is the `__init__` written in that runs for `SmokeAlarm("loft")`?',
          format: "A class name",
          answer: "`Alarm`. `SmokeAlarm` has no `__init__` of its own, so it inherits this one.",
          check: {
            kind: "value",
            expr: "next(c.__name__ for c in type(self).__mro__ if '__init__' in vars(c))",
            expected: "'Alarm'",
            accept: ["'class Alarm'", "'Alarm class'", "'Alarm.__init__'"],
            at: { line: 5, when: "room == 'loft'" },
          },
        },
        {
          question:
            '`report` is written in `Alarm`. When it runs for the alarm in room "kitchen", which class is `self.volume` found on, and what is its value?',
          format: "class, value",
          answer: "On `SmokeAlarm`, the first class up the chain that sets it: 2.",
          check: {
            kind: "value",
            expr: "(next(c.__name__ for c in type(self).__mro__ if 'volume' in vars(c)), self.volume)",
            expected: "('SmokeAlarm', 2)",
            accept: ["('SmokeAlarm class', 2)", "('SmokeAlarm.volume', 2)"],
            at: { line: 11, when: "self.room == 'kitchen'" },
          },
        },
        {
          question:
            'What is the call stack when line 18 runs for the alarm in room "kitchen", outermost first? Give the function names, separated by commas, starting with `module`.',
          format: "Function names, separated by commas",
          answer:
            "The module, then `report`, then `KitchenAlarm.sound`, then `SmokeAlarm.sound`, reached through `super()`.",
          check: {
            kind: "value",
            expr: "call_stack()",
            expected: "['<module>', 'report', 'sound', 'sound']",
            accept: ["['<module>', 'report', 'KitchenAlarm.sound', 'SmokeAlarm.sound']"],
            at: { line: 18, when: "self.room == 'kitchen'" },
          },
        },
        {
          question: "How many times does line 8 run?",
          answer: "Once, for the hall. Every other alarm finds a `sound` lower down the chain.",
          check: { kind: "runs", line: 8, expected: 1 },
        },
        {
          question: "How many times does line 18 run?",
          answer:
            "Twice: once for the loft, and once through `super()` for the kitchen. The flat returns `hush` first.",
          check: { kind: "runs", line: 18, expected: 2 },
        },
        {
          question: "What is printed?",
          answer:
            "`hall: beep`, `loft: BEEPBEEP`, `kitchen: BEEP!BEEP!` and `flat: hushhush`, one per line.",
          check: {
            kind: "stdout",
            expected: "hall: beep\nloft: BEEPBEEP\nkitchen: BEEP!BEEP!\nflat: hushhush\n",
          },
        },
        {
          question: "Which class's `sound` replaces its parent's, and which class's extends it?",
          answer:
            "`SmokeAlarm.sound` replaces `Alarm.sound`. `KitchenAlarm.sound` extends `SmokeAlarm.sound` with `super()`, unless the oven is on.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "colours-up-the-chain",
      type: "trace",
      title: "Class attributes at three levels",
      subskills: ["lookup-chain"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:multi-class",
      program: py`
        class Base:
            colour = "grey"
            size = 1

            def label(self):
                return self.colour + " " + str(self.size)


        class Mid(Base):
            colour = "blue"


        class Leaf(Mid):
            def label(self):
                return "leaf " + super().label()


        x = Leaf()
        y = Mid()
        print(x.label(), y.label())
        Mid.size = 5
        x.colour = "red"
        print(x.label(), y.label())
        print(Base.size, Leaf.size)
      `,
      checkpoints: [
        {
          question: "On line 20, `Base.label` runs for `x`. Which class is `self.colour` found on?",
          format: "A class name",
          answer: "On `Mid`: `x` has no attribute of its own yet, and `Leaf` sets no colour.",
          check: {
            kind: "value",
            expr: "next(c.__name__ for c in type(self).__mro__ if 'colour' in vars(c))",
            expected: "'Mid'",
            accept: ["'class Mid'", "'Mid class'", "'Mid.colour'", "('Mid', 'blue')"],
            at: { line: 6, hit: 1 },
          },
        },
        {
          question:
            "What is the call stack when line 6 runs for `x`, outermost first? Give the function names, separated by commas, starting with `module`.",
          format: "Function names, separated by commas",
          answer: "The module, then `Leaf.label`, then `Base.label`, reached through `super()`.",
          check: {
            kind: "value",
            expr: "call_stack()",
            expected: "['<module>', 'label', 'label']",
            accept: ["['<module>', 'Leaf.label', 'Base.label']"],
            at: { line: 6, hit: 1 },
          },
        },
        {
          question:
            "Line 21 sets `Mid.size`. Name the classes that hold a `size` of their own afterwards.",
          format: "class names, separated by commas",
          answer: "`Base` with 1 and `Mid` with 5. `Leaf` has none; it reads `Mid`'s.",
          check: {
            kind: "value",
            expr: "sorted(c.__name__ for c in (Base, Mid, Leaf) if 'size' in vars(c))",
            expected: "['Base', 'Mid']",
            accept: ["['Mid', 'Base']"],
            at: { line: 22 },
          },
        },
        {
          question: "After line 22, on which object or class is `x.colour` found?",
          format: "An object or a class",
          answer: "On `x` itself. The assignment gave `x` an attribute of its own.",
          check: {
            kind: "value",
            expr: "'x' if 'colour' in vars(x) else 'Mid'",
            expected: "'x'",
            accept: [
              "'x itself'",
              "'on x'",
              "'on x itself'",
              "'x.colour'",
              "'instance'",
              "'the instance'",
              "'instance x'",
              "'the instance x'",
              "'object x'",
              "'the object x'",
              "('x', 'red')",
            ],
            at: { line: 23 },
          },
        },
        {
          question: "Does line 22 change what `y.colour` gives?",
          answer: "No. `y` still finds blue on `Mid`, which line 22 never touches.",
          check: {
            kind: "value",
            expr: "y.colour != 'blue'",
            expected: "False",
            at: { line: 23 },
          },
        },
        {
          question: "What is printed?",
          answer: "`leaf blue 1 blue 1`, then `leaf red 5 blue 5`, then `1 5`.",
          check: { kind: "stdout", expected: "leaf blue 1 blue 1\nleaf red 5 blue 5\n1 5\n" },
        },
      ],
    },
    {
      id: "three-greeters",
      type: "predict",
      title: "Three greeters",
      subskills: ["override-or-extend"],
      prompt: ["Give the output without running the code."],
      program: py`
        class Greeter:
            def greet(self, name):
                return "Hello, " + name


        class Plain(Greeter):
            pass


        class Shout(Greeter):
            def greet(self, name):
                return "HEY " + name.upper()


        class Polite(Greeter):
            def greet(self, name):
                return super().greet(name) + ". Welcome."


        for g in [Plain(), Shout(), Polite()]:
            print(g.greet("eve"))
      `,
      expected: { kind: "prints", stdout: "Hello, eve\nHEY EVE\nHello, eve. Welcome.\n" },
      explanation: [
        "`Plain` inherits `greet` unchanged. `Shout` replaces it and never calls the parent. `Polite` extends it: `super().greet(name)` runs `Greeter.greet`, and `Polite` adds to the result.",
      ],
      followUps: [
        {
          question: 'Line 17 becomes `return self.greet(name) + ". Welcome."`. What happens now?',
          line: 17,
          replacement: 'return self.greet(name) + ". Welcome."',
          expected: {
            kind: "raises",
            exception: "RecursionError",
            stdout: "Hello, eve\nHEY EVE\n",
          },
        },
      ],
    },
    {
      id: "missing-super-init",
      type: "predict",
      title: "An online course",
      subskills: ["which-init"],
      prompt: [
        "Give the output without running the code. If the program stops with an error, give what was printed before it and the error's type.",
        "`vars(obj)` gives the object's own attributes as a dictionary, and `sorted` of a dictionary gives its keys in order.",
      ],
      program: py`
        class Course:
            def __init__(self, title):
                self.title = title
                self.enrolled = []

            def describe(self):
                return self.title + ": " + str(len(self.enrolled)) + " enrolled"


        class OnlineCourse(Course):
            def __init__(self, title, url):
                self.url = url


        c = OnlineCourse("Rust", "rust.example")
        print(c.url)
        print(sorted(vars(c)))
        print(c.describe())
      `,
      expected: {
        kind: "raises",
        exception: "AttributeError",
        stdout: "rust.example\n['url']\n",
      },
      explanation: [
        "Only `OnlineCourse.__init__` runs, because it is the first `__init__` the lookup finds, and it never calls the parent's. So `c` has a `url` and nothing else.",
        "`describe` is inherited and reads `self.title`, which was never set.",
      ],
      followUps: [
        {
          question:
            "Line 12 becomes two lines: `super().__init__(title)` and then `self.url = url`. What is printed now?",
          line: 12,
          replacement: "super().__init__(title)\nself.url = url",
          expected: {
            kind: "prints",
            stdout: "rust.example\n['enrolled', 'title', 'url']\nRust: 0 enrolled\n",
          },
        },
      ],
    },
    {
      id: "abstract-gauge",
      type: "predict",
      title: "Two gauges",
      subskills: ["abstract-base"],
      prompt: [
        "Give the output without running the code. If the program stops with an error, give what was printed before it and the error's type.",
        "`from abc import ABC, abstractmethod` brings in two names from the `abc` module.",
      ],
      program: py`
        from abc import ABC, abstractmethod


        class Gauge(ABC):
            @abstractmethod
            def read(self):
                pass

            def report(self):
                return "reading " + str(self.read())


        class Thermo(Gauge):
            def read(self):
                return 21


        class Manual(Gauge):
            def report(self):
                return "by hand"


        print(Thermo().report())
        m = Manual()
        print(m.report())
      `,
      expected: { kind: "raises", exception: "TypeError", stdout: "reading 21\n" },
      explanation: [
        "`Thermo` provides `read`, so it can be made, and it inherits `report`, which calls its `read`.",
        "`Manual` overrides `report` but still lacks `read`, so `Manual()` raises `TypeError` before `report` could ever be called.",
      ],
      followUps: [
        {
          question: "Line 19 becomes `def read(self):`. What is printed now?",
          line: 19,
          replacement: "def read(self):",
          expected: { kind: "prints", stdout: "reading 21\nreading by hand\n" },
        },
      ],
    },
    {
      id: "entry-prices",
      type: "trace",
      title: "One loop over three ticket classes",
      subskills: ["polymorphism"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:multi-class",
      program: py`
        class Entry:
            def __init__(self, base):
                self.base = base

            def price(self):
                return self.base


        class Child(Entry):
            def price(self):
                return self.base // 2


        class Senior(Entry):
            def price(self):
                return self.base - 3


        def total(tickets):
            t = 0
            for ticket in tickets:
                t = t + ticket.price()
            return t


        group = [Entry(12), Child(12), Senior(12), Child(9)]
        print(total(group))
      `,
      checkpoints: [
        {
          question: "What is `t` after each turn of the loop?",
          answer: "12, 18, 27 and 31.",
          check: {
            kind: "value",
            expr: "t",
            expected: "[12, 18, 27, 31]",
            at: { line: 21, when: "loop_index(21) >= 1", hit: "all" },
          },
        },
        {
          question: "How many times does line 11 run?",
          answer: "Twice, once for each `Child`.",
          check: { kind: "runs", line: 11, expected: 2 },
        },
        {
          question: "How many times does line 6 run?",
          answer: "Once: only the plain `Entry` uses the parent's `price`.",
          check: { kind: "runs", line: 6, expected: 1 },
        },
        {
          question: "What is printed?",
          answer: "`31`.",
          check: { kind: "stdout", expected: "31\n" },
        },
        {
          question:
            "A `Student` class that takes 2 off the base is added. What must change in `total`?",
          answer:
            "Nothing. `total` calls `ticket.price()`, and each ticket finds its own `price`, so `Student` only needs to define `price`.",
          check: { kind: "judged" },
        },
        {
          question: "If `Child` had no `price` method, what would `total(group)` give, and why?",
          answer:
            "42: each child would inherit `Entry.price` and pay the full base, so 12 + 12 + 9 + 9.",
          check: { kind: "judged" },
        },
        {
          question:
            "For n tickets of any mix of classes, how many calls of `price` does `total` make?",
          answer:
            "Exactly n, one per ticket. Which class each ticket has changes which method runs, not how many calls are made.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "deck-of-cards",
      type: "predict",
      title: "Two decks of cards",
      subskills: ["is-a-or-has-a"],
      prompt: [
        "Give the output without running the code. If the program stops with an error, give what was printed before it and the error's type.",
        '`d.count("A")` counts the items of `d` equal to `"A"`.',
      ],
      program: py`
        class Deck(list):
            def deal(self):
                return self.pop()


        class Pack:
            def __init__(self, cards):
                self._cards = list(cards)

            def deal(self):
                return self._cards.pop()

            def size(self):
                return len(self._cards)


        d = Deck(["A", "K", "Q"])
        d.append("A")
        print(len(d), d.count("A"))
        print(d.deal())
        p = Pack(["A", "K", "Q"])
        print(p.deal(), p.size())
        p.append("A")
      `,
      expected: { kind: "raises", exception: "AttributeError", stdout: "4 2\nA\nQ 2\n" },
      explanation: [
        "`Deck` is a kind of list, so every list method comes with it, including `append`, which puts a second ace in the deck.",
        "`Pack` has a list. Callers get only `deal` and `size`, so `p.append` does not exist, and no caller can add a card that way.",
      ],
    },
    {
      id: "timed-logger",
      type: "implement",
      title: "TimedLogger(Logger)",
      subskills: ["override-or-extend", "which-init"],
      prompt: [
        "`Logger` is given. `log(text)` stores the line `name: text` in `self.lines` and returns it, and `last()` gives the latest line.",
        "Write `TimedLogger(Logger)`. Its `log(text)` numbers each call it gets, so its first line reads `app: [1] start`, its second `app: [2] ...`, and so on, while the parent still stores and returns the line. Each `TimedLogger` counts its own calls from 1. Use `super()` for the parent's work, and inherit `last` unchanged.",
      ],
      starter: py`
        class Logger:
            def __init__(self, name):
                self.name = name
                self.lines = []

            def log(self, text):
                line = self.name + ": " + text
                self.lines.append(line)
                return line

            def last(self):
                if not self.lines:
                    return None
                return self.lines[-1]


        class TimedLogger(Logger):
            pass
      `,
      tests: [
        { setup: 't = TimedLogger("app")', call: 't.log("start")', expected: "'app: [1] start'" },
        {
          setup: 't = TimedLogger("app")\nt.log("a")\nt.log("b")',
          call: "t.lines",
          expected: "['app: [1] a', 'app: [2] b']",
        },
        {
          setup: 't = TimedLogger("app")\nt.log("a")\nt.log("b")',
          call: "t.last()",
          expected: "'app: [2] b'",
        },
        { call: 'TimedLogger("app").last()', expected: "None" },
        {
          setup: 'a = TimedLogger("a")\nb = TimedLogger("b")\na.log("x")\na.log("y")',
          call: 'b.log("z")',
          expected: "'b: [1] z'",
        },
        { call: 'Logger("db").log("up")', expected: "'db: up'" },
        { call: 'isinstance(TimedLogger("x"), Logger)', expected: "True" },
      ],
      reference: py`
        class Logger:
            def __init__(self, name):
                self.name = name
                self.lines = []

            def log(self, text):
                line = self.name + ": " + text
                self.lines.append(line)
                return line

            def last(self):
                if not self.lines:
                    return None
                return self.lines[-1]


        class TimedLogger(Logger):
            def __init__(self, name):
                super().__init__(name)
                self.calls = 0

            def log(self, text):
                self.calls = self.calls + 1
                return super().log("[" + str(self.calls) + "] " + text)
      `,
      alsoAccepted: [
        py`
          class Logger:
              def __init__(self, name):
                  self.name = name
                  self.lines = []

              def log(self, text):
                  line = self.name + ": " + text
                  self.lines.append(line)
                  return line

              def last(self):
                  if not self.lines:
                      return None
                  return self.lines[-1]


          class TimedLogger(Logger):
              def log(self, text):
                  return super().log("[" + str(len(self.lines) + 1) + "] " + text)
        `,
      ],
      wrong: [
        {
          why: "Defines `__init__` without calling `super().__init__`, so `name` and `lines` are never set.",
          code: py`
            class Logger:
                def __init__(self, name):
                    self.name = name
                    self.lines = []

                def log(self, text):
                    line = self.name + ": " + text
                    self.lines.append(line)
                    return line

                def last(self):
                    if not self.lines:
                        return None
                    return self.lines[-1]


            class TimedLogger(Logger):
                def __init__(self, name):
                    self.calls = 0

                def log(self, text):
                    self.calls = self.calls + 1
                    return super().log("[" + str(self.calls) + "] " + text)
          `,
        },
        {
          why: "Replaces `log` instead of extending it, so it returns the numbered line but never stores anything.",
          code: py`
            class Logger:
                def __init__(self, name):
                    self.name = name
                    self.lines = []

                def log(self, text):
                    line = self.name + ": " + text
                    self.lines.append(line)
                    return line

                def last(self):
                    if not self.lines:
                        return None
                    return self.lines[-1]


            class TimedLogger(Logger):
                def __init__(self, name):
                    super().__init__(name)
                    self.calls = 0

                def log(self, text):
                    self.calls = self.calls + 1
                    return self.name + ": [" + str(self.calls) + "] " + text
          `,
        },
        {
          why: "Keeps the count on the class, so every timed logger shares one count and the second logger starts at 3.",
          code: py`
            class Logger:
                def __init__(self, name):
                    self.name = name
                    self.lines = []

                def log(self, text):
                    line = self.name + ": " + text
                    self.lines.append(line)
                    return line

                def last(self):
                    if not self.lines:
                        return None
                    return self.lines[-1]


            class TimedLogger(Logger):
                calls = 0

                def log(self, text):
                    TimedLogger.calls = TimedLogger.calls + 1
                    return super().log("[" + str(TimedLogger.calls) + "] " + text)
          `,
        },
        {
          why: "Passes the plain text to the parent and numbers only the returned copy, so the stored lines have no numbers.",
          code: py`
            class Logger:
                def __init__(self, name):
                    self.name = name
                    self.lines = []

                def log(self, text):
                    line = self.name + ": " + text
                    self.lines.append(line)
                    return line

                def last(self):
                    if not self.lines:
                        return None
                    return self.lines[-1]


            class TimedLogger(Logger):
                def __init__(self, name):
                    super().__init__(name)
                    self.calls = 0

                def log(self, text):
                    self.calls = self.calls + 1
                    super().log(text)
                    return self.name + ": [" + str(self.calls) + "] " + text
          `,
        },
      ],
    },
    {
      id: "refund-line",
      type: "scenario",
      title: "Refunds on a statement",
      subskills: ["is-a-or-has-a", "override-or-extend"],
      prompt: [
        "A bank statement prints `payment.line()` for each payment. `Payment` is given and works. Finish `Refund`.",
        "`Refund(payer, amount)` takes the same arguments as a payment, and `amount` is a whole number above 0. Its line is the same as a payment's, but the amount has a minus sign in front: `Refund('ana', 5).line()` returns `'ana: -5'`. `refund.amount` is still 5.",
        "The rest of the bank's code must accept a refund anywhere it accepts a payment, and `isinstance(refund, Payment)` must be `True`.",
        "When the bank changes the wording of `line` in `Payment` later, refunds must show the new wording with no change to `Refund`. That new `line` will still call `shown()` for the amount.",
      ],
      starter: py`
        class Payment:
            def __init__(self, payer, amount):
                self.payer = payer
                self.amount = amount

            def shown(self):
                return str(self.amount)

            def line(self):
                return self.payer + ": " + self.shown()


        class Refund:
            pass
      `,
      tests: [
        { call: "Refund('ana', 5).line()", expected: "'ana: -5'" },
        { call: "Payment('ana', 5).line()", expected: "'ana: 5'" },
        {
          setup: "r = Refund('ben', 12)",
          call: "(r.payer, r.amount)",
          expected: "('ben', 12)",
        },
        { call: "isinstance(Refund('ana', 5), Payment)", expected: "True" },
        {
          setup:
            "def new_line(self):\n    return 'Paid by ' + self.payer + ', ' + self.shown()\n\nPayment.line = new_line",
          call: "[p.line() for p in [Payment('flat 3', 8), Refund('flat 3', 3)]]",
          expected: "['Paid by flat 3, 8', 'Paid by flat 3, -3']",
        },
      ],
      reference: py`
        class Payment:
            def __init__(self, payer, amount):
                self.payer = payer
                self.amount = amount

            def shown(self):
                return str(self.amount)

            def line(self):
                return self.payer + ": " + self.shown()


        class Refund(Payment):
            def shown(self):
                return "-" + str(self.amount)
      `,
      alsoAccepted: [
        py`
          class Payment:
              def __init__(self, payer, amount):
                  self.payer = payer
                  self.amount = amount

              def shown(self):
                  return str(self.amount)

              def line(self):
                  return self.payer + ": " + self.shown()


          class Refund(Payment):
              def __init__(self, payer, amount):
                  super().__init__(payer, amount)

              def shown(self):
                  return "-" + super().shown()
        `,
        py`
          class Payment:
              sign = ""

              def __init__(self, payer, amount):
                  self.payer = payer
                  self.amount = amount

              def shown(self):
                  return self.sign + str(self.amount)

              def line(self):
                  return self.payer + ": " + self.shown()


          class Refund(Payment):
              sign = "-"
        `,
      ],
      wrong: [
        {
          why: "Copies the payment's code into a separate class, so a refund is not a payment and never gets the new wording.",
          code: py`
            class Payment:
                def __init__(self, payer, amount):
                    self.payer = payer
                    self.amount = amount

                def shown(self):
                    return str(self.amount)

                def line(self):
                    return self.payer + ": " + self.shown()


            class Refund:
                def __init__(self, payer, amount):
                    self.payer = payer
                    self.amount = amount

                def line(self):
                    return self.payer + ": -" + str(self.amount)
          `,
        },
        {
          why: "Holds a payment instead of being one, so code that checks for a `Payment` turns the refund away.",
          code: py`
            class Payment:
                def __init__(self, payer, amount):
                    self.payer = payer
                    self.amount = amount

                def shown(self):
                    return str(self.amount)

                def line(self):
                    return self.payer + ": " + self.shown()


            class Refund:
                def __init__(self, payer, amount):
                    self.payment = Payment(payer, amount)
                    self.payer = payer
                    self.amount = amount

                def line(self):
                    return self.payment.payer + ": -" + self.payment.shown()
          `,
        },
        {
          why: "Replaces the whole of `line`, so refunds keep the old wording when `Payment` changes.",
          code: py`
            class Payment:
                def __init__(self, payer, amount):
                    self.payer = payer
                    self.amount = amount

                def shown(self):
                    return str(self.amount)

                def line(self):
                    return self.payer + ": " + self.shown()


            class Refund(Payment):
                def line(self):
                    return self.payer + ": -" + str(self.amount)
          `,
        },
        {
          why: "Stores the amount as a negative number, so `refund.amount` is no longer 5.",
          code: py`
            class Payment:
                def __init__(self, payer, amount):
                    self.payer = payer
                    self.amount = amount

                def shown(self):
                    return str(self.amount)

                def line(self):
                    return self.payer + ": " + self.shown()


            class Refund(Payment):
                def __init__(self, payer, amount):
                    super().__init__(payer, -amount)
          `,
        },
      ],
    },
    {
      id: "boat-motor",
      type: "scenario",
      title: "A boat with a new motor",
      subskills: ["is-a-or-has-a", "polymorphism"],
      prompt: [
        "A boatyard builds boats and changes their motors. The two motor classes are given, and every motor has a `run()` method that returns the sound it makes. Write `Boat`.",
        "`Boat(motor)` makes a boat with that motor object in it. `boat.fit(motor)` takes the old motor out and puts the new one in. `boat.go()` runs the motor that is in the boat at that moment, once, and returns what its `run()` returns.",
        "The yard will buy motor classes that are not written yet. They will have a `run()` method and may have nothing else in common with these two. `Boat` must work with them unchanged.",
      ],
      starter: py`
        class PetrolMotor:
            def run(self):
                return "roar"


        class ElectricMotor:
            def run(self):
                return "hum"


        class Boat:
            pass
      `,
      tests: [
        {
          call: "(Boat(PetrolMotor()).go(), Boat(ElectricMotor()).go())",
          expected: "('roar', 'hum')",
        },
        {
          setup: "b = Boat(PetrolMotor())\nb.go()\nb.fit(ElectricMotor())",
          call: "b.go()",
          expected: "'hum'",
        },
        {
          setup: "a = Boat(PetrolMotor())\nb = Boat(PetrolMotor())\na.fit(ElectricMotor())",
          call: "(a.go(), b.go())",
          expected: "('hum', 'roar')",
        },
        {
          setup:
            "class SteamMotor:\n    def __init__(self):\n        self.runs = 0\n\n    def run(self):\n        self.runs = self.runs + 1\n        return 'chuff ' + str(self.runs)\n\nb = Boat(SteamMotor())",
          call: "[b.go(), b.go(), b.go()]",
          expected: "['chuff 1', 'chuff 2', 'chuff 3']",
        },
      ],
      reference: py`
        class PetrolMotor:
            def run(self):
                return "roar"


        class ElectricMotor:
            def run(self):
                return "hum"


        class Boat:
            def __init__(self, motor):
                self.motor = motor

            def fit(self, motor):
                self.motor = motor

            def go(self):
                return self.motor.run()
      `,
      alsoAccepted: [
        py`
          class PetrolMotor:
              def run(self):
                  return "roar"


          class ElectricMotor:
              def run(self):
                  return "hum"


          class Boat:
              def __init__(self, motor):
                  self.fit(motor)

              def fit(self, motor):
                  self._motor = motor

              def go(self):
                  sound = self._motor.run()
                  return sound
        `,
        py`
          class PetrolMotor:
              def run(self):
                  return "roar"


          class ElectricMotor:
              def run(self):
                  return "hum"


          class Boat:
              def __init__(self, motor):
                  self.motors = [motor]

              def fit(self, motor):
                  self.motors.append(motor)

              def go(self):
                  return self.motors[-1].run()
        `,
      ],
      wrong: [
        {
          why: "Makes a boat a kind of petrol motor, so `go` finds the boat's own `run` and roars whatever motor is fitted.",
          code: py`
            class PetrolMotor:
                def run(self):
                    return "roar"


            class ElectricMotor:
                def run(self):
                    return "hum"


            class Boat(PetrolMotor):
                def __init__(self, motor):
                    self.motor = motor

                def fit(self, motor):
                    self.motor = motor

                def go(self):
                    return self.run()
          `,
        },
        {
          why: "Asks which class the motor is, so a motor class written later gives None.",
          code: py`
            class PetrolMotor:
                def run(self):
                    return "roar"


            class ElectricMotor:
                def run(self):
                    return "hum"


            class Boat:
                def __init__(self, motor):
                    self.motor = motor

                def fit(self, motor):
                    self.motor = motor

                def go(self):
                    if isinstance(self.motor, PetrolMotor):
                        return "roar"
                    if isinstance(self.motor, ElectricMotor):
                        return "hum"
          `,
        },
        {
          why: "Runs the motor when it is fitted and keeps the sound, so going again does not run the motor.",
          code: py`
            class PetrolMotor:
                def run(self):
                    return "roar"


            class ElectricMotor:
                def run(self):
                    return "hum"


            class Boat:
                def __init__(self, motor):
                    self.sound = motor.run()

                def fit(self, motor):
                    self.sound = motor.run()

                def go(self):
                    return self.sound
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "objects", type: "frames" }],
    programs: [
      {
        id: "fares",
        code: py`
          class Vehicle:
              wheels = 4

              def __init__(self, plate):
                  self.plate = plate

              def fare(self, km):
                  return km * self.rate()

              def rate(self):
                  return 1


          class Car(Vehicle):
              def rate(self):
                  return 2


          class Taxi(Car):
              def __init__(self, plate, extra):
                  super().__init__(plate)
                  self.extra = extra

              def fare(self, km):
                  return super().fare(km) + self.extra


          def quote(v, km):
              return v.fare(km)
        `,
        bind: [{ type: "frames" }],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'quote(Taxi("T1", 5), 3)',
        program: "fares",
        call: 'quote(Taxi("T1", 5), 3)',
        lines: "all",
        steps: [
          {
            line: 4,
            event: "call",
            stack: [
              { function: "__init__", line: 21 },
              { function: "__init__", line: 4 },
            ],
            caption:
              "`super().__init__(plate)` in `Taxi.__init__` looks past Taxi: Car has no `__init__`, so Vehicle's runs.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "plate", value: "T1" },
                      { name: "extra", value: 5 },
                    ],
                  },
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "plate", value: "T1" },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "instance", class: "Taxi", attrs: [] },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Taxi",
                    bases: ["o3"],
                    methods: ["__init__", "fare"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Car",
                    bases: ["o4"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o4",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o4"],
              },
            ],
          },
          {
            line: 5,
            stack: [
              { function: "__init__", line: 21 },
              { function: "__init__", line: 5 },
            ],
            caption: "Store `plate` on the taxi.",
            returns: null,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "plate", value: "T1" },
                      { name: "extra", value: 5 },
                    ],
                  },
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "plate", value: "T1" },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Taxi",
                    attrs: [{ name: "plate", value: "T1" }],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Taxi",
                    bases: ["o3"],
                    methods: ["__init__", "fare"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Car",
                    bases: ["o4"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o4",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o1"],
              },
            ],
          },
          {
            line: 21,
            caption: "Back in `Taxi.__init__`: the parent has done its part.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "plate", value: "T1" },
                      { name: "extra", value: 5 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Taxi",
                    attrs: [{ name: "plate", value: "T1" }],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Taxi",
                    bases: ["o3"],
                    methods: ["__init__", "fare"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Car",
                    bases: ["o4"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o4",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o2"],
              },
            ],
          },
          {
            line: 22,
            caption: "Store `extra`. The taxi now has `plate` and `extra`.",
            returns: null,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "plate", value: "T1" },
                      { name: "extra", value: 5 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Taxi",
                    attrs: [
                      { name: "plate", value: "T1" },
                      { name: "extra", value: 5 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Taxi",
                    bases: ["o3"],
                    methods: ["__init__", "fare"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Car",
                    bases: ["o4"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o4",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o1"],
              },
            ],
          },
          {
            line: 24,
            event: "call",
            stack: [
              { function: "quote", line: 29 },
              { function: "fare", line: 24 },
            ],
            caption: "`v.fare(km)` searches the taxi, then Taxi, and finds `fare` on Taxi.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "quote",
                    vars: [
                      { name: "v", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Taxi",
                    attrs: [
                      { name: "plate", value: "T1" },
                      { name: "extra", value: 5 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Taxi",
                    bases: ["o3"],
                    methods: ["__init__", "fare"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Car",
                    bases: ["o4"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o4",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o2"],
              },
            ],
            ask: {
              kind: "choice",
              prompt: "In which class is `fare` found?",
              options: ["Taxi", "Car", "Vehicle"],
              answer: "Taxi",
              check: {
                expr: "[c.__name__ for c in type(self).__mro__ if 'fare' in vars(c)][0]",
                expected: "'Taxi'",
              },
            },
          },
          {
            line: 7,
            event: "call",
            stack: [
              { function: "quote", line: 29 },
              { function: "fare", line: 25 },
              { function: "fare", line: 7 },
            ],
            caption: "`super().fare(km)` looks past Taxi: Car has no `fare`, so Vehicle's runs.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "quote",
                    vars: [
                      { name: "v", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Taxi",
                    attrs: [
                      { name: "plate", value: "T1" },
                      { name: "extra", value: 5 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Taxi",
                    bases: ["o3"],
                    methods: ["__init__", "fare"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Car",
                    bases: ["o4"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o4",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o4"],
              },
            ],
          },
          {
            line: 15,
            event: "call",
            stack: [
              { function: "quote", line: 29 },
              { function: "fare", line: 25 },
              { function: "fare", line: 8 },
              { function: "rate", line: 15 },
            ],
            caption:
              "`self.rate()` starts again from the taxi's own class: Taxi has no `rate`, Car has one.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "quote",
                    vars: [
                      { name: "v", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                  { name: "rate", vars: [{ name: "self", value: { ref: "o1" } }] },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Taxi",
                    attrs: [
                      { name: "plate", value: "T1" },
                      { name: "extra", value: 5 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Taxi",
                    bases: ["o3"],
                    methods: ["__init__", "fare"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Car",
                    bases: ["o4"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o4",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o3"],
              },
            ],
            ask: {
              kind: "choice",
              prompt: "The code running is Vehicle's. Whose `rate` does `self.rate()` find?",
              options: ["Vehicle", "Car", "Taxi"],
              answer: "Car",
              check: {
                expr: "[c.__name__ for c in type(self).__mro__ if 'rate' in vars(c)][0]",
                expected: "'Car'",
              },
            },
          },
          {
            line: 16,
            stack: [
              { function: "quote", line: 29 },
              { function: "fare", line: 25 },
              { function: "fare", line: 8 },
              { function: "rate", line: 16 },
            ],
            caption: "Car's `rate` returns 2.",
            returns: 2,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "quote",
                    vars: [
                      { name: "v", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                  { name: "rate", vars: [{ name: "self", value: { ref: "o1" } }] },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Taxi",
                    attrs: [
                      { name: "plate", value: "T1" },
                      { name: "extra", value: 5 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Taxi",
                    bases: ["o3"],
                    methods: ["__init__", "fare"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Car",
                    bases: ["o4"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o4",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o3"],
              },
            ],
          },
          {
            line: 8,
            stack: [
              { function: "quote", line: 29 },
              { function: "fare", line: 25 },
              { function: "fare", line: 8 },
            ],
            caption: "Vehicle's `fare` returns 3 times 2, which is 6.",
            returns: 6,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "quote",
                    vars: [
                      { name: "v", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Taxi",
                    attrs: [
                      { name: "plate", value: "T1" },
                      { name: "extra", value: 5 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Taxi",
                    bases: ["o3"],
                    methods: ["__init__", "fare"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Car",
                    bases: ["o4"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o4",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o4"],
              },
            ],
          },
          {
            line: 25,
            stack: [
              { function: "quote", line: 29 },
              { function: "fare", line: 25 },
            ],
            caption: "Taxi's `fare` adds the extra 5 and returns 11.",
            returns: 11,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "quote",
                    vars: [
                      { name: "v", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Taxi",
                    attrs: [
                      { name: "plate", value: "T1" },
                      { name: "extra", value: 5 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Taxi",
                    bases: ["o3"],
                    methods: ["__init__", "fare"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Car",
                    bases: ["o4"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o4",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o2"],
              },
            ],
            ask: {
              kind: "value",
              prompt: "What does Taxi's `fare` return?",
              answer: "11",
              check: { expr: "returning", expected: "11" },
            },
          },
          {
            line: 29,
            caption: "`quote` returns 11.",
            returns: 11,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "quote",
                    vars: [
                      { name: "v", value: { ref: "o1" } },
                      { name: "km", value: 3 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Taxi",
                    attrs: [
                      { name: "plate", value: "T1" },
                      { name: "extra", value: 5 },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Taxi",
                    bases: ["o3"],
                    methods: ["__init__", "fare"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Car",
                    bases: ["o4"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o4",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: 'quote(Car("C9"), 4)',
        program: "fares",
        call: 'quote(Car("C9"), 4)',
        lines: "all",
        steps: [
          {
            line: 5,
            caption:
              '`Car("C9")` found no `__init__` on Car, so Vehicle\'s ran and stored `plate`.',
            returns: null,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "__init__",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "plate", value: "C9" },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Car",
                    attrs: [{ name: "plate", value: "C9" }],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Car",
                    bases: ["o3"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o3"],
              },
            ],
          },
          {
            line: 7,
            event: "call",
            stack: [
              { function: "quote", line: 29 },
              { function: "fare", line: 7 },
            ],
            caption: "`v.fare(km)` searches the car, then Car, and finds `fare` on Vehicle.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "quote",
                    vars: [
                      { name: "v", value: { ref: "o1" } },
                      { name: "km", value: 4 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 4 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Car",
                    attrs: [{ name: "plate", value: "C9" }],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Car",
                    bases: ["o3"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o3"],
              },
            ],
            ask: {
              kind: "choice",
              prompt: "In which class is `fare` found?",
              options: ["Car", "Vehicle"],
              answer: "Vehicle",
              check: {
                expr: "[c.__name__ for c in type(self).__mro__ if 'fare' in vars(c)][0]",
                expected: "'Vehicle'",
              },
            },
          },
          {
            line: 15,
            event: "call",
            stack: [
              { function: "quote", line: 29 },
              { function: "fare", line: 8 },
              { function: "rate", line: 15 },
            ],
            caption:
              "`self.rate()` starts from Car again and finds `rate` there, although the code running is Vehicle's.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "quote",
                    vars: [
                      { name: "v", value: { ref: "o1" } },
                      { name: "km", value: 4 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 4 },
                    ],
                  },
                  { name: "rate", vars: [{ name: "self", value: { ref: "o1" } }] },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Car",
                    attrs: [{ name: "plate", value: "C9" }],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Car",
                    bases: ["o3"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o2"],
              },
            ],
            ask: {
              kind: "choice",
              prompt: "Whose `rate` runs?",
              options: ["Car", "Vehicle"],
              answer: "Car",
              check: {
                expr: "[c.__name__ for c in type(self).__mro__ if 'rate' in vars(c)][0]",
                expected: "'Car'",
              },
            },
          },
          {
            line: 16,
            stack: [
              { function: "quote", line: 29 },
              { function: "fare", line: 8 },
              { function: "rate", line: 16 },
            ],
            caption: "Car's `rate` returns 2.",
            returns: 2,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "quote",
                    vars: [
                      { name: "v", value: { ref: "o1" } },
                      { name: "km", value: 4 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 4 },
                    ],
                  },
                  { name: "rate", vars: [{ name: "self", value: { ref: "o1" } }] },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Car",
                    attrs: [{ name: "plate", value: "C9" }],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Car",
                    bases: ["o3"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o2"],
              },
            ],
          },
          {
            line: 8,
            stack: [
              { function: "quote", line: 29 },
              { function: "fare", line: 8 },
            ],
            caption: "4 km times 2 is 8.",
            returns: 8,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "quote",
                    vars: [
                      { name: "v", value: { ref: "o1" } },
                      { name: "km", value: 4 },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      { name: "self", value: { ref: "o1" } },
                      { name: "km", value: 4 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Car",
                    attrs: [{ name: "plate", value: "C9" }],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Car",
                    bases: ["o3"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
                  },
                ],
                highlight: ["o3"],
              },
            ],
          },
          {
            line: 29,
            caption: "`quote` returns 8. Vehicle's own `rate` never ran.",
            returns: 8,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "quote",
                    vars: [
                      { name: "v", value: { ref: "o1" } },
                      { name: "km", value: 4 },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "instance",
                    class: "Car",
                    attrs: [{ name: "plate", value: "C9" }],
                  },
                  {
                    id: "o2",
                    kind: "class",
                    name: "Car",
                    bases: ["o3"],
                    methods: ["rate"],
                    attrs: [],
                  },
                  {
                    id: "o3",
                    kind: "class",
                    name: "Vehicle",
                    bases: [],
                    methods: ["__init__", "fare", "rate"],
                    attrs: [{ name: "wheels", value: 4 }],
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
      id: "savings-account",
      kind: "code",
      title: "SavingsAccount(BankAccount)",
      subskills: ["which-init", "override-or-extend"],
      statement: [
        "`BankAccount` is given. Write `SavingsAccount(BankAccount)`.",
        "`SavingsAccount(owner, balance, rate)` takes an interest rate in whole per cent, 2 when it is left out, and the balance defaults to 0 as before. `add_interest()` adds `rate` per cent of the balance, rounded down to a whole number, and returns the amount it added. Deposits and withdrawals work exactly as for any account.",
      ],
      starter: py`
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


        class SavingsAccount(BankAccount):
            pass
      `,
      tests: [
        {
          setup: 's = SavingsAccount("li", 1000, 3)',
          call: "(s.add_interest(), s.balance)",
          expected: "(30, 1030)",
        },
        { call: 'SavingsAccount("li", 1001, 3).add_interest()', expected: "30" },
        { call: 'SavingsAccount("li", 500).add_interest()', expected: "10" },
        { call: 'SavingsAccount("li").balance', expected: "0" },
        {
          setup: 's = SavingsAccount("li", 1000, 10)\ns.add_interest()',
          call: "s.add_interest()",
          expected: "110",
        },
        {
          setup: 's = SavingsAccount("li", 100)',
          call: "(s.withdraw(150), s.withdraw(40), s.balance)",
          expected: "(False, True, 60)",
        },
        { call: 'isinstance(SavingsAccount("li"), BankAccount)', expected: "True" },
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


        class SavingsAccount(BankAccount):
            def __init__(self, owner, balance=0, rate=2):
                super().__init__(owner, balance)
                self.rate = rate

            def add_interest(self):
                interest = self.balance * self.rate // 100
                self.deposit(interest)
                return interest
      `,
      wrong: [
        {
          why: "Never calls `super().__init__`, so the account has a rate but no owner and no balance.",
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
                    return True


            class SavingsAccount(BankAccount):
                def __init__(self, owner, balance=0, rate=2):
                    self.rate = rate

                def add_interest(self):
                    interest = self.balance * self.rate // 100
                    self.deposit(interest)
                    return interest
          `,
        },
        {
          why: "Divides with `/`, so the interest on 1001 at 3 per cent is 30.03 instead of 30.",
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
                    return True


            class SavingsAccount(BankAccount):
                def __init__(self, owner, balance=0, rate=2):
                    super().__init__(owner, balance)
                    self.rate = rate

                def add_interest(self):
                    interest = self.balance * self.rate / 100
                    self.deposit(interest)
                    return interest
          `,
        },
        {
          why: "Returns the new balance instead of the interest added.",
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
                    return True


            class SavingsAccount(BankAccount):
                def __init__(self, owner, balance=0, rate=2):
                    super().__init__(owner, balance)
                    self.rate = rate

                def add_interest(self):
                    self.deposit(self.balance * self.rate // 100)
                    return self.balance
          `,
        },
      ],
    },
    {
      id: "abstract-shape",
      kind: "code",
      title: "Shape, Circle and Rectangle",
      subskills: ["abstract-base", "lookup-chain"],
      statement: [
        "Make `Shape` an abstract base class with an abstract method `area()`, and keep its `describe()`, which every shape inherits. `type(self).__name__` gives the name of the object's class, and the first line of the starter brings in `ABC` and `abstractmethod` from the `abc` module.",
        "Write `Circle(radius)` and `Rectangle(width, height)`, each with its own `area()`. Use 3.14 for pi.",
      ],
      starter: py`
        from abc import ABC, abstractmethod


        class Shape(ABC):
            def describe(self):
                return type(self).__name__ + " of area " + str(self.area())


        class Circle(Shape):
            pass


        class Rectangle(Shape):
            pass
      `,
      tests: [
        { call: "Circle(10).area()", expected: "314.0" },
        { call: "Circle(1).area()", expected: "3.14" },
        { call: "Rectangle(3, 4).area()", expected: "12" },
        { call: "Rectangle(3, 4).describe()", expected: "'Rectangle of area 12'" },
        { call: "Shape()", raises: "TypeError" },
        { setup: "class Blob(Shape):\n    pass", call: "Blob()", raises: "TypeError" },
        { call: "isinstance(Circle(1), Shape)", expected: "True" },
      ],
      reference: py`
        from abc import ABC, abstractmethod


        class Shape(ABC):
            @abstractmethod
            def area(self):
                pass

            def describe(self):
                return type(self).__name__ + " of area " + str(self.area())


        class Circle(Shape):
            def __init__(self, radius):
                self.radius = radius

            def area(self):
                return 3.14 * self.radius * self.radius


        class Rectangle(Shape):
            def __init__(self, width, height):
                self.width = width
                self.height = height

            def area(self):
                return self.width * self.height
      `,
      wrong: [
        {
          why: "Gives `Shape` an ordinary `area` that returns 0, so `Shape()` and a subclass with no `area` can still be made.",
          code: py`
            from abc import ABC, abstractmethod


            class Shape(ABC):
                def area(self):
                    return 0

                def describe(self):
                    return type(self).__name__ + " of area " + str(self.area())


            class Circle(Shape):
                def __init__(self, radius):
                    self.radius = radius

                def area(self):
                    return 3.14 * self.radius * self.radius


            class Rectangle(Shape):
                def __init__(self, width, height):
                    self.width = width
                    self.height = height

                def area(self):
                    return self.width * self.height
          `,
        },
        {
          why: "Works out the circumference for a circle instead of its area.",
          code: py`
            from abc import ABC, abstractmethod


            class Shape(ABC):
                @abstractmethod
                def area(self):
                    pass

                def describe(self):
                    return type(self).__name__ + " of area " + str(self.area())


            class Circle(Shape):
                def __init__(self, radius):
                    self.radius = radius

                def area(self):
                    return 2 * 3.14 * self.radius


            class Rectangle(Shape):
                def __init__(self, width, height):
                    self.width = width
                    self.height = height

                def area(self):
                    return self.width * self.height
          `,
        },
        {
          why: "Names the rectangle's method `size` instead of `area`, so `Rectangle` is still abstract and cannot be made.",
          code: py`
            from abc import ABC, abstractmethod


            class Shape(ABC):
                @abstractmethod
                def area(self):
                    pass

                def describe(self):
                    return type(self).__name__ + " of area " + str(self.area())


            class Circle(Shape):
                def __init__(self, radius):
                    self.radius = radius

                def area(self):
                    return 3.14 * self.radius * self.radius


            class Rectangle(Shape):
                def __init__(self, width, height):
                    self.width = width
                    self.height = height

                def size(self):
                    return self.width * self.height
          `,
        },
      ],
    },
    {
      id: "total-area",
      kind: "code",
      title: "total_area(shapes), then a triangle",
      subskills: ["polymorphism", "abstract-base"],
      statement: [
        "`Shape(width, height)` is a shape that just fits in a box of that size. Each subclass provides `share()`, the part of its box that the shape fills, from 0 to 1, and `area()` uses it. `Tile` fills its whole box. `Corner` is an L shape that fills three quarters of its box.",
        "Write `total_area(shapes)`, which returns the sum of the areas of the shapes in the list, 0 for an empty list. It must work for any subclass of `Shape`, including ones written later, so it may not use `isinstance` or `type`.",
        "Then write `Triangle(base, height)`, whose area is half of base times height, without changing `total_area` or `Shape`.",
      ],
      starter: py`
        from abc import ABC, abstractmethod


        class Shape(ABC):
            def __init__(self, width, height):
                self.width = width
                self.height = height

            @abstractmethod
            def share(self):
                pass

            def area(self):
                return self.width * self.height * self.share()


        class Tile(Shape):
            def share(self):
                return 1


        class Corner(Shape):
            def share(self):
                return 0.75


        def total_area(shapes):
            pass


        class Triangle(Shape):
            pass
      `,
      forbidden: ["isinstance", "type"],
      tests: [
        { call: "total_area([])", expected: "0" },
        { call: "total_area([Tile(2, 3), Tile(1, 1)])", expected: "7" },
        { call: "total_area([Tile(2, 3), Corner(6, 4)])", expected: "24.0" },
        { call: "Triangle(4, 5).area()", expected: "10.0" },
        { call: "total_area([Tile(2, 3), Triangle(4, 5)])", expected: "16.0" },
        {
          setup: "class Stripe(Shape):\n    def share(self):\n        return 0.25",
          call: "total_area([Stripe(8, 3), Stripe(4, 2)])",
          expected: "8.0",
        },
      ],
      reference: py`
        from abc import ABC, abstractmethod


        class Shape(ABC):
            def __init__(self, width, height):
                self.width = width
                self.height = height

            @abstractmethod
            def share(self):
                pass

            def area(self):
                return self.width * self.height * self.share()


        class Tile(Shape):
            def share(self):
                return 1


        class Corner(Shape):
            def share(self):
                return 0.75


        def total_area(shapes):
            total = 0
            for shape in shapes:
                total = total + shape.area()
            return total


        class Triangle(Shape):
            def share(self):
                return 0.5
      `,
      alsoAccepted: [
        py`
          from abc import ABC, abstractmethod


          class Shape(ABC):
              def __init__(self, width, height):
                  self.width = width
                  self.height = height

              @abstractmethod
              def share(self):
                  pass

              def area(self):
                  return self.width * self.height * self.share()


          class Tile(Shape):
              def share(self):
                  return 1


          class Corner(Shape):
              def share(self):
                  return 0.75


          def total_area(shapes):
              return sum(s.area() for s in shapes)


          class Triangle(Shape):
              def __init__(self, base, height):
                  super().__init__(base, height)

              def share(self):
                  return 1 / 2
        `,
        py`
          from abc import ABC, abstractmethod


          class Shape(ABC):
              def __init__(self, width, height):
                  self.width = width
                  self.height = height

              @abstractmethod
              def share(self):
                  pass

              def area(self):
                  return self.width * self.height * self.share()


          class Tile(Shape):
              def share(self):
                  return 1


          class Corner(Shape):
              def share(self):
                  return 0.75


          def total_area(shapes):
              total = 0
              for shape in shapes:
                  total = total + shape.area()
              return total


          class Triangle(Shape):
              def __init__(self, base, height):
                  self.base = base
                  self.height = height

              def share(self):
                  return 0.5

              def area(self):
                  return self.base * self.height / 2
        `,
      ],
      wrong: [
        {
          why: "Checks each shape's class in a chain of `isinstance` tests, which is forbidden and misses any class written later.",
          code: py`
            from abc import ABC, abstractmethod


            class Shape(ABC):
                def __init__(self, width, height):
                    self.width = width
                    self.height = height

                @abstractmethod
                def share(self):
                    pass

                def area(self):
                    return self.width * self.height * self.share()


            class Tile(Shape):
                def share(self):
                    return 1


            class Corner(Shape):
                def share(self):
                    return 0.75


            def total_area(shapes):
                total = 0
                for shape in shapes:
                    box = shape.width * shape.height
                    if isinstance(shape, Tile):
                        total = total + box
                    elif isinstance(shape, Corner):
                        total = total + box * 0.75
                    elif isinstance(shape, Triangle):
                        total = total + box / 2
                return total


            class Triangle(Shape):
                def share(self):
                    return 0.5
          `,
        },
        {
          why: "Writes `area` but not `share`, so `Triangle` is still abstract and cannot be made.",
          code: py`
            from abc import ABC, abstractmethod


            class Shape(ABC):
                def __init__(self, width, height):
                    self.width = width
                    self.height = height

                @abstractmethod
                def share(self):
                    pass

                def area(self):
                    return self.width * self.height * self.share()


            class Tile(Shape):
                def share(self):
                    return 1


            class Corner(Shape):
                def share(self):
                    return 0.75


            def total_area(shapes):
                total = 0
                for shape in shapes:
                    total = total + shape.area()
                return total


            class Triangle(Shape):
                def area(self):
                    return self.width * self.height / 2
          `,
        },
        {
          why: "Says that a triangle fills its whole box, so its area is twice what it should be.",
          code: py`
            from abc import ABC, abstractmethod


            class Shape(ABC):
                def __init__(self, width, height):
                    self.width = width
                    self.height = height

                @abstractmethod
                def share(self):
                    pass

                def area(self):
                    return self.width * self.height * self.share()


            class Tile(Shape):
                def share(self):
                    return 1


            class Corner(Shape):
                def share(self):
                    return 0.75


            def total_area(shapes):
                total = 0
                for shape in shapes:
                    total = total + shape.area()
                return total


            class Triangle(Shape):
                def share(self):
                    return 1
          `,
        },
        {
          why: "Starts the total from the first shape's area, so an empty list raises `IndexError`.",
          code: py`
            from abc import ABC, abstractmethod


            class Shape(ABC):
                def __init__(self, width, height):
                    self.width = width
                    self.height = height

                @abstractmethod
                def share(self):
                    pass

                def area(self):
                    return self.width * self.height * self.share()


            class Tile(Shape):
                def share(self):
                    return 1


            class Corner(Shape):
                def share(self):
                    return 0.75


            def total_area(shapes):
                total = shapes[0].area()
                for shape in shapes[1:]:
                    total = total + shape.area()
                return total


            class Triangle(Shape):
                def share(self):
                    return 0.5
          `,
        },
      ],
    },
    {
      id: "inbox-composition",
      kind: "code",
      title: "Inbox from inheritance to composition",
      subskills: ["is-a-or-has-a"],
      statement: [
        "`Inbox` inherits from `list`, so callers can also sort it, clear it or insert into it, which an inbox should never allow.",
        "Rewrite it with composition: `Inbox` holds a list of its own and offers only `receive`, `read_next` and `count`, which behave exactly as they do now. Messages are read oldest first, and `read_next` gives None when there are none left.",
      ],
      starter: py`
        class Inbox(list):
            def receive(self, message):
                self.append(message)

            def read_next(self):
                if not self:
                    return None
                return self.pop(0)

            def count(self):
                return len(self)
      `,
      tests: [
        { call: "isinstance(Inbox(), list)", expected: "False" },
        {
          call: '(hasattr(Inbox(), "append"), hasattr(Inbox(), "sort"))',
          expected: "(False, False)",
        },
        {
          setup: 'i = Inbox()\ni.receive("hi")\ni.receive("yo")',
          call: "(i.count(), i.read_next(), i.read_next(), i.read_next())",
          expected: "(2, 'hi', 'yo', None)",
        },
        { setup: 'a = Inbox()\nb = Inbox()\na.receive("x")', call: "b.count()", expected: "0" },
        { call: "Inbox().read_next()", expected: "None" },
      ],
      reference: py`
        class Inbox:
            def __init__(self):
                self._messages = []

            def receive(self, message):
                self._messages.append(message)

            def read_next(self):
                if not self._messages:
                    return None
                return self._messages.pop(0)

            def count(self):
                return len(self._messages)
      `,
      wrong: [
        {
          why: "Puts the list in the class body, so every inbox shares one list of messages.",
          code: py`
            class Inbox:
                _messages = []

                def receive(self, message):
                    self._messages.append(message)

                def read_next(self):
                    if not self._messages:
                        return None
                    return self._messages.pop(0)

                def count(self):
                    return len(self._messages)
          `,
        },
        {
          why: "Pops from the end, so the newest message is read first.",
          code: py`
            class Inbox:
                def __init__(self):
                    self._messages = []

                def receive(self, message):
                    self._messages.append(message)

                def read_next(self):
                    if not self._messages:
                        return None
                    return self._messages.pop()

                def count(self):
                    return len(self._messages)
          `,
        },
        {
          why: "Keeps inheriting from `list` and adds a second list, so every list method is still on offer.",
          code: py`
            class Inbox(list):
                def __init__(self):
                    self._messages = []

                def receive(self, message):
                    self._messages.append(message)

                def read_next(self):
                    if not self._messages:
                        return None
                    return self._messages.pop(0)

                def count(self):
                    return len(self._messages)
          `,
        },
      ],
    },
  ],

  defence: [
    '"Walk me up the chain: for this call, which class does Python look in first, and where does it stop?"',
    '"Which of your methods are inherited, which replace the parent\'s, and which extend it with `super()`?"',
    '"Add a new subclass tomorrow. Which lines of your loop change?"',
    '"Why did you inherit here rather than hold an attribute? Could your class stand in for its parent everywhere?"',
  ],
} satisfies SubconceptInput;
