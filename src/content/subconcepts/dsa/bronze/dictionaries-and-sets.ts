// DSA-B4.1 Dictionaries and Sets: the last Bronze subconcept.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.lookup-structures.dictionaries-and-sets",
  code: "DSA-B4.1",
  track: "dsa",
  tier: "bronze",
  subtier: 3,
  pattern: "Lookup Structures",
  name: "Dictionaries and Sets",
  summary:
    "Store values under keys and look them up by key: read, add, update and delete dictionary entries safely, loop over keys, values and items, keep unique values in a set, and know why keys must be immutable.",
  buildsOn: ["dsa.sequences.lists-and-tuples", "dsa.sequences.mutability-and-aliasing"],
  followedBy: [
    "dsa.arrays.hash-tracking",
    "dsa.arrays.frequency-counting",
    "dsa.arrays.complement-and-index-lookup",
    "dsa.stacks.stack-matching",
    "dsa.design.composite-data-structure-design",
    "dsa.tries.prefix-trees",
    "dsa.efficiency.big-o-from-code-structure",
    "dsa.object-oriented-programming.classes-and-instances",
    "dsa.python-in-depth.comprehensions-and-iteration-tools",
  ],

  triggers: ["look up by name", "have I seen this before", "unique values", "map each X to its Y"],

  primer: {
    body: [
      {
        kind: "text",
        text: "A dictionary maps keys to values. `d[k]` reads the value stored under `k` and raises `KeyError` when there is none. `d.get(k, default)` gives the default instead, and adds nothing. `d[k] = v` adds `k`, or replaces its value if `k` is already there. `del d[k]` removes the entry. `k in d` asks about keys, never values.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          ext = {"py": "Python", "rs": "Rust"}
          ext["go"] = "Go"
          ext.get("js", "unknown")   # 'unknown'
        `,
      },
      {
        kind: "text",
        text: "A `for` loop over a dictionary gives its keys, in the order they were first added. `d.values()` gives the values, and `d.items()` gives `(key, value)` pairs, which a loop can unpack into two names.",
      },
      {
        kind: "text",
        text: "A set holds values with no repeats and no positions. `s.add(x)` puts `x` in, and `x in s` tests for it. `set(items)` keeps one of each value, and an empty set is written `set()`.",
      },
      {
        kind: "text",
        text: "Pick by the question. If you only need yes or no for a value, use a set. If you need something stored with it, use a dictionary. Keys and set elements must be immutable: numbers, strings and tuples of them work, lists do not. Values can be anything.",
      },
    ],
    links: [
      {
        title: "Python tutorial: Data Structures",
        url: "https://docs.python.org/3/tutorial/datastructures.html",
        note: "the sections on sets and on dictionaries",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "dict-entries",
        title: "Dictionary entries",
        statement:
          "Read, add, update and delete dictionary entries, and use `get` to avoid `KeyError`.",
        opening:
          '"`fees = {"gym": 35, "pool": 16}`. Say what each line does, run in this order: `fees.get("sauna", 0)`, `fees["pool"] = 18`, `del fees["gym"]`, and last `fees["sauna"]`."',
        level4:
          '"`fees.get("sauna", 0)` gives 0 and adds nothing, so `fees` still has two entries. `fees["pool"] = 18` finds the key and replaces 16 with 18; the same line with a new key would add an entry. `del fees["gym"]` removes that entry, and running it again would raise KeyError, because the key is gone. `fees["sauna"]` raises KeyError, because square brackets demand the key. So I use `[]` when a missing key is a bug I want to hear about, and `get` with a default when missing is normal."',
        belowLevel4:
          "The player thinks `get` adds the key, or that `d[k] = v` fails when `k` is new.",
        followUps: [
          {
            when: "The player says `get` adds the missing key.",
            ask: '"After `fees.get("sauna", 0)`, what is `len(fees)`?"',
          },
        ],
      },
      {
        id: "iterate",
        title: "Keys, values, items",
        statement: "Iterate over keys, values and items.",
        opening:
          '"`beds = {"A1": 2, "B4": 0, "C2": 5}`. Say how you would list the rooms with no beds, add up all the beds, and what `for r in beds` gives you."',
        level4:
          '"`for r in beds` gives the keys, A1, B4 and C2, in the order they were added. For the empty rooms I loop over `beds.items()`, which hands me each room with its count, and keep the room when the count is 0, so B4. For the total I loop over `beds.values()` and add, which is 7; the keys are not needed. Each loop visits every entry once, three turns for three rooms. Asking `2 in beds` tests the keys, so it is False here even though a room has 2 beds; for values I would loop over `beds.values()`. I must not add or delete keys while looping over the dictionary itself, or Python raises RuntimeError."',
        belowLevel4:
          "The player expects `for r in beds` to give pairs, or tests a value with `in beds`.",
        followUps: [
          {
            when: "The player says the loop variable holds a pair.",
            ask: '"Print `r` on each turn of `for r in beds`. What appears on the first line?"',
          },
        ],
      },
      {
        id: "set-or-dict",
        title: "Set or dictionary",
        statement:
          'Answer "have I seen this before" with a set, and "what goes with this" with a dictionary.',
        opening:
          '"A museum scans tickets at the door. It must refuse a ticket that has already been used, and at the exit it must show the time each ticket came in. Which structure do you use for each, and why?"',
        level4:
          '"Refusing a used ticket is have I seen this before: I need only yes or no for each ticket, so a set of used ticket numbers, tested with `in` and then added to. The exit needs what goes with this ticket, its entry time, so a dictionary from ticket number to time. One dictionary would do both jobs, because `t in times` tells me whether it was used, so I would keep just the dictionary. A list would also answer the first question, but `in` on a list compares the ticket with every earlier one, so for n tickets that is up to n comparisons each time. An edge case: a ticket scanned twice must not overwrite its first entry time."',
        belowLevel4:
          "The player reaches for a list for membership, or uses a dictionary with dummy values where a set would do and cannot say what each one gives.",
      },
      {
        id: "immutable-keys",
        title: "Why keys are immutable",
        statement: "Explain why keys and set elements must be immutable.",
        opening:
          '"Why can `(51, 0)` be a dictionary key when `[51, 0]` cannot? What would go wrong if a list key could change after it was stored?"',
        level4:
          '"A dictionary files each key in a place worked out from the key\'s value, its hash, when the key is stored. A tuple can never change, so its hash stays the same and a later lookup goes to the same place. If a list could be a key and I appended to it afterwards, its value, and so its hash, would change, and a lookup would go to the wrong place: the entry would be in the dictionary but impossible to find. So Python refuses: `d[[51, 0]] = 1` raises TypeError, unhashable type. The fix is `tuple(lst)`, a frozen copy. The same rule holds for set elements; values in a dictionary can be anything, including lists."',
        belowLevel4:
          'The player says "lists are not allowed" with no reason, or thinks the rule applies to values too.',
        followUps: [
          {
            when: "The player cannot say what would break.",
            ask: '"You store a list as a key, then append to the list. Where does a later lookup for the new list look?"',
          },
        ],
      },
    ],
  },

  drills: [
    {
      id: "totals-by-item",
      type: "trace",
      title: "Filling totals from orders",
      subskills: ["dict-entries"],
      prompt: [
        "Each order is a `(item, qty)` pair, and `for item, qty in orders` unpacks one pair per turn.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        orders = [("tea", 2), ("bun", 1), ("tea", 3), ("jam", 4), ("bun", 2)]
        totals = {}
        for item, qty in orders:
            totals[item] = totals.get(item, 0) + qty
        print(totals)
        print(len(totals), totals["tea"])
      `,
      checkpoints: [
        {
          question: "What is `totals` after the second turn of the loop?",
          answer: "`{'tea': 2, 'bun': 1}`: each of the first two turns adds a key.",
          check: {
            kind: "value",
            expr: "totals",
            expected: "{'tea': 2, 'bun': 1}",
            at: { line: 3, when: "loop_index(3) == 2" },
          },
        },
        {
          question: "What is `totals` after the third turn?",
          answer: "`{'tea': 5, 'bun': 1}`: 3 is added to the 2 already stored under tea.",
          check: {
            kind: "value",
            expr: "totals",
            expected: "{'tea': 5, 'bun': 1}",
            at: { line: 3, when: "loop_index(3) == 3" },
          },
        },
        {
          question: "On each turn, before line 4 runs, is `item` already a key?",
          answer: "No, no, yes, no, yes. Turns 1, 2 and 4 add a key; turns 3 and 5 update one.",
          format: "Yes or no for each turn, in order",
          check: {
            kind: "value",
            expr: "item in totals",
            expected: "[False, False, True, False, True]",
            at: { line: 4, hit: "all" },
          },
        },
        {
          question: "On the third turn, what does `totals.get(item, 0)` give?",
          answer: "`2`: tea is already stored with 2, so the default is not used.",
          check: {
            kind: "value",
            expr: "totals.get(item, 0)",
            expected: "2",
            at: { line: 4, hit: 3 },
          },
        },
        {
          question: "What is printed?",
          answer:
            "`{'tea': 5, 'bun': 3, 'jam': 4}`, then `3 5`. The keys keep the order they were first added in.",
          check: { kind: "stdout", expected: "{'tea': 5, 'bun': 3, 'jam': 4}\n3 5\n" },
        },
        {
          question:
            "If line 4 were `totals[item] = totals[item] + qty`, what would happen, and on which turn?",
          answer:
            '`KeyError`, on the first turn: `totals["tea"]` is read before any tea has been stored.',
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "set-sizes",
      type: "predict",
      title: "How big is the set?",
      subskills: ["set-or-dict"],
      prompt: ["Give the output without running the code."],
      program: py`
        codes = [4, 1, 4, 4, 9, 1]
        seen = set(codes)
        print(len(codes), len(seen))
        words = "to be or not to be".split()
        print(len(set(words)))
        print(len(set("mississippi")))
        empty = {}
        print(type(empty).__name__, len(set()))
      `,
      expected: { kind: "prints", stdout: "6 3\n4\n4\ndict 0\n" },
      explanation: [
        "A set keeps one of each value, so six codes give three: 4, 1 and 9.",
        "`set` of a string takes its characters: m, i, s and p.",
        "`{}` is an empty dictionary. An empty set has no literal of its own and is written `set()`.",
      ],
      followUps: [
        {
          question: 'Line 1 becomes `codes = [4, 1, 4, 4, 9, 1, "4"]`. What is printed now?',
          line: 1,
          replacement: 'codes = [4, 1, 4, 4, 9, 1, "4"]',
          expected: { kind: "prints", stdout: "7 4\n4\n4\ndict 0\n" },
        },
      ],
    },
    {
      id: "get-and-del",
      type: "predict",
      title: "get, del and in on stock",
      subskills: ["dict-entries", "iterate"],
      prompt: ["Give the output without running the code."],
      program: py`
        stock = {"apple": 5, "pear": 0}
        print(stock.get("plum"))
        print(stock.get("plum", 0) + stock["pear"])
        stock["plum"] = 3
        stock["apple"] = stock["apple"] - 2
        del stock["pear"]
        print(stock)
        print("plum" in stock, 3 in stock)
        print(stock["pear"])
      `,
      expected: {
        kind: "raises",
        exception: "KeyError",
        stdout: "None\n0\n{'apple': 3, 'plum': 3}\nTrue False\n",
      },
      explanation: [
        "`get` with no default gives `None` for a missing key, and adds nothing.",
        "Line 4 adds a key and line 5 replaces a value. Line 6 removes pear, so line 9 raises `KeyError`.",
        "`in` tests keys only: 3 is a value here, not a key.",
      ],
      followUps: [
        {
          question: 'Line 9 becomes `print(stock.get("pear", "gone"))`. What is printed now?',
          line: 9,
          replacement: 'print(stock.get("pear", "gone"))',
          expected: {
            kind: "prints",
            stdout: "None\n0\n{'apple': 3, 'plum': 3}\nTrue False\ngone\n",
          },
        },
      ],
    },
    {
      id: "three-loops",
      type: "trace",
      title: "Keys, values and items of temps",
      subskills: ["iterate"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        temps = {"Mon": 14, "Tue": 19, "Wed": 11, "Thu": 19}
        warm = []
        for day in temps:
            if temps[day] > 13:
                warm.append(day)
        total = 0
        for t in temps.values():
            total += t
        top = None
        for day, t in temps.items():
            if top is None or t > temps[top]:
                top = day
        print(warm, total, top)
      `,
      checkpoints: [
        {
          question: "What is `day` on each turn of the first loop?",
          answer: "`Mon`, `Tue`, `Wed` and `Thu`: the keys, in the order they were added.",
          check: {
            kind: "value",
            expr: "day",
            expected: "['Mon', 'Tue', 'Wed', 'Thu']",
            at: { line: 4, hit: "all" },
          },
        },
        {
          question: "What does the second loop add up to?",
          answer: "The values only: 14 + 19 + 11 + 19, which is 63.",
          check: { kind: "value", expr: "total", expected: "63", at: { line: 9 } },
        },
        {
          question: "How many times does line 12 run?",
          answer:
            "Twice: for Mon, when `top` is still `None`, and for Tue. Thu's 19 is not more than Tue's 19.",
          check: { kind: "runs", line: 12, expected: 2 },
        },
        {
          question: "What is printed?",
          answer: "`['Mon', 'Tue', 'Thu'] 63 Tue`",
          check: { kind: "stdout", expected: "['Mon', 'Tue', 'Thu'] 63 Tue\n" },
        },
        {
          question: "If line 11 used `>=` instead of `>`, what would `top` be?",
          answer: "`Thu`. A tie now replaces the earlier day, and Thu comes last.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "seen-and-first-slot",
      type: "trace",
      title: "A set and a dictionary side by side",
      subskills: ["set-or-dict"],
      prompt: [
        "A booking page logs each visitor's name per time slot. The program counts return visits and records the slot of each visitor's first visit.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        visits = ["ana", "raj", "ana", "lee", "raj", "ana"]
        seen = set()
        first_slot = {}
        repeats = 0
        for slot in range(len(visits)):
            name = visits[slot]
            if name in seen:
                repeats += 1
            else:
                seen.add(name)
                first_slot[name] = slot
        print(repeats, len(seen), first_slot)
      `,
      checkpoints: [
        {
          question: "What is in `seen` when `slot` is 3, before the test on line 7?",
          answer: "`{'ana', 'raj'}`",
          check: {
            kind: "value",
            expr: "seen",
            expected: "{'ana', 'raj'}",
            at: { line: 7, when: "slot == 3" },
          },
        },
        {
          question: "How many times does line 8 run?",
          answer: "Three: the second ana, the second raj and the third ana.",
          check: { kind: "runs", line: 8, expected: 3 },
        },
        {
          question: "What is printed?",
          answer: "`3 3 {'ana': 0, 'raj': 1, 'lee': 3}`",
          check: { kind: "stdout", expected: "3 3 {'ana': 0, 'raj': 1, 'lee': 3}\n" },
        },
        {
          question:
            "For one name, what can you find out from `seen`, and what can you find out from `first_slot`?",
          answer:
            "From `seen`, whether the name has come before: yes or no. From `first_slot`, what goes with the name: the slot of its first visit.",
          check: { kind: "judged" },
        },
        {
          question: "Could the program drop `seen` and still print the same thing? Why?",
          answer:
            "Yes. Every name added to `seen` is also made a key of `first_slot`, so `name in first_slot` gives the same answer, and `len(first_slot)` the same count.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "list-as-key",
      type: "predict",
      title: "Shifts on a rota",
      subskills: ["immutable-keys"],
      prompt: ["Give the output without running the code."],
      program: py`
        shifts = {}
        shifts["Mon"] = ["Ana", "Bo"]
        shifts["Mon"].append("Cy")
        print(len(shifts), shifts["Mon"])
        shifts[("Tue", 2)] = ["Di"]
        print(("Tue", 2) in shifts)
        shifts[("Wed", [1, 2])] = ["Ed"]
        print(len(shifts))
      `,
      expected: {
        kind: "raises",
        exception: "TypeError",
        stdout: "1 ['Ana', 'Bo', 'Cy']\nTrue\n",
      },
      explanation: [
        "The rule is about keys, not values: a value can be a list, and appending to it changes nothing about where the entry is filed.",
        "A tuple of a string and a number cannot change, so it is a valid key, and an equal tuple finds it.",
        "The tuple on line 7 holds a list. The list could still change, so the tuple cannot be a key, and the line raises `TypeError`.",
      ],
      followUps: [
        {
          question: 'Line 7 becomes `shifts[("Wed", (1, 2))] = ["Ed"]`. What is printed now?',
          line: 7,
          replacement: 'shifts[("Wed", (1, 2))] = ["Ed"]',
          expected: { kind: "prints", stdout: "1 ['Ana', 'Bo', 'Cy']\nTrue\n3\n" },
        },
      ],
    },
    {
      id: "frozen-copy",
      type: "trace",
      title: "Storing a path that keeps changing",
      subskills: ["immutable-keys"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        path = [1, 2]
        visited = set()
        visited.add(tuple(path))
        path.append(3)
        visited.add(tuple(path))
        path.pop()
        print(len(visited), tuple(path) in visited, (1, 2, 3) in visited)
      `,
      checkpoints: [
        {
          question: "What is `visited` after line 3?",
          answer: "`{(1, 2)}`",
          check: { kind: "value", expr: "visited", expected: "{(1, 2)}", at: { line: 4 } },
        },
        {
          question: "What is `visited` after line 5?",
          answer: "`{(1, 2), (1, 2, 3)}`. The first tuple did not change when `path` grew.",
          check: {
            kind: "value",
            expr: "visited",
            expected: "{(1, 2), (1, 2, 3)}",
            at: { line: 6 },
          },
        },
        {
          question: "What is printed?",
          answer: "`2 True True`",
          check: { kind: "stdout", expected: "2 True True\n" },
        },
        {
          question: "If line 4 were deleted, what would line 7 print?",
          answer:
            "`1 False False`. Lines 3 and 5 would add equal tuples, which count once, and after the `pop` the path is `[1]`, which was never stored.",
          check: { kind: "judged" },
        },
        {
          question:
            "Suppose a set could hold the list itself, and line 3 were `visited.add(path)`. After line 4, why could a lookup for `[1, 2, 3]` fail to find it?",
          answer:
            "The set filed the list by its value, `[1, 2]`, when it was added. Appending changed the value but not where it was filed, so a lookup for `[1, 2, 3]` would look somewhere else.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "invert",
      type: "implement",
      title: "invert(d)",
      subskills: ["dict-entries", "iterate"],
      prompt: [
        "A school stores a dictionary from each pupil's name to their locker number. Every locker number is different, and the caretaker needs the opposite lookup.",
        "Write `invert(d)`, which returns a new dictionary from each value of `d` to its key, and leaves `d` unchanged.",
      ],
      starter: py`
        def invert(d):
            pass
      `,
      tests: [
        { call: 'invert({"ana": 17, "bo": 4})', expected: "{17: 'ana', 4: 'bo'}" },
        { call: "invert({})", expected: "{}" },
        { call: 'invert({"x": "y", "y": "z"})', expected: "{'y': 'x', 'z': 'y'}" },
        {
          setup: 'd = {"cy": 8, "di": 2}\nout = invert(d)',
          call: "d == {'cy': 8, 'di': 2} and out == {8: 'cy', 2: 'di'}",
          expected: "True",
        },
        { setup: "d = {}", call: "invert(d) is not d", expected: "True" },
      ],
      reference: py`
        def invert(d):
            out = {}
            for key, value in d.items():
                out[value] = key
            return out
      `,
      alsoAccepted: [
        py`
          def invert(d):
              out = {}
              for key in d:
                  out[d[key]] = key
              return out
        `,
      ],
      wrong: [
        {
          why: "Copies each entry the same way round, so it returns a copy of `d`, not its inverse.",
          code: py`
            def invert(d):
                out = {}
                for key, value in d.items():
                    out[key] = value
                return out
          `,
        },
        {
          why: "Starts a new dictionary inside the loop, so only the last entry survives.",
          code: py`
            def invert(d):
                for key, value in d.items():
                    out = {}
                    out[value] = key
                return out
          `,
        },
        {
          why: "Returns a list of swapped pairs, not a dictionary.",
          code: py`
            def invert(d):
                out = []
                for key, value in d.items():
                    out.append((value, key))
                return out
          `,
        },
        {
          why: "Changes `d` itself while looping over it, which Python refuses with `RuntimeError`.",
          code: py`
            def invert(d):
                for key in d:
                    d[d[key]] = key
                return d
          `,
        },
      ],
    },
    {
      id: "current-prices",
      type: "implement",
      title: "current_prices(changes)",
      subskills: ["dict-entries"],
      prompt: [
        "A market stall logs price changes as `(item, price)` pairs, oldest first. A price of `None` means the item was taken off sale, and an item can come back later with a new price.",
        "Write `current_prices(changes)`, which returns a dictionary of the items on sale now, each with its latest price. Taking off an item that is not on sale changes nothing.",
      ],
      starter: py`
        def current_prices(changes):
            pass
      `,
      tests: [
        {
          call: 'current_prices([("fig", 3), ("kiwi", 2), ("fig", 4)])',
          expected: "{'fig': 4, 'kiwi': 2}",
        },
        { call: 'current_prices([("fig", 3), ("fig", None)])', expected: "{}" },
        { call: 'current_prices([("fig", None)])', expected: "{}" },
        { call: "current_prices([])", expected: "{}" },
        {
          call: 'current_prices([("lime", 1), ("lime", None), ("lime", 5)])',
          expected: "{'lime': 5}",
        },
      ],
      reference: py`
        def current_prices(changes):
            prices = {}
            for item, price in changes:
                if price is None:
                    if item in prices:
                        del prices[item]
                else:
                    prices[item] = price
            return prices
      `,
      alsoAccepted: [
        py`
          def current_prices(changes):
              prices = {}
              for item, price in changes:
                  if price is None:
                      prices.pop(item, None)
                  else:
                      prices[item] = price
              return prices
        `,
      ],
      wrong: [
        {
          why: "Deletes without checking, so taking off an item that was never priced raises `KeyError`.",
          code: py`
            def current_prices(changes):
                prices = {}
                for item, price in changes:
                    if price is None:
                        del prices[item]
                    else:
                        prices[item] = price
                return prices
          `,
        },
        {
          why: "Stores `None` as a price, so a withdrawn item stays in the dictionary.",
          code: py`
            def current_prices(changes):
                prices = {}
                for item, price in changes:
                    prices[item] = price
                return prices
          `,
        },
        {
          why: "Adds an item only when it is new, so a later price never replaces the first one.",
          code: py`
            def current_prices(changes):
                prices = {}
                for item, price in changes:
                    if price is None:
                        if item in prices:
                            del prices[item]
                    elif item not in prices:
                        prices[item] = price
                return prices
          `,
        },
      ],
    },
    {
      id: "cinema-seats",
      type: "scenario",
      title: "Who booked which seat",
      subskills: ["set-or-dict", "immutable-keys"],
      prompt: [
        'A cinema has a list of bookings, each a `(row, seat, name)` tuple such as `("C", 4, "Ana")`. No seat is booked twice, but one person may book several seats.',
        'Write `seat_plan(bookings)`, which returns a `plan` that ushers use to find who booked a seat. They give the row and the seat number in one lookup: `plan["C", 4]` is the name for seat 4 in row C.',
        "`len(plan)` is the number of seats booked, so it is 0 when there are no bookings.",
      ],
      starter: py`
        def seat_plan(bookings):
            pass
      `,
      tests: [
        {
          setup: 'plan = seat_plan([("C", 4, "Ana"), ("A", 11, "Raj"), ("C", 5, "Ana")])',
          call: '(plan["C", 4], plan["A", 11], plan["C", 5], len(plan))',
          expected: "('Ana', 'Raj', 'Ana', 3)",
        },
        {
          setup: 'plan = seat_plan([("A", 1, "Lee"), ("B", 1, "Kim"), ("A", 2, "Kim")])',
          call: '(plan["A", 1], plan["B", 1], plan["A", 2], len(plan))',
          expected: "('Lee', 'Kim', 'Kim', 3)",
        },
        { call: "len(seat_plan([]))", expected: "0" },
      ],
      reference: py`
        def seat_plan(bookings):
            plan = {}
            for row, seat, name in bookings:
                plan[(row, seat)] = name
            return plan
      `,
      alsoAccepted: [
        py`
          def seat_plan(bookings):
              plan = {}
              for booking in bookings:
                  plan[booking[:2]] = booking[2]
              return plan
        `,
        py`
          def seat_plan(bookings):
              plan = {}
              for i in range(len(bookings)):
                  row, seat, name = bookings[i]
                  place = row, seat
                  plan[place] = name
              return plan
        `,
      ],
      wrong: [
        {
          why: "Uses a list of the row and seat as the key, which raises `TypeError`: a list can change, so it cannot be a key.",
          code: py`
            def seat_plan(bookings):
                plan = {}
                for row, seat, name in bookings:
                    plan[[row, seat]] = name
                return plan
          `,
        },
        {
          why: "Uses the row alone as the key, so each booking in a row replaces the one before it.",
          code: py`
            def seat_plan(bookings):
                plan = {}
                for row, seat, name in bookings:
                    plan[row] = name
                return plan
          `,
        },
        {
          why: "Maps each name to a seat, the wrong way round: seats cannot be looked up, and someone with two seats keeps only one.",
          code: py`
            def seat_plan(bookings):
                plan = {}
                for row, seat, name in bookings:
                    plan[name] = (row, seat)
                return plan
          `,
        },
        {
          why: "Returns a list of the bookings, which can be read only by position, not by row and seat.",
          code: py`
            def seat_plan(bookings):
                plan = []
                for row, seat, name in bookings:
                    plan.append((row, seat, name))
                return plan
          `,
        },
      ],
    },
    {
      id: "both-nights",
      type: "scenario",
      title: "The same crowd on both nights",
      subskills: ["set-or-dict"],
      prompt: [
        "A club scans a member's name each time they come in, so a member who goes out and comes back is scanned again. `friday` and `saturday` are lists of the names scanned on each night.",
        "Write `same_crowd(friday, saturday)`, which returns True when exactly the same members came on both nights, and False when anyone came on only one of them. The order of the scans and how many times someone was scanned make no difference. Two empty lists give True.",
      ],
      starter: py`
        def same_crowd(friday, saturday):
            pass
      `,
      tests: [
        { call: 'same_crowd(["ana", "raj"], ["raj", "ana"])', expected: "True" },
        { call: 'same_crowd(["ana", "raj", "ana"], ["raj", "ana"])', expected: "True" },
        { call: 'same_crowd(["ana", "ana", "raj"], ["ana", "raj", "raj"])', expected: "True" },
        { call: 'same_crowd(["ana", "raj"], ["ana", "raj", "lee"])', expected: "False" },
        { call: 'same_crowd(["ana", "raj", "lee"], ["ana", "raj"])', expected: "False" },
        { call: 'same_crowd(["ana", "raj"], ["ana", "lee"])', expected: "False" },
        { call: 'same_crowd([], ["ana"])', expected: "False" },
        { call: "same_crowd([], [])", expected: "True" },
      ],
      reference: py`
        def same_crowd(friday, saturday):
            return set(friday) == set(saturday)
      `,
      alsoAccepted: [
        py`
          def same_crowd(friday, saturday):
              for name in friday:
                  if name not in saturday:
                      return False
              for name in saturday:
                  if name not in friday:
                      return False
              return True
        `,
        py`
          def same_crowd(friday, saturday):
              came_friday = {}
              for name in friday:
                  came_friday[name] = True
              came_saturday = {}
              for name in saturday:
                  came_saturday[name] = True
              return came_friday == came_saturday
        `,
      ],
      wrong: [
        {
          why: "Compares the two lists, so a different order or a second scan makes them unequal.",
          code: py`
            def same_crowd(friday, saturday):
                return friday == saturday
          `,
        },
        {
          why: "Sorts the lists first, which settles the order but keeps the repeats, so a second scan still makes them unequal.",
          code: py`
            def same_crowd(friday, saturday):
                return sorted(friday) == sorted(saturday)
          `,
        },
        {
          why: "Compares how many different members came, not who they were, so ana and raj match ana and lee.",
          code: py`
            def same_crowd(friday, saturday):
                return len(set(friday)) == len(set(saturday))
          `,
        },
        {
          why: "Checks only that Friday's members came on Saturday, so someone who came on Saturday alone is missed.",
          code: py`
            def same_crowd(friday, saturday):
                for name in friday:
                    if name not in saturday:
                        return False
                return True
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "input", type: "sequence" },
      { id: "table", type: "mapping" },
    ],
    programs: [
      {
        id: "last-seat",
        code: py`
          def last_seat(arrivals):
              seat_of = {}
              for i in range(len(arrivals)):
                  seat_of[arrivals[i]] = i
              return seat_of
        `,
        bind: [
          {
            type: "sequence",
            arrays: [{ expr: "arrivals", pointers: [{ name: "i", expr: "loop_index(3)" }] }],
          },
          { type: "mapping", tables: [{ kind: "dict", expr: "seat_of" }] },
        ],
      },
      {
        id: "distinct-rooms",
        code: py`
          def distinct_rooms(bookings):
              rooms = set()
              for r in bookings:
                  rooms.add(r)
              return len(rooms)
        `,
        bind: [
          {
            type: "sequence",
            arrays: [{ expr: "bookings", pointers: [{ name: "r", expr: "loop_index(3)" }] }],
          },
          { type: "mapping", tables: [{ kind: "set", expr: "rooms" }] },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'arrivals = ["Ola", "Kim", "Ola", "Ben"]',
        program: "last-seat",
        call: 'last_seat(["Ola", "Kim", "Ola", "Ben"])',
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start with an empty dictionary.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ola", "Kim", "Ola", "Ben"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 0: Ola arrives.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ola", "Kim", "Ola", "Ben"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Ola is a new key, so add the row Ola: 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ola", "Kim", "Ola", "Ben"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [["Ola", 0]],
                    highlight: ["Ola"],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 1: Kim arrives.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ola", "Kim", "Ola", "Ben"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [["Ola", 0]],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Kim is new too: add Kim: 1.",
            ask: {
              kind: "choice",
              prompt: "Does this step add a row or update one?",
              options: ["Add", "Update"],
              answer: "Add",
              check: {
                expr: "len(seat_of)",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ola", "Kim", "Ola", "Ben"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ola", 0],
                      ["Kim", 1],
                    ],
                    highlight: ["Kim"],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 2: Ola arrives again.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ola", "Kim", "Ola", "Ben"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ola", 0],
                      ["Kim", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Ola is already a key, so its value is replaced: Ola: 2. No row is added.",
            ask: {
              kind: "choice",
              prompt: "Does this step add a row or update one?",
              options: ["Add", "Update"],
              answer: "Update",
              check: {
                expr: "len(seat_of)",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ola", "Kim", "Ola", "Ben"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ola", 2],
                      ["Kim", 1],
                    ],
                    highlight: ["Ola"],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 3: Ben arrives.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ola", "Kim", "Ola", "Ben"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ola", 2],
                      ["Kim", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Add Ben: 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ola", "Kim", "Ola", "Ben"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ola", 2],
                      ["Kim", 1],
                      ["Ben", 3],
                    ],
                    highlight: ["Ben"],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "The loop has run out.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ola", "Kim", "Ola", "Ben"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ola", 2],
                      ["Kim", 1],
                      ["Ben", 3],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Return the dictionary: three rows for four arrivals.",
            returns: [
              ["Ola", 2],
              ["Kim", 1],
              ["Ben", 3],
            ],
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ola", "Kim", "Ola", "Ben"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ola", 2],
                      ["Kim", 1],
                      ["Ben", 3],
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
        label: "bookings = [12, 7, 12, 3, 7]",
        program: "distinct-rooms",
        call: "distinct_rooms([12, 7, 12, 3, 7])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start with an empty set. `{}` would have made a dictionary.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take 12.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Add 12.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [12],
                    highlight: [12],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take 7.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [12],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Add 7.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [12, 7],
                    highlight: [7],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take 12 again.",
            ask: {
              kind: "choice",
              prompt: "Will the set grow on this turn?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "r in rooms",
                expected: "True",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [12, 7],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Adding 12 again changes nothing: a set holds each value once.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [12, 7],
                    highlight: [12],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: 3,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [12, 7],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Add 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: 3,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [12, 7, 3],
                    highlight: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Take 7 again.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: 4,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [12, 7, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "7 is already in the set, so nothing changes.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: 4,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [12, 7, 3],
                    highlight: [7],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "The loop has run out.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [12, 7, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Return 3: five bookings, three different rooms.",
            ask: {
              kind: "value",
              prompt: "What does the call return?",
              answer: "3",
              check: {
                expr: "len(rooms)",
                expected: "3",
              },
            },
            returns: 3,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "bookings",
                    cells: [12, 7, 12, 3, 7],
                    pointers: [
                      {
                        name: "r",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "set",
                    name: "rooms",
                    items: [12, 7, 3],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: 'arrivals = ["Ada", "Bo", "Bo", "Ada"]',
        program: "last-seat",
        call: 'last_seat(["Ada", "Bo", "Bo", "Ada"])',
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start with an empty dictionary.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ada", "Bo", "Bo", "Ada"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 0: Ada arrives.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ada", "Bo", "Bo", "Ada"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Add Ada: 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ada", "Bo", "Bo", "Ada"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [["Ada", 0]],
                    highlight: ["Ada"],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 1: Bo arrives.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ada", "Bo", "Bo", "Ada"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [["Ada", 0]],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Add Bo: 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ada", "Bo", "Bo", "Ada"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ada", 0],
                      ["Bo", 1],
                    ],
                    highlight: ["Bo"],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 2: Bo arrives again.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ada", "Bo", "Bo", "Ada"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ada", 0],
                      ["Bo", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Bo is already a key: update it to 2. The row stays where it was.",
            ask: {
              kind: "value",
              prompt: 'What is `seat_of["Bo"]` now?',
              answer: "2",
              check: {
                expr: 'seat_of["Bo"]',
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ada", "Bo", "Bo", "Ada"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ada", 0],
                      ["Bo", 2],
                    ],
                    highlight: ["Bo"],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 3: Ada arrives again.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ada", "Bo", "Bo", "Ada"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ada", 0],
                      ["Bo", 2],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption:
              "Update Ada to 3. Ada keeps first place, because an update does not move a key.",
            ask: {
              kind: "choice",
              prompt: "Which key comes first in the dictionary now?",
              options: ["Ada", "Bo"],
              answer: "Ada",
              check: {
                expr: "list(seat_of)[0]",
                expected: "'Ada'",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ada", "Bo", "Bo", "Ada"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ada", 3],
                      ["Bo", 2],
                    ],
                    highlight: ["Ada"],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "The loop has run out.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ada", "Bo", "Bo", "Ada"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ada", 3],
                      ["Bo", 2],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Return two rows: an update never adds one.",
            returns: [
              ["Ada", 3],
              ["Bo", 2],
            ],
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "arrivals",
                    cells: ["Ada", "Bo", "Bo", "Ada"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seat_of",
                    entries: [
                      ["Ada", 3],
                      ["Bo", 2],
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
      id: "word-lengths",
      kind: "code",
      title: "word_lengths(words)",
      subskills: ["dict-entries"],
      statement: [
        "Several people type answers into a crossword helper, which needs to know how long each word is.",
        'Write `word_lengths(words)`, which returns a dictionary mapping each word to its length. The keys are in lower case, so `"Moon"` and `"moon"` are one entry. Hyphens stay in the key but are not letters, so they do not count: `"ice-cream"` has length 8. An empty string is not a word and is left out.',
        "`s.lower()` returns a copy of `s` in lower case.",
      ],
      starter: py`
        def word_lengths(words):
            pass
      `,
      tests: [
        { call: 'word_lengths(["sun", "Moon"])', expected: "{'sun': 3, 'moon': 4}" },
        { call: "word_lengths([])", expected: "{}" },
        { call: 'word_lengths(["Hi", "hi", "HI"])', expected: "{'hi': 2}" },
        {
          call: 'word_lengths(["ice-cream", "merry-go-round"])',
          expected: "{'ice-cream': 8, 'merry-go-round': 12}",
        },
        { call: 'word_lengths(["", "a"])', expected: "{'a': 1}" },
      ],
      reference: py`
        def word_lengths(words):
            lengths = {}
            for w in words:
                letters = 0
                for ch in w:
                    if ch != "-":
                        letters += 1
                if w != "":
                    lengths[w.lower()] = letters
            return lengths
      `,
      alsoAccepted: [
        py`
          def word_lengths(words):
              lengths = {}
              for w in words:
                  if w == "":
                      continue
                  lengths[w.lower()] = len("".join(w.split("-")))
              return lengths
        `,
      ],
      wrong: [
        {
          why: 'Takes `len` of the whole word, so the hyphen counts and `"ice-cream"` gets 9.',
          code: py`
            def word_lengths(words):
                lengths = {}
                for w in words:
                    if w != "":
                        lengths[w.lower()] = len(w)
                return lengths
          `,
        },
        {
          why: "Takes the hyphens out before storing the key, so the key is no longer the word.",
          code: py`
            def word_lengths(words):
                lengths = {}
                for w in words:
                    w = "".join(w.lower().split("-"))
                    if w != "":
                        lengths[w] = len(w)
                return lengths
          `,
        },
        {
          why: "Calls `w.lower()` on a line by itself and throws the result away, so the same word in capitals is a second entry.",
          code: py`
            def word_lengths(words):
                lengths = {}
                for w in words:
                    w.lower()
                    if w != "":
                        lengths[w] = len("".join(w.split("-")))
                return lengths
          `,
        },
        {
          why: "Maps each length to a word, the wrong way round, so words of equal length overwrite each other.",
          code: py`
            def word_lengths(words):
                lengths = {}
                for w in words:
                    if w != "":
                        lengths[len("".join(w.split("-")))] = w.lower()
                return lengths
          `,
        },
      ],
    },
    {
      id: "unique-in-order",
      kind: "code",
      title: "unique_in_order(items)",
      subskills: ["set-or-dict", "immutable-keys"],
      statement: [
        "A playlist may list the same song more than once.",
        "Write `unique_in_order(items)`, which returns a new list holding each item once, at the place it first appeared. Use a set to remember what you have already kept. Every item can go in a set.",
      ],
      starter: py`
        def unique_in_order(items):
            pass
      `,
      tests: [
        { call: "unique_in_order([4, 2, 4, 9, 2])", expected: "[4, 2, 9]" },
        { call: "unique_in_order([])", expected: "[]" },
        { call: 'unique_in_order(["b", "a", "b"])', expected: "['b', 'a']" },
        { call: "unique_in_order([(1, 2), (1, 2), (2, 1)])", expected: "[(1, 2), (2, 1)]" },
        { call: "unique_in_order([5, 5, 5])", expected: "[5]" },
      ],
      reference: py`
        def unique_in_order(items):
            kept = set()
            out = []
            for x in items:
                if x not in kept:
                    kept.add(x)
                    out.append(x)
            return out
      `,
      wrong: [
        {
          why: "Tests the set but never adds to it, so every item is kept, repeats included.",
          code: py`
            def unique_in_order(items):
                kept = set()
                out = []
                for x in items:
                    if x not in kept:
                        out.append(x)
                return out
          `,
        },
        {
          why: "Adds to the set before testing it, so every item is already there and nothing is kept.",
          code: py`
            def unique_in_order(items):
                kept = set()
                out = []
                for x in items:
                    kept.add(x)
                    if x not in kept:
                        out.append(x)
                return out
          `,
        },
        {
          why: "Returns the set itself, which has no order and never equals a list.",
          code: py`
            def unique_in_order(items):
                kept = set()
                for x in items:
                    kept.add(x)
                return kept
          `,
        },
      ],
    },
    {
      id: "lookup",
      kind: "code",
      title: "lookup(phonebook, name)",
      subskills: ["dict-entries"],
      statement: [
        "A phone book is a dictionary from each name to a list of that person's numbers, oldest first. Each number is stored as text, and a person's list may be empty.",
        'Write `lookup(phonebook, name)`, which returns the person\'s newest number, or `"unknown"` when the name is not in the book or has no numbers. It must not change the phone book.',
      ],
      starter: py`
        def lookup(phonebook, name):
            return phonebook[name][-1]
      `,
      tests: [
        { call: 'lookup({"Ada": ["0123", "0456"]}, "Ada")', expected: "'0456'" },
        { call: 'lookup({}, "Bo")', expected: "'unknown'" },
        { call: 'lookup({"Ada": ["0123"]}, "ada")', expected: "'unknown'" },
        { call: 'lookup({"Cy": []}, "Cy")', expected: "'unknown'" },
        {
          setup: 'book = {"Di": ["77", "88"]}\nlookup(book, "Di")\nlookup(book, "Ed")',
          call: "book",
          expected: "{'Di': ['77', '88']}",
        },
      ],
      reference: py`
        def lookup(phonebook, name):
            numbers = phonebook.get(name, [])
            if len(numbers) == 0:
                return "unknown"
            return numbers[-1]
      `,
      alsoAccepted: [
        py`
          def lookup(phonebook, name):
              if name in phonebook and phonebook[name] != []:
                  return phonebook[name][-1]
              return "unknown"
        `,
      ],
      wrong: [
        {
          why: "Checks only that the name is in the book, so a person with an empty list raises `IndexError`.",
          code: py`
            def lookup(phonebook, name):
                if name not in phonebook:
                    return "unknown"
                return phonebook[name][-1]
          `,
        },
        {
          why: 'Gives `get` the default `"unknown"` and then takes its last item, so a missing name gives `"n"`.',
          code: py`
            def lookup(phonebook, name):
                numbers = phonebook.get(name, "unknown")
                if len(numbers) == 0:
                    return "unknown"
                return numbers[-1]
          `,
        },
        {
          why: "Takes the newest number with `pop`, which removes it from the caller's phone book.",
          code: py`
            def lookup(phonebook, name):
                numbers = phonebook.get(name, [])
                if len(numbers) == 0:
                    return "unknown"
                return numbers.pop()
          `,
        },
        {
          why: "Stores an empty list for a missing name, which adds an entry to the caller's phone book.",
          code: py`
            def lookup(phonebook, name):
                if name not in phonebook:
                    phonebook[name] = []
                if len(phonebook[name]) == 0:
                    return "unknown"
                return phonebook[name][-1]
          `,
        },
      ],
    },
  ],

  defence: [
    '"Why a dictionary here and not a set, or the other way round?"',
    '"What does your code do when the key is missing, and which line decides that?"',
    '"Which of your keys could be a list by mistake, and what would Python do then?"',
    '"Your loop goes over the dictionary: does it see keys, values or pairs, and in what order?"',
  ],
} satisfies SubconceptInput;
