// DSA-S2.3 Encapsulation and Invariants: properties, the underscore convention and representation invariants.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.object-oriented-programming.encapsulation-and-invariants",
  code: "DSA-S2.3",
  track: "dsa",
  tier: "silver",
  subtier: 2,
  pattern: "Object-Oriented Programming",
  name: "Encapsulation and Invariants",
  summary:
    "Say what must always be true of an object's attributes, keep it true in every method, guard assignments with properties, and hide the storage behind a public interface that can outlive it.",
  buildsOn: [
    "dsa.object-oriented-programming.classes-and-instances",
    "dsa.sequences.mutability-and-aliasing",
  ],
  followedBy: [
    "dsa.object-oriented-programming.inheritance-and-overriding",
    "dsa.abstract-data-types.stack-and-queue-adts",
    "dsa.design.composite-data-structure-design",
  ],

  triggers: [
    "must always be true",
    "should not be set directly",
    "read-only",
    "validate before storing",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A representation invariant is a fact about an object's attributes that holds whenever none of its methods is running. For a hotel `Booking` it might be `nights >= 1`. `__init__` must make it true, every method that changes the attributes must leave it true, and every method may assume it on entry.",
      },
      {
        kind: "text",
        text: "A leading underscore, as in `self._nights`, tells other programmers that a name is internal and should not be used from outside the class. Python does not stop them: `b._nights = 0` runs without complaint.",
      },
      {
        kind: "text",
        text: "A property makes methods look like an attribute. Reading `b.nights` runs the method marked `@property`, and `b.nights = 3` runs the one marked `@nights.setter`, which can check the value before storing it. A property with no setter is read-only. `raise ValueError(...)` stops a method at once with an error, and nothing after it runs; the Exceptions topic covers errors in full.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          class Booking:
              def __init__(self, nights):
                  self.nights = nights

              @property
              def nights(self):
                  return self._nights

              @nights.setter
              def nights(self, value):
                  if value < 1:
                      raise ValueError("at least one night")
                  self._nights = value
        `,
      },
      {
        kind: "text",
        text: "The public interface is what callers may use: the methods and properties without an underscore, and what each one promises. The rest is implementation. Code that keeps to the interface keeps working when the implementation changes, for example from a list to a dictionary.",
      },
    ],
    links: [],
    references: [
      {
        title: "Python tutorial: Classes",
        url: "https://docs.python.org/3/tutorial/classes.html",
        note: "the section on private variables",
      },
    ],
  },

  rubric: {
    subskills: [
      {
        id: "state-invariant",
        title: "State the invariant",
        statement:
          "State a representation invariant for a class and name the methods that must preserve it.",
        opening:
          '"A car park object keeps the number of `spaces`, a count `parked`, and a list `plates` of the cars inside. Its methods are `__init__`, `arrive(plate)`, `leave(plate)` and `is_full()`. State its invariant, and say what each method has to do with it."',
        level4:
          '"The invariant is `0 <= parked <= spaces`, `parked == len(plates)`, and no plate appears twice. `__init__` must make it true, and every method that changes `parked` or `plates`, here `arrive` and `leave`, must leave it true when it returns. `is_full` only reads, so it cannot break it, and its answer is right only while the invariant holds. A method may assume it on entry, so `leave` need not check that `parked` is non-negative before it starts. The edge cases are a full car park, where `arrive` must refuse and change nothing, and a plate that is not inside, where `leave` must not touch the count. Each check is a few steps, apart from the duplicate test, which scans up to `spaces` plates; a set of plates makes that one step. Better still, I would drop `parked` and compute it as `len(plates)`, which removes one clause of the invariant altogether."',
        belowLevel4:
          'The player states the invariant as a type ("`parked` is an int") with no relation between attributes, or names only `__init__` as the place to keep it.',
        followUps: [
          {
            when: "The player names only `__init__`.",
            ask: '"`__init__` made it true. Which call could make it false a minute later?"',
          },
        ],
      },
      {
        id: "underscore",
        title: "The underscore",
        statement:
          "Use the leading-underscore convention and explain that it signals intent and enforces nothing.",
        opening:
          '"A teammate writes `meter._reading = -40` in a test, and it works. Does the underscore protect anything? What is it for?"',
        level4:
          '"Nothing stops the assignment. A single underscore is a convention that says the name is internal, so code outside the class should not read or set it. Python enforces nothing, not even with two underscores, which only rename the attribute inside the class. The promise runs to callers: if they stay off `_reading`, I can change how readings are stored without breaking them. This test has gone round the setter, so it can put the meter in a state the invariant forbids, and the next method that assumes the invariant may give a wrong answer. If tests need a particular state, I would build it through `__init__` and the public methods instead."',
        belowLevel4:
          "The player says the underscore makes the attribute private in the way Java's `private` does, or cannot say what a caller gains by respecting it.",
      },
      {
        id: "validating-setter",
        title: "Validating setter",
        statement: "Write a property with a validating setter.",
        opening:
          '"A `Speaker` has a `volume` that must stay a whole number from 0 to 11. Write the property, and say what `sp.volume = 16` and `Speaker(-1)` should do."',
        level4:
          '"The getter returns `self._volume`. The setter checks `0 <= value <= 11` and raises ValueError otherwise, before it stores anything, so a refused value leaves the old one in place. `__init__` assigns `self.volume = volume`, not `self._volume`, so the constructor goes through the same check and `Speaker(-1)` raises too. The cost is one comparison per assignment. Ignoring a bad value would keep the invariant but hide the caller\'s mistake, and clamping 16 down to 11 would surprise them; raising tells them at once. Code inside the class that writes `_volume` directly skips the check, so only the setter writes it."',
        belowLevel4:
          "The player stores the value before checking it, or assigns the underscore attribute in `__init__` so that the constructor skips the check.",
        followUps: [
          {
            when: "The player's `__init__` assigns `self._volume` directly.",
            ask: '"What does `Speaker(-1).volume` give with your code?"',
          },
        ],
      },
      {
        id: "interface",
        title: "Interface and implementation",
        statement:
          "Separate the public interface from the implementation, and change the second without changing the first.",
        opening:
          '"A `Gradebook` keeps marks as a list of (student, mark) pairs, with `record(student, mark)` and `mark_of(student)`. You switch the storage to a dictionary. What changes for callers, and what must stay the same?"',
        level4:
          '"Callers see only `record` and `mark_of`: their arguments, what they return, and what happens for a student with no mark. All of that must behave exactly as before. The list of pairs was `_marks`, an implementation detail, so I can replace it with a dictionary from student to mark, and `mark_of` goes from scanning up to n pairs to one lookup. The edge case is a student recorded twice: if the old list returned the first mark and the dictionary keeps the last, callers see a change, so I decide which one the interface promised and keep it. Any caller that read `_marks` breaks, which is the point of the underscore. Tests written against the public methods pass unchanged before and after, and that is how I check the switch."',
        belowLevel4:
          "The player renames methods or changes what they return while changing the storage, or cannot say how to show that callers are unaffected.",
      },
    ],
  },

  drills: [
    {
      id: "first-broken-call",
      type: "trace",
      title: "A shelf with a count",
      subskills: ["state-invariant"],
      prompt: [
        "The invariant of `Shelf` is the condition that `ok` tests: `count` is never negative, equals the number of items, and never exceeds `capacity`.",
        "Trace the program by hand and answer each question. `self.items.pop()` removes and returns the last item.",
      ],
      tag: "trace:multi-class",
      program: py`
        class Shelf:
            def __init__(self, capacity):
                self.capacity = capacity
                self.items = []
                self.count = 0

            def put(self, item):
                if self.count < self.capacity:
                    self.items.append(item)
                self.count = self.count + 1

            def take(self):
                if self.items:
                    self.count = self.count - 1
                    return self.items.pop()
                return None

            def shrink(self, capacity):
                self.capacity = capacity


        def ok(shelf):
            return 0 <= shelf.count == len(shelf.items) <= shelf.capacity


        s = Shelf(3)
        s.put("jam")
        s.put("tea")
        s.take()
        s.put("oil")
        print(ok(s), s.count, s.items)
        s.shrink(1)
        print(ok(s), s.count, s.items)
        s.put("salt")
        print(ok(s), s.count, s.items)
      `,
      checkpoints: [
        {
          question: "What is `s.count` after line 29?",
          answer: "1: two items were put and one was taken.",
          check: { kind: "value", expr: "s.count", expected: "1", at: { line: 30 } },
        },
        {
          question: "What is `s.items` after line 29?",
          answer: "`['jam']`: `take` removed the last item, tea.",
          check: { kind: "value", expr: "s.items", expected: "['jam']", at: { line: 30 } },
        },
        {
          question: "Is the invariant true after line 30?",
          answer: "Yes: 2 items, a count of 2 and a capacity of 3.",
          check: { kind: "value", expr: "ok(s)", expected: "True", at: { line: 31 } },
        },
        {
          question: "Which line makes the first call that breaks the invariant? Give its number.",
          answer:
            "Line 32, `s.shrink(1)`. It sets the capacity to 1 while the shelf holds 2 items.",
          check: {
            kind: "value",
            expr: "None if ok(s) else 32",
            expected: "32",
            accept: ["'s.shrink(1)'", "'shrink(1)'", "'shrink'"],
            at: { line: 32, moment: "after" },
          },
        },
        {
          question: "What is `s.count` after line 34?",
          answer:
            "3. The shelf has no room for the salt, but `put` still adds one to `count`, while the shelf holds 2 items.",
          check: { kind: "value", expr: "s.count", expected: "3" },
        },
        {
          question: "How many times does line 9 run?",
          answer: "3: jam, tea and oil are stored; salt is not.",
          check: { kind: "runs", line: 9, expected: 3 },
        },
        {
          question: "What is printed?",
          answer:
            "`True 2 ['jam', 'oil']`, then `False 2 ['jam', 'oil']`, then `False 3 ['jam', 'oil']`.",
          check: {
            kind: "stdout",
            expected: "True 2 ['jam', 'oil']\nFalse 2 ['jam', 'oil']\nFalse 3 ['jam', 'oil']\n",
          },
        },
        {
          question:
            "Assume no shelf is created with a negative capacity. Which methods must change so that no call can break the invariant, and how?",
          answer:
            "`put` must add to `count` only when it stores the item. `shrink` must refuse a capacity below the number of items, or take items off until they fit.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "silent-dimmer",
      type: "predict",
      title: "A Dimmer and its level",
      subskills: ["validating-setter", "underscore"],
      prompt: [
        "Give the output without running the code. If the program stops with an error, give what was printed before it and the error's type.",
      ],
      program: py`
        class Dimmer:
            def __init__(self, level):
                self._level = 0
                self.level = level

            @property
            def level(self):
                return self._level

            @level.setter
            def level(self, value):
                if 0 <= value <= 100:
                    self._level = value


        d = Dimmer(40)
        d.level = 120
        print(d.level)
        d.level = d.level - 50
        print(d.level)
        d.level = 0
        d._level = -5
        print(d.level)
        e = Dimmer(150)
        print(e.level)
      `,
      expected: { kind: "prints", stdout: "40\n40\n-5\n0\n" },
      explanation: [
        "The setter ignores 120 and then -10, so the level stays 40.",
        "`d._level = -5` goes round the setter. The underscore asks callers not to, but nothing stops them.",
        "`Dimmer(150)` sets `_level` to 0, then line 4 sends 150 through the setter, which ignores it.",
      ],
      followUps: [
        {
          question: "Line 4 becomes `self._level = level`. What is printed now?",
          line: 4,
          replacement: "self._level = level",
          expected: { kind: "prints", stdout: "40\n40\n-5\n150\n" },
        },
      ],
    },
    {
      id: "raising-price",
      type: "predict",
      title: "A Ticket and its price",
      subskills: ["validating-setter"],
      prompt: [
        "Give the output without running the code. If the program stops with an error, give what was printed before it and the error's type.",
      ],
      program: py`
        class Ticket:
            def __init__(self, price):
                self.price = price

            @property
            def price(self):
                return self._price

            @price.setter
            def price(self, value):
                if value < 0:
                    raise ValueError("price below 0")
                self._price = value


        t = Ticket(12)
        t.price = t.price * 2
        print(t.price)
        t.price = t.price - 30
        print(t.price)
      `,
      expected: { kind: "raises", exception: "ValueError", stdout: "24\n" },
      explanation: [
        "Doubling 12 gives 24, which the setter stores.",
        "24 - 30 is -6, so the setter raises `ValueError` before it stores anything, and the last line never runs.",
      ],
      followUps: [
        {
          question: "Line 19 becomes `t.price = t.price - 24`. What is printed now?",
          line: 19,
          replacement: "t.price = t.price - 24",
          expected: { kind: "prints", stdout: "24\n0\n" },
        },
      ],
    },
    {
      id: "read-only-total",
      type: "predict",
      title: "An Order and its total",
      subskills: ["interface", "underscore"],
      prompt: [
        "Give the output without running the code. If the program stops with an error, give what was printed before it and the error's type.",
      ],
      program: py`
        class Order:
            def __init__(self, lines):
                self._lines = list(lines)

            @property
            def total(self):
                return sum(price for name, price in self._lines)

            @property
            def lines(self):
                return self._lines


        o = Order([("pen", 3), ("ink", 5)])
        print(o.total)
        o.lines.append(("pad", 4))
        print(o.total)
        o.total = 0
        print(o.total)
      `,
      expected: { kind: "raises", exception: "AttributeError", stdout: "8\n12\n" },
      explanation: [
        "`total` has no setter, so `o.total = 0` raises `AttributeError`.",
        "`lines` is read-only too, but it hands out the order's own list. `o.lines.append(...)` never assigns to `lines`; it changes the list behind the underscore, so the total moves to 12.",
      ],
      followUps: [
        {
          question: "Line 11 becomes `return list(self._lines)`. What happens now?",
          line: 11,
          replacement: "return list(self._lines)",
          expected: { kind: "raises", exception: "AttributeError", stdout: "8\n8\n" },
        },
      ],
    },
    {
      id: "vault-names",
      type: "predict",
      title: "One underscore and two",
      subskills: ["underscore"],
      prompt: [
        "Give the output without running the code. If the program stops with an error, give what was printed before it and the error's type.",
      ],
      program: py`
        class Vault:
            def __init__(self):
                self._code = "1234"
                self.__pin = "99"


        v = Vault()
        print(v._code)
        v._code = "0000"
        print(v._code)
        print(v._Vault__pin)
        print(v.__pin)
      `,
      expected: { kind: "raises", exception: "AttributeError", stdout: "1234\n0000\n99\n" },
      explanation: [
        "A single underscore changes nothing: code outside the class reads and sets `_code` freely.",
        "Two leading underscores make Python store the name as `_Vault__pin`. Outside the class, `v.__pin` finds nothing, but the renamed attribute is still there for anyone who spells it out.",
      ],
    },
    {
      id: "two-phonebooks",
      type: "trace",
      title: "Two phone books",
      subskills: ["interface"],
      prompt: [
        "Trace the program by hand and answer each question.",
        "`self._numbers.get(name)` gives the value for `name`, or None when the key is missing.",
      ],
      tag: "trace:multi-class",
      program: py`
        class ListBook:
            def __init__(self):
                self._pairs = []

            def add(self, name, number):
                for i in range(len(self._pairs)):
                    if self._pairs[i][0] == name:
                        self._pairs[i] = (name, number)
                        return
                self._pairs.append((name, number))

            def number_for(self, name):
                for pair in self._pairs:
                    if pair[0] == name:
                        return pair[1]
                return None


        class DictBook:
            def __init__(self):
                self._numbers = {}

            def add(self, name, number):
                self._numbers[name] = number

            def number_for(self, name):
                return self._numbers.get(name)


        def run(book):
            book.add("ola", "555-01")
            book.add("raj", "555-02")
            book.add("ola", "555-03")
            return [book.number_for("ola"), book.number_for("kim")]


        print(run(ListBook()))
        print(run(DictBook()))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer:
            "`['555-03', None]` twice: both books keep the latest number and give None for a missing name.",
          check: { kind: "stdout", expected: "['555-03', None]\n['555-03', None]\n" },
        },
        {
          question: "What is the list book's `_pairs` when `run` returns?",
          answer:
            "`[('ola', '555-03'), ('raj', '555-02')]`: the second `add` for ola replaced the first pair in place.",
          check: {
            kind: "value",
            expr: "book._pairs",
            expected: "[('ola', '555-03'), ('raj', '555-02')]",
            at: { line: 34, hit: 1, moment: "after" },
          },
        },
        {
          question: "How many times does line 7 run in the list book's three `add` calls?",
          answer:
            "2: none for the first add, one comparison with ola for raj, and one for the second ola, which matches at once.",
          check: { kind: "runs", line: 7, expected: 2 },
        },
        {
          question: "How many times does line 14 run in the list book's two `number_for` calls?",
          answer: "3: one for ola, found first, and two for kim, who is never found.",
          check: { kind: "runs", line: 14, expected: 3 },
        },
        {
          question: "Does `run` need to know which kind of book it was given? Why?",
          answer:
            "No. It uses only `add` and `number_for`, the public interface, so either book works and any future book with the same two methods will too.",
          check: { kind: "judged" },
        },
        {
          question:
            "A caller once wrote `book._pairs[0]`. What happens when it is handed a `DictBook`?",
          answer:
            "`AttributeError`: a `DictBook` has no `_pairs`. The underscore warned that the storage could change.",
          check: { kind: "judged" },
        },
        {
          question:
            "As the number of names n grows, how does the average work of one `number_for` call change in each class?",
          answer:
            "In `ListBook` it grows in step with n, because the loop may read every pair. In `DictBook` it stays the same: one dictionary lookup, whatever n is.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "thermostat",
      type: "implement",
      title: "Bike.gear",
      subskills: ["validating-setter"],
      prompt: [
        "`Bike(gears, gear)` is a bike that has `gears` gears and stands in gear `gear`. A gear is a whole number from 1 up to the number of gears that bike has, both included.",
        "Write the `gear` property. Reading `b.gear` gives the gear the bike is in. Setting it to a number outside the range raises `ValueError` and leaves the bike in the gear it was in. `Bike(21, 22)` must raise too.",
        '`raise ValueError("...")` stops the method at once with an error, and nothing after it runs.',
      ],
      starter: py`
        class Bike:
            def __init__(self, gears, gear):
                self.gears = gears
                self.gear = gear

            @property
            def gear(self):
                pass

            @gear.setter
            def gear(self, value):
                pass
      `,
      tests: [
        { call: "Bike(21, 13).gear", expected: "13" },
        { setup: "b = Bike(21, 13)\nb.gear = 21", call: "b.gear", expected: "21" },
        { setup: "b = Bike(21, 13)\nb.gear = 1", call: "b.gear", expected: "1" },
        { setup: "b = Bike(21, 13)", call: 'setattr(b, "gear", 22)', raises: "ValueError" },
        { setup: "b = Bike(21, 13)", call: 'setattr(b, "gear", 0)', raises: "ValueError" },
        { call: "Bike(21, 22)", raises: "ValueError" },
        { setup: "b = Bike(18, 13)", call: 'setattr(b, "gear", 19)', raises: "ValueError" },
        { setup: "b = Bike(27, 13)\nb.gear = 26", call: "b.gear", expected: "26" },
        {
          setup: "b = Bike(21, 13)\ntry:\n    b.gear = 22\nexcept ValueError:\n    pass",
          call: "b.gear",
          expected: "13",
        },
      ],
      reference: py`
        class Bike:
            def __init__(self, gears, gear):
                self.gears = gears
                self.gear = gear

            @property
            def gear(self):
                return self._gear

            @gear.setter
            def gear(self, value):
                if value < 1 or value > self.gears:
                    raise ValueError("gear must be from 1 to " + str(self.gears))
                self._gear = value
      `,
      alsoAccepted: [
        py`
          class Bike:
              def __init__(self, gears, gear):
                  self.gears = gears
                  self.gear = gear

              @property
              def gear(self):
                  return self._gear

              @gear.setter
              def gear(self, value):
                  if not 1 <= value <= self.gears:
                      raise ValueError(str(value) + " is not a gear of this bike")
                  self._gear = value
        `,
      ],
      wrong: [
        {
          why: "Leaves out both ends of the range, so gear 1 and the top gear are refused.",
          code: py`
            class Bike:
                def __init__(self, gears, gear):
                    self.gears = gears
                    self.gear = gear

                @property
                def gear(self):
                    return self._gear

                @gear.setter
                def gear(self, value):
                    if not 1 < value < self.gears:
                        raise ValueError("no such gear")
                    self._gear = value
          `,
        },
        {
          why: "Stores into `_gear` in `__init__`, so the constructor skips the check and `Bike(21, 22)` is accepted.",
          code: py`
            class Bike:
                def __init__(self, gears, gear):
                    self.gears = gears
                    self._gear = gear

                @property
                def gear(self):
                    return self._gear

                @gear.setter
                def gear(self, value):
                    if value < 1 or value > self.gears:
                        raise ValueError("no such gear")
                    self._gear = value
          `,
        },
        {
          why: "Stores the value before checking it, so a refused value replaces the old gear.",
          code: py`
            class Bike:
                def __init__(self, gears, gear):
                    self.gears = gears
                    self.gear = gear

                @property
                def gear(self):
                    return self._gear

                @gear.setter
                def gear(self, value):
                    self._gear = value
                    if value < 1 or value > self.gears:
                        raise ValueError("no such gear")
          `,
        },
        {
          why: "Moves a bad value to the nearest gear instead of raising, so the caller never learns of the mistake.",
          code: py`
            class Bike:
                def __init__(self, gears, gear):
                    self.gears = gears
                    self.gear = gear

                @property
                def gear(self):
                    return self._gear

                @gear.setter
                def gear(self, value):
                    self._gear = min(self.gears, max(1, value))
          `,
        },
        {
          why: "Checks the top of the range only, so gear 0 is accepted.",
          code: py`
            class Bike:
                def __init__(self, gears, gear):
                    self.gears = gears
                    self.gear = gear

                @property
                def gear(self):
                    return self._gear

                @gear.setter
                def gear(self, value):
                    if value > self.gears:
                        raise ValueError("no such gear")
                    self._gear = value
          `,
        },
        {
          why: "Uses 21 as the top gear for every bike, so an 18-gear bike can be set to gear 19.",
          code: py`
            class Bike:
                def __init__(self, gears, gear):
                    self.gears = gears
                    self.gear = gear

                @property
                def gear(self):
                    return self._gear

                @gear.setter
                def gear(self, value):
                    if value < 1 or value > 21:
                        raise ValueError("no such gear")
                    self._gear = value
          `,
        },
      ],
    },
    {
      id: "team-roster",
      type: "implement",
      title: "Team.add and Team.remove",
      subskills: ["state-invariant", "interface"],
      prompt: [
        "A `Team` starts with one member, its captain. Its invariant: the captain is always a member, no name appears twice, there is always at least one member, and there are never more than `limit` members. The starter gives `__init__`, `captain()` and `members()`.",
        "Write `add(name)` and `remove(name)` so that no call can break the invariant. `add` puts the name at the end and returns True, or returns False and changes nothing when the name is already a member or the team is full. `remove` takes the name out and returns True; if that name was the captain, the member now first in the list becomes captain. Removing a name that is not a member, or the last member, returns False and changes nothing.",
      ],
      starter: py`
        class Team:
            def __init__(self, captain, limit):
                self._members = [captain]
                self._captain = captain
                self._limit = limit

            def captain(self):
                return self._captain

            def members(self):
                return list(self._members)

            def add(self, name):
                pass

            def remove(self, name):
                pass
      `,
      tests: [
        {
          setup: 't = Team("ana", 3)',
          call: '(t.add("bo"), t.add("bo"), t.members())',
          expected: "(True, False, ['ana', 'bo'])",
        },
        {
          setup: 't = Team("ana", 2)\nt.add("bo")',
          call: '(t.add("cy"), t.members())',
          expected: "(False, ['ana', 'bo'])",
        },
        {
          setup: 't = Team("ana", 3)\nt.add("bo")\nt.add("cy")',
          call: '(t.remove("bo"), t.members(), t.captain())',
          expected: "(True, ['ana', 'cy'], 'ana')",
        },
        {
          setup: 't = Team("ana", 3)\nt.add("bo")\nt.add("cy")',
          call: '(t.remove("ana"), t.captain(), t.members())',
          expected: "(True, 'bo', ['bo', 'cy'])",
        },
        {
          setup: 't = Team("ana", 3)',
          call: '(t.remove("ana"), t.members(), t.captain())',
          expected: "(False, ['ana'], 'ana')",
        },
        {
          setup: 't = Team("ana", 3)\nt.add("bo")',
          call: '(t.remove("zed"), t.members())',
          expected: "(False, ['ana', 'bo'])",
        },
        {
          setup: 't = Team("ana", 2)\nt.add("bo")\nt.remove("bo")',
          call: '(t.add("cy"), t.members())',
          expected: "(True, ['ana', 'cy'])",
        },
      ],
      reference: py`
        class Team:
            def __init__(self, captain, limit):
                self._members = [captain]
                self._captain = captain
                self._limit = limit

            def captain(self):
                return self._captain

            def members(self):
                return list(self._members)

            def add(self, name):
                if name in self._members or len(self._members) >= self._limit:
                    return False
                self._members.append(name)
                return True

            def remove(self, name):
                if name not in self._members or len(self._members) == 1:
                    return False
                self._members.remove(name)
                if name == self._captain:
                    self._captain = self._members[0]
                return True
      `,
      wrong: [
        {
          why: "Removes the captain without choosing a new one, so the captain is no longer a member.",
          code: py`
            class Team:
                def __init__(self, captain, limit):
                    self._members = [captain]
                    self._captain = captain
                    self._limit = limit

                def captain(self):
                    return self._captain

                def members(self):
                    return list(self._members)

                def add(self, name):
                    if name in self._members or len(self._members) >= self._limit:
                        return False
                    self._members.append(name)
                    return True

                def remove(self, name):
                    if name not in self._members or len(self._members) == 1:
                        return False
                    self._members.remove(name)
                    return True
          `,
        },
        {
          why: "Checks only the limit in `add`, so a name can join twice.",
          code: py`
            class Team:
                def __init__(self, captain, limit):
                    self._members = [captain]
                    self._captain = captain
                    self._limit = limit

                def captain(self):
                    return self._captain

                def members(self):
                    return list(self._members)

                def add(self, name):
                    if len(self._members) >= self._limit:
                        return False
                    self._members.append(name)
                    return True

                def remove(self, name):
                    if name not in self._members or len(self._members) == 1:
                        return False
                    self._members.remove(name)
                    if name == self._captain:
                        self._captain = self._members[0]
                    return True
          `,
        },
        {
          why: "Compares with `>` instead of `>=`, so a full team takes one member too many.",
          code: py`
            class Team:
                def __init__(self, captain, limit):
                    self._members = [captain]
                    self._captain = captain
                    self._limit = limit

                def captain(self):
                    return self._captain

                def members(self):
                    return list(self._members)

                def add(self, name):
                    if name in self._members or len(self._members) > self._limit:
                        return False
                    self._members.append(name)
                    return True

                def remove(self, name):
                    if name not in self._members or len(self._members) == 1:
                        return False
                    self._members.remove(name)
                    if name == self._captain:
                        self._captain = self._members[0]
                    return True
          `,
        },
        {
          why: "Forgets the at-least-one rule, so removing the only member empties the team and then fails looking for a new captain.",
          code: py`
            class Team:
                def __init__(self, captain, limit):
                    self._members = [captain]
                    self._captain = captain
                    self._limit = limit

                def captain(self):
                    return self._captain

                def members(self):
                    return list(self._members)

                def add(self, name):
                    if name in self._members or len(self._members) >= self._limit:
                        return False
                    self._members.append(name)
                    return True

                def remove(self, name):
                    if name not in self._members:
                        return False
                    self._members.remove(name)
                    if name == self._captain:
                        self._captain = self._members[0]
                    return True
          `,
        },
      ],
    },
    {
      id: "player-level",
      type: "scenario",
      title: "Points and levels",
      subskills: ["state-invariant", "interface"],
      prompt: [
        "In a game, a player's level follows from their points: level 1 from 0 to 99 points, level 2 from 100 to 199, level 3 from 200 to 299, and so on with no top level. The starter's `Player` starts at 0 points, and `gain(n)` adds `n`, a whole number. Finish the class.",
        "`player.level`, written with no brackets, gives the level. It must match the points after every call of `gain`.",
        "Other code may read the level but not set it: a line such as `player.level = 9` raises `AttributeError` and changes nothing.",
        "`gain(n)` with a negative `n` raises `ValueError` and leaves the points as they were. `gain(0)` is allowed.",
      ],
      starter: py`
        class Player:
            def __init__(self):
                self._points = 0

            def gain(self, n):
                self._points = self._points + n
      `,
      tests: [
        { call: "Player().level", expected: "1" },
        {
          setup: "p = Player()\np.gain(99)\nfirst = p.level\np.gain(1)",
          call: "(first, p.level)",
          expected: "(1, 2)",
        },
        { setup: "p = Player()\np.gain(250)", call: "p.level", expected: "3" },
        { setup: "p = Player()\np.gain(1000)\np.gain(0)", call: "p.level", expected: "11" },
        { setup: "p = Player()", call: "setattr(p, 'level', 9)", raises: "AttributeError" },
        {
          setup:
            "p = Player()\np.gain(120)\ntry:\n    p.level = 9\nexcept AttributeError:\n    pass\np.gain(10)",
          call: "p.level",
          expected: "2",
        },
        { setup: "p = Player()\np.gain(50)", call: "p.gain(-1)", raises: "ValueError" },
        {
          setup: "p = Player()\np.gain(100)\ntry:\n    p.gain(-1)\nexcept ValueError:\n    pass",
          call: "p.level",
          expected: "2",
        },
        {
          setup: "a = Player()\nb = Player()\na.gain(300)",
          call: "(a.level, b.level)",
          expected: "(4, 1)",
        },
      ],
      reference: py`
        class Player:
            def __init__(self):
                self._points = 0

            @property
            def level(self):
                return self._points // 100 + 1

            def gain(self, n):
                if n < 0:
                    raise ValueError("cannot gain a negative number of points")
                self._points = self._points + n
      `,
      alsoAccepted: [
        py`
          class Player:
              def __init__(self):
                  self._points = 0
                  self._level = 1

              @property
              def level(self):
                  return self._level

              def gain(self, n):
                  if n < 0:
                      raise ValueError(n)
                  self._points = self._points + n
                  while self._points >= self._level * 100:
                      self._level = self._level + 1
        `,
        py`
          class Player:
              def __init__(self):
                  self._points = 0

              @property
              def level(self):
                  return 1 + self._points // 100

              @level.setter
              def level(self, value):
                  raise AttributeError("level follows from the points")

              def gain(self, n):
                  if n >= 0:
                      self._points += n
                  else:
                      raise ValueError("n must be 0 or more")
        `,
      ],
      wrong: [
        {
          why: "Keeps `level` as an ordinary attribute, so other code can set it to a level the points do not give.",
          code: py`
            class Player:
                def __init__(self):
                    self._points = 0
                    self.level = 1

                def gain(self, n):
                    if n < 0:
                        raise ValueError("n must be 0 or more")
                    self._points = self._points + n
                    self.level = self._points // 100 + 1
          `,
        },
        {
          why: "Makes `level` a plain method, so `player.level` with no brackets gives the method and not a number.",
          code: py`
            class Player:
                def __init__(self):
                    self._points = 0

                def level(self):
                    return self._points // 100 + 1

                def gain(self, n):
                    if n < 0:
                        raise ValueError("n must be 0 or more")
                    self._points = self._points + n
          `,
        },
        {
          why: "Adds the points before checking them, so a refused call still takes points away.",
          code: py`
            class Player:
                def __init__(self):
                    self._points = 0

                @property
                def level(self):
                    return self._points // 100 + 1

                def gain(self, n):
                    self._points = self._points + n
                    if n < 0:
                        raise ValueError("n must be 0 or more")
          `,
        },
        {
          why: "Moves up at most one level per call, so a gain of 250 points leaves the player on level 2.",
          code: py`
            class Player:
                def __init__(self):
                    self._points = 0
                    self._level = 1

                @property
                def level(self):
                    return self._level

                def gain(self, n):
                    if n < 0:
                        raise ValueError("n must be 0 or more")
                    self._points = self._points + n
                    if self._points >= self._level * 100:
                        self._level = self._level + 1
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "objects", type: "frames" }],
    programs: [
      {
        id: "bus",
        code: py`
          class Bus:
              def __init__(self, seats):
                  self.seats = seats
                  self.riders = []
                  self.count = 0

              def board(self, name):
                  if self.count < self.seats:
                      self.riders.append(name)
                      self.count = self.count + 1

              def alight(self, name):
                  if name in self.riders:
                      self.riders.remove(name)
                  self.count = self.count - 1


          def trip(seats, events):
              bus = Bus(seats)
              for kind, name in events:
                  if kind == "on":
                      bus.board(name)
                  else:
                      bus.alight(name)
                  ok = bus.count == len(bus.riders) <= bus.seats
              return ok
        `,
        bind: [{ type: "frames" }],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'trip(3, [("on", "max"), ("off", "nia"), ("on", "oli")])',
        program: "bus",
        call: 'trip(3, [("on", "max"), ("off", "nia"), ("on", "oli")])',
        lines: "selected",
        steps: [
          {
            line: 19,
            caption: "`bus` is a new Bus with 3 seats, no riders and a count of 0.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 0 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: [] },
                ],
              },
            ],
          },
          {
            line: 20,
            caption: "Take the first event: max gets on.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "max" },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 0 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: [] },
                ],
              },
            ],
          },
          {
            line: 9,
            stack: [
              { function: "trip", line: 22 },
              { function: "board", line: 9 },
            ],
            caption: "There is room, so max joins `riders`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "max" },
                    ],
                  },
                  {
                    name: "board",
                    vars: [
                      { name: "self", value: { ref: "o5" } },
                      { name: "name", value: "max" },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 0 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: ["max"] },
                ],
              },
            ],
          },
          {
            line: 10,
            stack: [
              { function: "trip", line: 22 },
              { function: "board", line: 10 },
            ],
            caption: "`count` goes up to 1, matching the one rider.",
            returns: null,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "max" },
                    ],
                  },
                  {
                    name: "board",
                    vars: [
                      { name: "self", value: { ref: "o5" } },
                      { name: "name", value: "max" },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: ["max"] },
                ],
              },
            ],
          },
          {
            line: 25,
            caption: "The check `ok` is True: a count of 1, one rider, 3 seats.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "max" },
                      { name: "ok", value: true },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: ["max"] },
                ],
              },
            ],
          },
          {
            line: 20,
            caption: "Next event: nia gets off.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "off" },
                      { name: "name", value: "nia" },
                      { name: "ok", value: true },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: ["max"] },
                ],
              },
            ],
          },
          {
            line: 13,
            stack: [
              { function: "trip", line: 24 },
              { function: "alight", line: 13 },
            ],
            caption: "nia is not on the bus, so nobody is removed.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "off" },
                      { name: "name", value: "nia" },
                      { name: "ok", value: true },
                    ],
                  },
                  {
                    name: "alight",
                    vars: [
                      { name: "self", value: { ref: "o5" } },
                      { name: "name", value: "nia" },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: ["max"] },
                ],
              },
            ],
            result: { expr: "name in self.riders", value: false },
            ask: {
              kind: "choice",
              prompt: "Is nia on the bus?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "name in self.riders", expected: "False" },
            },
          },
          {
            line: 15,
            stack: [
              { function: "trip", line: 24 },
              { function: "alight", line: 15 },
            ],
            caption: "`alight` takes 1 off `count` anyway: a count of 0 with one rider.",
            returns: null,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "off" },
                      { name: "name", value: "nia" },
                      { name: "ok", value: true },
                    ],
                  },
                  {
                    name: "alight",
                    vars: [
                      { name: "self", value: { ref: "o5" } },
                      { name: "name", value: "nia" },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 0 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: ["max"] },
                ],
                highlight: ["o5"],
              },
            ],
            ask: {
              kind: "value",
              prompt: "What is `self.count` now?",
              answer: "0",
              check: { expr: "self.count", expected: "0" },
            },
          },
          {
            line: 25,
            caption: "`ok` turns False: this call broke the invariant.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "off" },
                      { name: "name", value: "nia" },
                      { name: "ok", value: false },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 0 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: ["max"] },
                ],
                highlight: ["o5"],
              },
            ],
            ask: {
              kind: "choice",
              prompt: "Does the invariant hold now?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "ok", expected: "False" },
            },
          },
          {
            line: 20,
            caption: "Next event: oli gets on.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "oli" },
                      { name: "ok", value: false },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 0 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: ["max"] },
                ],
              },
            ],
          },
          {
            line: 9,
            stack: [
              { function: "trip", line: 22 },
              { function: "board", line: 9 },
            ],
            caption: "A count of 0 is below 3 seats, so oli joins `riders`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "oli" },
                      { name: "ok", value: false },
                    ],
                  },
                  {
                    name: "board",
                    vars: [
                      { name: "self", value: { ref: "o5" } },
                      { name: "name", value: "oli" },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 0 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: ["max", "oli"] },
                ],
                highlight: ["o5"],
              },
            ],
          },
          {
            line: 10,
            stack: [
              { function: "trip", line: 22 },
              { function: "board", line: 10 },
            ],
            caption: "`count` goes up to 1, but there are two riders.",
            returns: null,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "oli" },
                      { name: "ok", value: false },
                    ],
                  },
                  {
                    name: "board",
                    vars: [
                      { name: "self", value: { ref: "o5" } },
                      { name: "name", value: "oli" },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: ["max", "oli"] },
                ],
                highlight: ["o5"],
              },
            ],
          },
          {
            line: 25,
            caption:
              "`ok` stays False. Every later call trusted a broken invariant, so the error carries on.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "oli" },
                      { name: "ok", value: false },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: ["max", "oli"] },
                ],
                highlight: ["o5"],
              },
            ],
          },
          {
            line: 26,
            caption: "`trip` returns False.",
            returns: false,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 3 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o5" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "oli" },
                      { name: "ok", value: false },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }] },
                  { id: "o2", kind: "tuple", items: ["on", "max"] },
                  { id: "o3", kind: "tuple", items: ["off", "nia"] },
                  { id: "o4", kind: "tuple", items: ["on", "oli"] },
                  {
                    id: "o5",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 3 },
                      { name: "riders", value: { ref: "o7" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o6",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o7", kind: "list", items: ["max", "oli"] },
                ],
                highlight: ["o5"],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: 'trip(2, [("on", "ivy"), ("on", "jo"), ("on", "lee"), ("off", "ivy")])',
        program: "bus",
        call: 'trip(2, [("on", "ivy"), ("on", "jo"), ("on", "lee"), ("off", "ivy")])',
        lines: "selected",
        steps: [
          {
            line: 19,
            caption: "`bus` is a new Bus with 2 seats.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 0 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: [] },
                ],
              },
            ],
          },
          {
            line: 20,
            caption: "ivy gets on.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "ivy" },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 0 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: [] },
                ],
              },
            ],
          },
          {
            line: 9,
            stack: [
              { function: "trip", line: 22 },
              { function: "board", line: 9 },
            ],
            caption: "ivy joins `riders`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "ivy" },
                    ],
                  },
                  {
                    name: "board",
                    vars: [
                      { name: "self", value: { ref: "o6" } },
                      { name: "name", value: "ivy" },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 0 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["ivy"] },
                ],
              },
            ],
          },
          {
            line: 10,
            stack: [
              { function: "trip", line: 22 },
              { function: "board", line: 10 },
            ],
            caption: "`count` is 1.",
            returns: null,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "ivy" },
                    ],
                  },
                  {
                    name: "board",
                    vars: [
                      { name: "self", value: { ref: "o6" } },
                      { name: "name", value: "ivy" },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["ivy"] },
                ],
              },
            ],
          },
          {
            line: 25,
            caption: "`ok` is True.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "ivy" },
                      { name: "ok", value: true },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["ivy"] },
                ],
              },
            ],
          },
          {
            line: 20,
            caption: "jo gets on.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "jo" },
                      { name: "ok", value: true },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["ivy"] },
                ],
              },
            ],
          },
          {
            line: 9,
            stack: [
              { function: "trip", line: 22 },
              { function: "board", line: 9 },
            ],
            caption: "jo joins `riders`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "jo" },
                      { name: "ok", value: true },
                    ],
                  },
                  {
                    name: "board",
                    vars: [
                      { name: "self", value: { ref: "o6" } },
                      { name: "name", value: "jo" },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["ivy", "jo"] },
                ],
              },
            ],
          },
          {
            line: 10,
            stack: [
              { function: "trip", line: 22 },
              { function: "board", line: 10 },
            ],
            caption: "`count` is 2, so the bus is full.",
            returns: null,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "jo" },
                      { name: "ok", value: true },
                    ],
                  },
                  {
                    name: "board",
                    vars: [
                      { name: "self", value: { ref: "o6" } },
                      { name: "name", value: "jo" },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 2 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["ivy", "jo"] },
                ],
              },
            ],
          },
          {
            line: 25,
            caption: "`ok` is still True: two riders, a count of 2, 2 seats.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "jo" },
                      { name: "ok", value: true },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 2 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["ivy", "jo"] },
                ],
              },
            ],
          },
          {
            line: 20,
            caption: "lee wants to get on.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "lee" },
                      { name: "ok", value: true },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 2 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["ivy", "jo"] },
                ],
              },
            ],
          },
          {
            line: 8,
            stack: [
              { function: "trip", line: 22 },
              { function: "board", line: 8 },
            ],
            caption: "The bus is full, so `board` returns without changing anything.",
            returns: null,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "lee" },
                      { name: "ok", value: true },
                    ],
                  },
                  {
                    name: "board",
                    vars: [
                      { name: "self", value: { ref: "o6" } },
                      { name: "name", value: "lee" },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 2 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["ivy", "jo"] },
                ],
              },
            ],
            result: { expr: "self.count < self.seats", value: false },
            ask: {
              kind: "choice",
              prompt: "Is there room for lee?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "self.count < self.seats", expected: "False" },
            },
          },
          {
            line: 25,
            caption: "`ok` is still True: a refused call leaves the invariant alone.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "on" },
                      { name: "name", value: "lee" },
                      { name: "ok", value: true },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 2 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["ivy", "jo"] },
                ],
              },
            ],
          },
          {
            line: 20,
            caption: "ivy gets off.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "off" },
                      { name: "name", value: "ivy" },
                      { name: "ok", value: true },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 2 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["ivy", "jo"] },
                ],
              },
            ],
          },
          {
            line: 13,
            stack: [
              { function: "trip", line: 24 },
              { function: "alight", line: 13 },
            ],
            caption: "ivy is on the bus.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "off" },
                      { name: "name", value: "ivy" },
                      { name: "ok", value: true },
                    ],
                  },
                  {
                    name: "alight",
                    vars: [
                      { name: "self", value: { ref: "o6" } },
                      { name: "name", value: "ivy" },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 2 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["ivy", "jo"] },
                ],
              },
            ],
            result: { expr: "name in self.riders", value: true },
          },
          {
            line: 14,
            stack: [
              { function: "trip", line: 24 },
              { function: "alight", line: 14 },
            ],
            caption: "Remove ivy from `riders`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "off" },
                      { name: "name", value: "ivy" },
                      { name: "ok", value: true },
                    ],
                  },
                  {
                    name: "alight",
                    vars: [
                      { name: "self", value: { ref: "o6" } },
                      { name: "name", value: "ivy" },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 2 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["jo"] },
                ],
              },
            ],
          },
          {
            line: 15,
            stack: [
              { function: "trip", line: 24 },
              { function: "alight", line: 15 },
            ],
            caption: "`count` drops to 1, matching the one rider.",
            returns: null,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "off" },
                      { name: "name", value: "ivy" },
                      { name: "ok", value: true },
                    ],
                  },
                  {
                    name: "alight",
                    vars: [
                      { name: "self", value: { ref: "o6" } },
                      { name: "name", value: "ivy" },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["jo"] },
                ],
              },
            ],
          },
          {
            line: 25,
            caption: "`ok` is True.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "off" },
                      { name: "name", value: "ivy" },
                      { name: "ok", value: true },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["jo"] },
                ],
              },
            ],
            ask: {
              kind: "choice",
              prompt: "Does the invariant hold after ivy leaves?",
              options: ["Yes", "No"],
              answer: "Yes",
              check: { expr: "ok", expected: "True" },
            },
          },
          {
            line: 26,
            caption:
              "`trip` returns True. The bug in `alight` shows only when someone who is not on board gets off.",
            returns: true,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "trip",
                    vars: [
                      { name: "seats", value: 2 },
                      { name: "events", value: { ref: "o1" } },
                      { name: "bus", value: { ref: "o6" } },
                      { name: "kind", value: "off" },
                      { name: "name", value: "ivy" },
                      { name: "ok", value: true },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [{ ref: "o2" }, { ref: "o3" }, { ref: "o4" }, { ref: "o5" }],
                  },
                  { id: "o2", kind: "tuple", items: ["on", "ivy"] },
                  { id: "o3", kind: "tuple", items: ["on", "jo"] },
                  { id: "o4", kind: "tuple", items: ["on", "lee"] },
                  { id: "o5", kind: "tuple", items: ["off", "ivy"] },
                  {
                    id: "o6",
                    kind: "instance",
                    class: "Bus",
                    attrs: [
                      { name: "seats", value: 2 },
                      { name: "riders", value: { ref: "o8" } },
                      { name: "count", value: 1 },
                    ],
                  },
                  {
                    id: "o7",
                    kind: "class",
                    name: "Bus",
                    bases: [],
                    methods: ["__init__", "board", "alight"],
                    attrs: [],
                  },
                  { id: "o8", kind: "list", items: ["jo"] },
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
      id: "temperature",
      kind: "code",
      title: "Temperature above absolute zero",
      subskills: ["validating-setter", "interface"],
      statement: [
        "Nothing can be colder than absolute zero, -273.15 degrees Celsius.",
        "Write a class `Temperature`. `Temperature(celsius)` makes one. The `celsius` property reads the temperature, and setting it below -273.15 raises `ValueError` and leaves the old value; `Temperature(-274)` must raise too. The `kelvin` property is read-only and gives the same temperature in kelvin: the Celsius value plus 273.15.",
        '`raise ValueError("...")` stops the method at once with an error, and nothing after it runs.',
      ],
      starter: py`
        class Temperature:
            def __init__(self, celsius):
                pass
      `,
      tests: [
        { call: "Temperature(20).celsius", expected: "20" },
        { call: "Temperature(25).kelvin", expected: "298.15" },
        { call: "Temperature(-273.15).kelvin", expected: "0.0" },
        { call: "Temperature(-274)", raises: "ValueError" },
        { setup: "t = Temperature(10)", call: 'setattr(t, "celsius", -300)', raises: "ValueError" },
        {
          setup: "t = Temperature(10)\ntry:\n    t.celsius = -300\nexcept ValueError:\n    pass",
          call: "t.celsius",
          expected: "10",
        },
        { setup: "t = Temperature(10)\nt.celsius = -5", call: "t.kelvin", expected: "268.15" },
        { setup: "t = Temperature(10)", call: 'setattr(t, "kelvin", 5)', raises: "AttributeError" },
      ],
      reference: py`
        class Temperature:
            def __init__(self, celsius):
                self.celsius = celsius

            @property
            def celsius(self):
                return self._celsius

            @celsius.setter
            def celsius(self, value):
                if value < -273.15:
                    raise ValueError("below absolute zero")
                self._celsius = value

            @property
            def kelvin(self):
                return self._celsius + 273.15
      `,
      alsoAccepted: [
        py`
          class Temperature:
              def __init__(self, celsius):
                  self.celsius = celsius

              @property
              def celsius(self):
                  return self._kelvin - 273.15

              @celsius.setter
              def celsius(self, value):
                  if value + 273.15 < 0:
                      raise ValueError("below absolute zero")
                  self._kelvin = value + 273.15

              @property
              def kelvin(self):
                  return self._kelvin
        `,
      ],
      wrong: [
        {
          why: "Refuses -273.15 itself, which is allowed: absolute zero can be reached.",
          code: py`
            class Temperature:
                def __init__(self, celsius):
                    self.celsius = celsius

                @property
                def celsius(self):
                    return self._celsius

                @celsius.setter
                def celsius(self, value):
                    if value <= -273.15:
                        raise ValueError("below absolute zero")
                    self._celsius = value

                @property
                def kelvin(self):
                    return self._celsius + 273.15
          `,
        },
        {
          why: "Works out `kelvin` once in `__init__` and stores it, so it goes stale when `celsius` changes and can be assigned.",
          code: py`
            class Temperature:
                def __init__(self, celsius):
                    self.celsius = celsius
                    self.kelvin = celsius + 273.15

                @property
                def celsius(self):
                    return self._celsius

                @celsius.setter
                def celsius(self, value):
                    if value < -273.15:
                        raise ValueError("below absolute zero")
                    self._celsius = value
          `,
        },
        {
          why: "Stores into `_celsius` in `__init__`, so the constructor skips the check and `Temperature(-274)` is accepted.",
          code: py`
            class Temperature:
                def __init__(self, celsius):
                    self._celsius = celsius

                @property
                def celsius(self):
                    return self._celsius

                @celsius.setter
                def celsius(self, value):
                    if value < -273.15:
                        raise ValueError("below absolute zero")
                    self._celsius = value

                @property
                def kelvin(self):
                    return self._celsius + 273.15
          `,
        },
      ],
    },
    {
      id: "sorted-list",
      kind: "code",
      title: "SortedList that stays sorted",
      subskills: ["state-invariant", "interface"],
      statement: [
        "Write a class `SortedList` whose invariant is that its items are always in ascending order. `SortedList()` starts empty.",
        "`add(x)` puts `x` in its place. `remove(x)` takes out one copy of `x` and returns True, or returns False when `x` is not there. `smallest()` returns the first item, or None when there are none. `items()` returns the items as a new list, so that a caller who changes that list cannot break the invariant.",
      ],
      starter: py`
        class SortedList:
            def __init__(self):
                self._items = []

            def add(self, x):
                pass

            def remove(self, x):
                pass

            def smallest(self):
                pass

            def items(self):
                pass
      `,
      tests: [
        {
          setup: "s = SortedList()\ns.add(5)\ns.add(1)\ns.add(3)",
          call: "s.items()",
          expected: "[1, 3, 5]",
        },
        {
          setup: "s = SortedList()\ns.add(2)\ns.add(2)\ns.add(1)",
          call: "s.items()",
          expected: "[1, 2, 2]",
        },
        {
          setup: "s = SortedList()\ns.add(4)\ns.add(2)\ns.add(4)",
          call: "(s.remove(4), s.items())",
          expected: "(True, [2, 4])",
        },
        {
          setup: "s = SortedList()\ns.add(4)",
          call: "(s.remove(6), s.items())",
          expected: "(False, [4])",
        },
        {
          setup: "s = SortedList()\ns.add(3)\ns.add(1)\ns.items().append(0)\ns.items().reverse()",
          call: "s.items()",
          expected: "[1, 3]",
        },
        { call: "SortedList().smallest()", expected: "None" },
        {
          setup: "s = SortedList()\ns.add(9)\ns.add(7)\ns.add(8)",
          call: "s.smallest()",
          expected: "7",
        },
      ],
      reference: py`
        class SortedList:
            def __init__(self):
                self._items = []

            def add(self, x):
                i = 0
                while i < len(self._items) and self._items[i] < x:
                    i = i + 1
                self._items.insert(i, x)

            def remove(self, x):
                if x not in self._items:
                    return False
                self._items.remove(x)
                return True

            def smallest(self):
                if not self._items:
                    return None
                return self._items[0]

            def items(self):
                return list(self._items)
      `,
      alsoAccepted: [
        py`
          class SortedList:
              def __init__(self):
                  self._items = []

              def add(self, x):
                  self._items.append(x)
                  self._items.sort()

              def remove(self, x):
                  if x in self._items:
                      self._items.remove(x)
                      return True
                  return False

              def smallest(self):
                  return self._items[0] if self._items else None

              def items(self):
                  return self._items[:]
        `,
      ],
      wrong: [
        {
          why: "Appends without finding the place, so the items keep the order they were added in.",
          code: py`
            class SortedList:
                def __init__(self):
                    self._items = []

                def add(self, x):
                    self._items.append(x)

                def remove(self, x):
                    if x not in self._items:
                        return False
                    self._items.remove(x)
                    return True

                def smallest(self):
                    if not self._items:
                        return None
                    return self._items[0]

                def items(self):
                    return list(self._items)
          `,
        },
        {
          why: "Returns the internal list itself, so a caller who reverses it breaks the invariant from outside.",
          code: py`
            class SortedList:
                def __init__(self):
                    self._items = []

                def add(self, x):
                    self._items.append(x)
                    self._items.sort()

                def remove(self, x):
                    if x not in self._items:
                        return False
                    self._items.remove(x)
                    return True

                def smallest(self):
                    if not self._items:
                        return None
                    return self._items[0]

                def items(self):
                    return self._items
          `,
        },
        {
          why: "Calls `list.remove` without checking first, so removing a missing value raises `ValueError` instead of returning False.",
          code: py`
            class SortedList:
                def __init__(self):
                    self._items = []

                def add(self, x):
                    self._items.append(x)
                    self._items.sort()

                def remove(self, x):
                    self._items.remove(x)
                    return True

                def smallest(self):
                    if not self._items:
                        return None
                    return self._items[0]

                def items(self):
                    return list(self._items)
          `,
        },
      ],
    },
    {
      id: "stock-to-dict",
      kind: "code",
      title: "Stock from a list to a dictionary",
      subskills: ["interface", "underscore"],
      statement: [
        "`Stock` counts the items in a shop. It keeps `(item, count)` pairs in a list, `self._counts`.",
        "Rewrite it so that `self._counts` is a dictionary from item to count, without changing anything a caller can see: the same methods, the same arguments and the same results.",
      ],
      starter: py`
        class Stock:
            def __init__(self):
                self._counts = []

            def receive(self, item, n):
                for i in range(len(self._counts)):
                    if self._counts[i][0] == item:
                        self._counts[i] = (item, self._counts[i][1] + n)
                        return
                self._counts.append((item, n))

            def count(self, item):
                for name, n in self._counts:
                    if name == item:
                        return n
                return 0

            def sell(self, item):
                for i in range(len(self._counts)):
                    name, n = self._counts[i]
                    if name == item and n > 0:
                        self._counts[i] = (name, n - 1)
                        return True
                return False

            def in_stock(self):
                return sorted(name for name, n in self._counts if n > 0)
      `,
      tests: [
        { call: "type(Stock()._counts).__name__", expected: "'dict'" },
        {
          setup: 's = Stock()\ns.receive("pen", 3)\ns.receive("pen", 2)',
          call: 's.count("pen")',
          expected: "5",
        },
        { call: 'Stock().count("ink")', expected: "0" },
        {
          setup: 's = Stock()\ns.receive("pen", 1)',
          call: '(s.sell("pen"), s.sell("pen"), s.count("pen"))',
          expected: "(True, False, 0)",
        },
        { call: 'Stock().sell("ink")', expected: "False" },
        {
          setup: 's = Stock()\ns.receive("pen", 1)\ns.receive("cap", 2)\ns.receive("ink", 0)',
          call: "s.in_stock()",
          expected: "['cap', 'pen']",
        },
        {
          setup: 's = Stock()\ns.receive("pen", 1)\ns.receive("cap", 2)\ns.sell("pen")',
          call: "s.in_stock()",
          expected: "['cap']",
        },
      ],
      reference: py`
        class Stock:
            def __init__(self):
                self._counts = {}

            def receive(self, item, n):
                self._counts[item] = self._counts.get(item, 0) + n

            def count(self, item):
                return self._counts.get(item, 0)

            def sell(self, item):
                if self._counts.get(item, 0) > 0:
                    self._counts[item] = self._counts[item] - 1
                    return True
                return False

            def in_stock(self):
                return sorted(name for name, n in self._counts.items() if n > 0)
      `,
      wrong: [
        {
          why: "Reads `self._counts[item]` in `count`, so asking about an item never received raises `KeyError` instead of giving 0.",
          code: py`
            class Stock:
                def __init__(self):
                    self._counts = {}

                def receive(self, item, n):
                    self._counts[item] = self._counts.get(item, 0) + n

                def count(self, item):
                    return self._counts[item]

                def sell(self, item):
                    if self._counts.get(item, 0) > 0:
                        self._counts[item] = self._counts[item] - 1
                        return True
                    return False

                def in_stock(self):
                    return sorted(name for name, n in self._counts.items() if n > 0)
          `,
        },
        {
          why: "Overwrites the count in `receive` instead of adding to it, so a second delivery replaces the first.",
          code: py`
            class Stock:
                def __init__(self):
                    self._counts = {}

                def receive(self, item, n):
                    self._counts[item] = n

                def count(self, item):
                    return self._counts.get(item, 0)

                def sell(self, item):
                    if self._counts.get(item, 0) > 0:
                        self._counts[item] = self._counts[item] - 1
                        return True
                    return False

                def in_stock(self):
                    return sorted(name for name, n in self._counts.items() if n > 0)
          `,
        },
        {
          why: "Returns every key from `in_stock`, so items that have sold out, or never arrived, are listed as in stock.",
          code: py`
            class Stock:
                def __init__(self):
                    self._counts = {}

                def receive(self, item, n):
                    self._counts[item] = self._counts.get(item, 0) + n

                def count(self, item):
                    return self._counts.get(item, 0)

                def sell(self, item):
                    if self._counts.get(item, 0) > 0:
                        self._counts[item] = self._counts[item] - 1
                        return True
                    return False

                def in_stock(self):
                    return sorted(self._counts)
          `,
        },
      ],
    },
  ],

  defence: [
    '"State your class\'s invariant in one line, and name every method that could break it."',
    '"Which of your attributes may a caller touch, and which carry an underscore? Why that split?"',
    '"Show me a value your setter refuses. What state is the object in afterwards?"',
    '"If you changed how the data is stored tomorrow, which callers would notice?"',
  ],
} satisfies SubconceptInput;
