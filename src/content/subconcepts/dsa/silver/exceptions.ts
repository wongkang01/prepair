// DSA-S3.2 Exceptions: the second Silver 3 subconcept.
import { py, type SubconceptInput } from "../../../schema";

/** The stand-in camera the camera-import tests hand to `import_photos`. */
const CAMERA = py`
  class Camera:
      def __init__(self, photos, error):
          self.photos = photos
          self.error = error
          self.closed = False

      def read(self):
          if self.closed:
              raise RuntimeError("the camera is closed")
          if self.error is not None:
              raise self.error
          return self.photos

      def close(self):
          self.closed = True
`;

export default {
  id: "dsa.abstract-data-types.exceptions",
  code: "DSA-S3.2",
  track: "dsa",
  tier: "silver",
  subtier: 3,
  pattern: "Abstract Data Types",
  name: "Exceptions",
  summary:
    "Report a broken call by raising an exception with a clear message, follow it as it leaves frame after frame until a handler catches it by type, and use `else` and `finally` to say what runs on each path.",
  buildsOn: [
    "dsa.functions.reading-errors",
    "dsa.object-oriented-programming.inheritance-and-overriding",
    "dsa.abstract-data-types.stack-and-queue-adts",
  ],
  followedBy: ["dsa.stacks.stack-matching"],

  triggers: ["should fail with", "handle the case where", "clean up even if", "invalid input"],

  primer: {
    body: [
      {
        kind: "text",
        text: '`raise` stops the current function at once and hands an exception object to whoever called it. Pick the built-in class that names the fault, such as `TypeError` for the wrong kind of value or `ValueError` for the right kind with a bad value, and give it a message a caller can act on: `raise ValueError("speed must be positive, got -3")`.',
      },
      {
        kind: "text",
        text: "A raised exception leaves the function, then the function that called it, and so on, skipping the rest of every line it passes, until it reaches a `try` with a matching `except`. If none matches, the program stops and prints a traceback.",
      },
      {
        kind: "text",
        text: "In a `try` statement, `except` runs only when the `try` block raised a matching exception. `else` runs only when it raised nothing. `finally` runs last on every path: after a normal finish, after a handled exception, and even when an exception or a `return` is leaving the function.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          class FareError(Exception):
              pass


          try:
              raise FareError("no fare for zone 9")
          except FareError as e:
              print("caught:", e)
        `,
      },
      {
        kind: "text",
        text: "A custom exception is a class that inherits from `Exception`. An `except` clause catches its own class and every subclass of it, and Python tries the clauses from top to bottom.",
      },
    ],
    links: [
      {
        title: "Python tutorial: Errors and Exceptions",
        url: "https://docs.python.org/3/tutorial/errors.html",
        note: "the sections on handling, raising and user-defined exceptions, and clean-up actions",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "raise-builtin",
        title: "Raise with a message",
        statement: "Raise a built-in exception with a useful message.",
        opening:
          '"A function takes a discount percentage and is called with 140. What should it do, and what should the message say?"',
        level4:
          "\"It should raise `ValueError`, because the argument is the right type but outside the allowed range, with a message that names the rule and the value it got, such as `discount must be 0 to 100, got 140`. If it were given the text `'ten'`, `TypeError` would be the better class. I check before I change anything, so a failed call leaves the object as it was. Returning `None` or `-1` instead would let the bad value travel on silently, and the caller would fail later, far from the cause. The check is one comparison, so it costs nothing next to the work. The edge cases are 0 and 100, which are allowed.\"",
        belowLevel4:
          "The player prints an error and carries on, returns a sentinel such as `-1`, or raises a bare `Exception` with no message.",
        followUps: [
          {
            when: "The player returns `-1` instead of raising.",
            ask: '"The caller adds your result to a running total and forgets to check it. What goes wrong, and where does the error show up?"',
          },
        ],
      },
      {
        id: "try-flow",
        title: "try, except, else, finally",
        statement: "Trace control flow through `try`, `except`, `else` and `finally`.",
        opening:
          '"In `try: a()`, `except KeyError: b()`, `else: c()`, `finally: d()`, the call `a()` raises `KeyError`. Which calls run, in what order? And what if `b()` raises as well?"',
        level4:
          '"`a` stops partway, then `b` runs because the exception matches, then `d`. `c` never runs, because `else` is only for a `try` block that raised nothing. If `b` raises too, `d` still runs, and then the new exception leaves the statement, because a handler is not protected by its own `try`. If `a` had raised `ValueError` instead, no clause would match: `d` would run and the `ValueError` would carry on to the caller. Code that can fail goes in the `try` block, and code that should only run on success goes in `else`, so its own errors are not mistaken for the ones I meant to catch."',
        belowLevel4:
          "The player thinks `else` runs after the handler, or that `finally` is skipped when there is a `return` or an unhandled exception.",
        followUps: [
          {
            when: "The player says `finally` is skipped by a `return` in `except`.",
            ask: '"The `except` block ends with `return -1`. Is anything printed by a `print` in `finally`? When?"',
          },
        ],
      },
      {
        id: "unwinding",
        title: "Unwinding frames",
        statement: "Predict how an uncaught exception unwinds through several frames and classes.",
        opening:
          '"`main` calls `sync`, `sync` calls `Remote.fetch`, and `fetch` raises `TimeoutError`. Only `main` has an `except TimeoutError`. Which lines after each call still run?"',
        level4:
          '"None of them in `fetch`, `sync` or the rest of the `try` block in `main`. The exception ends `fetch` at the `raise`, then ends `sync` at the line that called `fetch`, so nothing after that call in `sync` runs, and nothing is assigned. In `main` the rest of the `try` block is skipped and the `except` block runs, and then `main` carries on after the whole statement. Only a `finally` on the way would run as its frame is left. The traceback would list the three frames, outermost first. With three frames the exception passes three call lines; a deeper chain just has more."',
        belowLevel4:
          "The player expects the lines after the failing call in a middle frame to run, or thinks a handler in a caller resumes the code that raised.",
        followUps: [
          {
            when: "The player says `sync` carries on after `fetch` fails.",
            ask: '"Which line in `sync` was running when the exception arrived, and what would its left-hand side be assigned?"',
          },
        ],
      },
      {
        id: "custom",
        title: "Custom exceptions",
        statement: "Define a custom exception class and catch it by type.",
        opening:
          '"Your parking app needs an error for an expired ticket. How do you define it, and how does a caller catch that error but let every other one through?"',
        level4:
          "\"`class TicketExpired(Exception): pass`, and I raise `TicketExpired('ticket 88 ran out at 14:05')` where the expiry is found. The caller writes `except TicketExpired`, which catches that class and its subclasses and nothing else, so a `TypeError` from a bug still surfaces. If I want several errors to share one handler, I give them a common parent such as `ParkingError` and catch that. When clauses are stacked, the more specific class goes first, because Python takes the first clause that matches. A bare `except:` or `except Exception` would also swallow real bugs.\"",
        belowLevel4:
          "The player catches everything with `except Exception`, or puts a parent class above its subclass and expects the subclass clause to run.",
      },
    ],
  },

  drills: [
    {
      id: "lend",
      type: "trace",
      title: "A loan that fails two calls deep",
      subskills: ["unwinding"],
      prompt: [
        "`run` calls `Desk.lend`, which calls `Shelf.take`. Only `run` has a handler. `titles.remove(x)` deletes the first `x` from the list.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:multi-class",
      program: py`
        class Shelf:
            def __init__(self, titles):
                self.titles = titles

            def take(self, title):
                if title not in self.titles:
                    raise ValueError("no copy of " + title)
                self.titles.remove(title)
                return title


        class Desk:
            def __init__(self, shelf):
                self.shelf = shelf
                self.log = []

            def lend(self, title):
                self.log.append("ask " + title)
                book = self.shelf.take(title)
                self.log.append("lent " + book)
                return book


        def run(desk, wanted):
            lent = []
            for title in wanted:
                try:
                    lent.append(desk.lend(title))
                except ValueError as err:
                    lent.append(str(err))
            return lent


        desk = Desk(Shelf(["Emma", "Dune", "Ulysses"]))
        print(run(desk, ["Dune", "Kim", "Dune", "Emma"]))
        print(desk.log)
      `,
      checkpoints: [
        {
          question:
            "Which frames are active, outermost first, when the first `raise` runs? Give the function names, separated by commas, starting with `module`.",
          answer: "The module, `run`, `lend` and `take`.",
          check: {
            kind: "value",
            expr: "call_stack()",
            expected: "['<module>', 'run', 'lend', 'take']",
            at: { line: 7, hit: 1 },
          },
        },
        {
          question: 'How many times does line 20, `self.log.append("lent " + book)`, run?',
          answer:
            "Twice, for the first Dune and for Emma. When `take` raises, the rest of `lend` is skipped.",
          check: { kind: "runs", line: 20, expected: 2 },
        },
        {
          question: "What is in `desk.log` when the handler for Kim runs?",
          answer:
            "`['ask Dune', 'lent Dune', 'ask Kim']`: `lend` wrote its first line for Kim, then lost control to the exception.",
          check: {
            kind: "value",
            expr: "desk.log",
            expected: "['ask Dune', 'lent Dune', 'ask Kim']",
            at: { line: 30, hit: 1 },
          },
        },
        {
          question: "What is printed?",
          answer:
            "`['Dune', 'no copy of Kim', 'no copy of Dune', 'Emma']`, then `['ask Dune', 'lent Dune', 'ask Kim', 'ask Dune', 'ask Emma', 'lent Emma']`.",
          check: {
            kind: "stdout",
            expected:
              "['Dune', 'no copy of Kim', 'no copy of Dune', 'Emma']\n['ask Dune', 'lent Dune', 'ask Kim', 'ask Dune', 'ask Emma', 'lent Emma']\n",
          },
        },
        {
          question: "What is left in `desk.shelf.titles` at the end?",
          answer:
            "`['Ulysses']`. The first loan removed the only copy of Dune, so the second `take` finds none and raises.",
          check: {
            kind: "value",
            expr: "desk.shelf.titles",
            expected: "['Ulysses']",
            accept: ["'Ulysses'"],
          },
        },
        {
          question: "If the `try` and `except` were removed from `run`, what would be printed?",
          answer:
            "Nothing. The `ValueError` for Kim would leave `take`, `lend`, `run` and the module, and the program would stop before either `print` finished.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "which-blocks",
      type: "predict",
      title: "Which of except, else and finally run",
      subskills: ["try-flow"],
      prompt: ["Give the output without running the code."],
      program: py`
        def check(x):
            try:
                n = int(x)
            except ValueError:
                print("bad", x)
                return -1
            else:
                print("ok", n)
            finally:
                print("done")
            return n * 2


        print(check("7"))
        print(check("q"))
      `,
      expected: { kind: "prints", stdout: "ok 7\ndone\n14\nbad q\ndone\n-1\n" },
      explanation: [
        '`int("7")` works, so `else` runs, then `finally`, then the last line returns 14.',
        '`int("q")` raises `ValueError`, so `except` runs and starts to return -1. `finally` still runs before the function hands back -1.',
      ],
      followUps: [
        {
          question: "Line 4 becomes `except TypeError:`. What happens now?",
          line: 4,
          replacement: "except TypeError:",
          expected: { kind: "raises", exception: "ValueError", stdout: "ok 7\ndone\n14\ndone\n" },
        },
      ],
    },
    {
      id: "else-unprotected",
      type: "predict",
      title: "An error raised in else",
      subskills: ["try-flow"],
      prompt: ["Give the output without running the code."],
      program: py`
        def load(parts):
            try:
                first = parts[0]
            except IndexError:
                return "empty"
            else:
                return 60 // first


        print(load([4]))
        print(load([]))
        print(load([0]))
      `,
      expected: { kind: "raises", exception: "ZeroDivisionError", stdout: "15\nempty\n" },
      explanation: [
        "`load([])` raises `IndexError` in the `try` block, which the handler turns into `empty`.",
        "`load([0])` reads 0 without trouble, so `else` runs, and `60 // 0` raises `ZeroDivisionError`. The `except` clause guards only the `try` block, and names a different class anyway, so nothing catches it.",
      ],
    },
    {
      id: "till",
      type: "trace",
      title: "Closing the till on every path",
      subskills: ["try-flow", "unwinding"],
      prompt: [
        "`ring_up` opens a till, adds up a basket, and must close the till whatever happens. The caller catches the error for a bad basket.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:multi-class",
      program: py`
        class Till:
            def __init__(self):
                self.open = False
                self.events = []

            def start(self):
                self.open = True
                self.events.append("open")

            def stop(self):
                self.open = False
                self.events.append("close")


        def ring_up(till, prices):
            till.start()
            try:
                total = 0
                for p in prices:
                    if p < 0:
                        raise ValueError("negative price")
                    total += p
                till.events.append("total " + str(total))
                return total
            finally:
                till.stop()


        till = Till()
        results = []
        for basket in [[3, 4], [5, -1, 2], []]:
            try:
                results.append(ring_up(till, basket))
            except ValueError:
                results.append(None)
        print(results)
        print(till.events, till.open)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer:
            "`[7, None, 0]`, then `['open', 'total 7', 'close', 'open', 'close', 'open', 'total 0', 'close'] False`.",
          check: {
            kind: "stdout",
            expected:
              "[7, None, 0]\n['open', 'total 7', 'close', 'open', 'close', 'open', 'total 0', 'close'] False\n",
          },
        },
        {
          question: "How many times does `till.stop()` run?",
          answer: "Three times: once per basket, including the one that raised.",
          check: { kind: "runs", line: 26, expected: 3 },
        },
        {
          question: "Is the till open when the caller's `except` block runs for the second basket?",
          answer: "No. `finally` closed it while the exception was leaving `ring_up`.",
          check: {
            kind: "value",
            expr: "till.open",
            expected: "False",
            at: { line: 35 },
          },
        },
        {
          question: "What is `total` when the `raise` runs?",
          answer: "`5`. The 2 after the -1 is never added.",
          check: { kind: "value", expr: "total", expected: "5", at: { line: 21 } },
        },
        {
          question:
            "Suppose `ring_up` had no `try` or `finally`, and called `till.stop()` just before `return total`. What would `till.events` and `till.open` be at the end?",
          answer:
            "`['open', 'total 7', 'close', 'open', 'open', 'total 0', 'close']` and `False`: the second basket never reaches `stop`, so there is no `close` after its `open`, and the till sat open until the third basket.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "uncaught",
      type: "predict",
      title: "An error nobody catches",
      subskills: ["unwinding"],
      prompt: [
        "`Report.lines` asks each meter for its average. Neither class has a handler.",
        "Give the output without running the code.",
      ],
      program: py`
        class Meter:
            def __init__(self, readings):
                self.readings = readings

            def average(self):
                print("average start")
                result = sum(self.readings) / len(self.readings)
                print("average end")
                return result


        class Report:
            def __init__(self, meters):
                self.meters = meters

            def lines(self):
                out = []
                for name in self.meters:
                    print("report", name)
                    out.append(name + " " + str(self.meters[name].average()))
                return out


        r = Report({"north": Meter([4, 6]), "south": Meter([])})
        print(r.lines())
        print("done")
      `,
      expected: {
        kind: "raises",
        exception: "ZeroDivisionError",
        stdout: "report north\naverage start\naverage end\nreport south\naverage start\n",
      },
      explanation: [
        "The south meter has no readings, so line 7 divides by zero.",
        "The exception ends `average` before `average end`, then ends `lines` in the middle of line 20, then ends the module on line 25. Nothing after the failing line runs in any of the three frames, so `out` is never printed and neither is `done`.",
      ],
      followUps: [
        {
          question:
            'Look at the changed program, where line 20 is wrapped in a `try` with an `except ZeroDivisionError:` that appends `name + " no readings"`. What is printed?',
          line: 20,
          replacement:
            'try:\n    out.append(name + " " + str(self.meters[name].average()))\nexcept ZeroDivisionError:\n    out.append(name + " no readings")',
          expected: {
            kind: "prints",
            stdout:
              "report north\naverage start\naverage end\nreport south\naverage start\n['north 5.0', 'south no readings']\ndone\n",
          },
        },
      ],
    },
    {
      id: "handler-order",
      type: "predict",
      title: "A parent class caught first",
      subskills: ["custom"],
      prompt: ["Give the output without running the code."],
      program: py`
        class ShopError(Exception):
            pass


        class OutOfStock(ShopError):
            pass


        def buy(item, stock):
            if item not in stock:
                raise ShopError("unknown item " + item)
            if stock[item] == 0:
                raise OutOfStock(item + " sold out")
            stock[item] -= 1
            return item


        stock = {"tea": 1, "jam": 0}
        for item in ["tea", "jam", "tea", "oat"]:
            try:
                print(buy(item, stock))
            except ShopError as e:
                print("shop:", e)
            except OutOfStock as e:
                print("stock:", e)
      `,
      expected: {
        kind: "prints",
        stdout: "tea\nshop: jam sold out\nshop: tea sold out\nshop: unknown item oat\n",
      },
      explanation: [
        "`OutOfStock` inherits from `ShopError`, so an `OutOfStock` matches `except ShopError`.",
        "Python takes the first clause that matches, so the `stock:` clause never runs. The second tea fails because the first one used the only item in stock.",
      ],
      followUps: [
        {
          question: "Line 22 becomes `except OutOfStock as e:`. What happens now?",
          line: 22,
          replacement: "except OutOfStock as e:",
          expected: {
            kind: "raises",
            exception: "ShopError",
            stdout: "tea\nshop: jam sold out\nshop: tea sold out\n",
          },
        },
      ],
    },
    {
      id: "overdraft",
      type: "trace",
      title: "A custom error that carries a number",
      subskills: ["custom", "raise-builtin"],
      prompt: [
        "`OverdraftError` passes its message to `Exception` with `super().__init__` and keeps the shortfall as an attribute.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:multi-class",
      program: py`
        class OverdraftError(Exception):
            def __init__(self, short):
                super().__init__("short by " + str(short))
                self.short = short


        class Account:
            def __init__(self, balance):
                self.balance = balance

            def withdraw(self, amount):
                if amount > self.balance:
                    raise OverdraftError(amount - self.balance)
                self.balance -= amount
                return amount


        def pay_all(account, bills):
            paid = 0
            missing = 0
            for bill in bills:
                try:
                    paid += account.withdraw(bill)
                except OverdraftError as e:
                    missing += e.short
            return paid, missing


        acct = Account(50)
        print(pay_all(acct, [20, 40, 25, 5]))
        print(acct.balance)
      `,
      checkpoints: [
        {
          question: "What is `str(e)` when the handler runs?",
          answer: "`'short by 10'`: the 40 bill against a balance of 30.",
          check: { kind: "value", expr: "str(e)", expected: "'short by 10'", at: { line: 25 } },
        },
        {
          question: "What is `acct.balance` just after the failed withdrawal?",
          answer:
            "`30`. The `raise` comes before the subtraction, so a failed call changes nothing.",
          check: {
            kind: "value",
            expr: "account.balance",
            expected: "30",
            at: { line: 25 },
          },
        },
        {
          question: "What is `paid` when the handler runs?",
          answer: "`20`. The `+=` on line 23 never finished, so nothing was added for the 40 bill.",
          check: { kind: "value", expr: "paid", expected: "20", at: { line: 25 } },
        },
        {
          question: "What is printed?",
          answer: "`(50, 10)`, then `0`.",
          check: { kind: "stdout", expected: "(50, 10)\n0\n" },
        },
        {
          question: "Why catch `OverdraftError` here and not `Exception`?",
          answer:
            "Only an overdraft is an expected outcome for a bill. `except Exception` would also hide a bug, such as a `TypeError` from a bill written as text.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "pop-empty",
      type: "implement",
      title: "pop that raises EmptyStackError",
      subskills: ["custom", "raise-builtin"],
      prompt: [
        "`EmptyStackError` is defined for you. Write the body of `Stack.pop`: return and remove the top item, or, when the stack is empty, raise `EmptyStackError` with a message that says what was attempted.",
      ],
      starter: py`
        class EmptyStackError(Exception):
            pass


        class Stack:
            def __init__(self):
                self.items = []

            def push(self, x):
                self.items.append(x)

            def pop(self):
                pass
      `,
      tests: [
        {
          setup: "s = Stack()\ns.push(1)\ns.push(2)",
          call: "[s.pop(), s.pop()]",
          expected: "[2, 1]",
        },
        { setup: "s = Stack()", call: "s.pop()", raises: "EmptyStackError" },
        {
          setup: "s = Stack()\ns.push(5)\ns.pop()",
          call: "s.pop()",
          raises: "EmptyStackError",
        },
        {
          setup: "s = Stack()\ntry:\n    s.pop()\nexcept EmptyStackError as e:\n    msg = str(e)",
          call: "len(msg) > 0",
          expected: "True",
        },
        {
          setup: "s = Stack()\ntry:\n    s.pop()\nexcept EmptyStackError:\n    pass\ns.push(8)",
          call: "s.pop()",
          expected: "8",
        },
      ],
      reference: py`
        class EmptyStackError(Exception):
            pass


        class Stack:
            def __init__(self):
                self.items = []

            def push(self, x):
                self.items.append(x)

            def pop(self):
                if not self.items:
                    raise EmptyStackError("pop from an empty stack")
                return self.items.pop()
      `,
      alsoAccepted: [
        py`
          class EmptyStackError(Exception):
              pass


          class Stack:
              def __init__(self):
                  self.items = []

              def push(self, x):
                  self.items.append(x)

              def pop(self):
                  try:
                      return self.items.pop()
                  except IndexError:
                      raise EmptyStackError("pop from an empty stack")
        `,
      ],
      wrong: [
        {
          why: "Returns `None` for an empty stack, so the caller cannot tell an empty stack from a stack whose top is `None`.",
          code: py`
            class EmptyStackError(Exception):
                pass


            class Stack:
                def __init__(self):
                    self.items = []

                def push(self, x):
                    self.items.append(x)

                def pop(self):
                    if not self.items:
                        return None
                    return self.items.pop()
          `,
        },
        {
          why: "Lets the list's own `IndexError` escape, so a caller catching `EmptyStackError` never sees it.",
          code: py`
            class EmptyStackError(Exception):
                pass


            class Stack:
                def __init__(self):
                    self.items = []

                def push(self, x):
                    self.items.append(x)

                def pop(self):
                    return self.items.pop()
          `,
        },
        {
          why: "Raises the class with no message, so the error says nothing about what was attempted.",
          code: py`
            class EmptyStackError(Exception):
                pass


            class Stack:
                def __init__(self):
                    self.items = []

                def push(self, x):
                    self.items.append(x)

                def pop(self):
                    if not self.items:
                        raise EmptyStackError
                    return self.items.pop()
          `,
        },
        {
          why: "Tests `self.items is None`, which is never true for a list, so an empty pop still fails with `IndexError`.",
          code: py`
            class EmptyStackError(Exception):
                pass


            class Stack:
                def __init__(self):
                    self.items = []

                def push(self, x):
                    self.items.append(x)

                def pop(self):
                    if self.items is None:
                        raise EmptyStackError("pop from an empty stack")
                    return self.items.pop()
          `,
        },
      ],
    },
    {
      id: "alarm-label",
      type: "implement",
      title: "alarm_label(hour, minute)",
      subskills: ["raise-builtin"],
      prompt: [
        'An alarm clock shows times such as `"07:05"`. The return line of `alarm_label(hour, minute)` is written for you; it pads each number to two digits.',
        "Add the checks above it. If either argument is not an `int`, raise `TypeError`. If `hour` is outside 0 to 23 or `minute` is outside 0 to 59, raise `ValueError` with a message that includes the bad value. `isinstance(x, int)` tells you whether `x` is an int.",
      ],
      starter: py`
        def alarm_label(hour, minute):
            return f"{hour:02}:{minute:02}"
      `,
      tests: [
        { call: "alarm_label(7, 5)", expected: "'07:05'" },
        { call: "alarm_label(0, 0)", expected: "'00:00'" },
        { call: "alarm_label(23, 59)", expected: "'23:59'" },
        { call: "alarm_label(24, 0)", raises: "ValueError" },
        { call: "alarm_label(6, 60)", raises: "ValueError" },
        { call: "alarm_label(-1, 10)", raises: "ValueError" },
        { call: 'alarm_label("7", 30)', raises: "TypeError" },
        { call: "alarm_label(7, 7.5)", raises: "TypeError" },
        {
          setup: "try:\n    alarm_label(9, 75)\nexcept ValueError as e:\n    msg = str(e)",
          call: "'75' in msg",
          expected: "True",
        },
      ],
      reference: py`
        def alarm_label(hour, minute):
            if not isinstance(hour, int) or not isinstance(minute, int):
                raise TypeError("hour and minute must be ints")
            if hour < 0 or hour > 23:
                raise ValueError("hour must be 0 to 23, got " + str(hour))
            if minute < 0 or minute > 59:
                raise ValueError("minute must be 0 to 59, got " + str(minute))
            return f"{hour:02}:{minute:02}"
      `,
      alsoAccepted: [
        py`
          def alarm_label(hour, minute):
              if type(hour) is not int or type(minute) is not int:
                  raise TypeError("hour and minute must be ints")
              if not 0 <= hour <= 23:
                  raise ValueError(f"bad hour {hour}")
              if not 0 <= minute <= 59:
                  raise ValueError(f"bad minute {minute}")
              return f"{hour:02}:{minute:02}"
        `,
      ],
      wrong: [
        {
          why: "Returns a text warning instead of raising, so a caller can store the warning as if it were a time.",
          code: py`
            def alarm_label(hour, minute):
                if not isinstance(hour, int) or not isinstance(minute, int):
                    return "invalid"
                if hour < 0 or hour > 23 or minute < 0 or minute > 59:
                    return "invalid"
                return f"{hour:02}:{minute:02}"
          `,
        },
        {
          why: "Uses `ValueError` for a wrong type as well, so a caller cannot tell a text argument from an hour out of range.",
          code: py`
            def alarm_label(hour, minute):
                if not isinstance(hour, int) or not isinstance(minute, int):
                    raise ValueError("bad time")
                if hour < 0 or hour > 23:
                    raise ValueError("hour must be 0 to 23, got " + str(hour))
                if minute < 0 or minute > 59:
                    raise ValueError("minute must be 0 to 59, got " + str(minute))
                return f"{hour:02}:{minute:02}"
          `,
        },
        {
          why: "Gives a message with no value in it, so the reader cannot see what was wrong.",
          code: py`
            def alarm_label(hour, minute):
                if not isinstance(hour, int) or not isinstance(minute, int):
                    raise TypeError("hour and minute must be ints")
                if hour < 0 or hour > 23 or minute < 0 or minute > 59:
                    raise ValueError("time out of range")
                return f"{hour:02}:{minute:02}"
          `,
        },
        {
          why: "Writes `hour > 24`, so an hour of 24 is let through.",
          code: py`
            def alarm_label(hour, minute):
                if not isinstance(hour, int) or not isinstance(minute, int):
                    raise TypeError("hour and minute must be ints")
                if hour < 0 or hour > 24:
                    raise ValueError("hour must be 0 to 23, got " + str(hour))
                if minute < 0 or minute > 59:
                    raise ValueError("minute must be 0 to 59, got " + str(minute))
                return f"{hour:02}:{minute:02}"
          `,
        },
      ],
    },
    {
      id: "coach-and-postcode",
      type: "scenario",
      title: "A coach booking and a postcode search",
      subskills: ["raise-builtin"],
      prompt: [
        "Write the two functions.",
        "`seats_left(wanted, free)`: a coach has `free` empty seats and someone books `wanted` of them, both whole numbers of 0 or more. Return how many seats are still empty after the booking. Booking every empty seat is allowed. Booking more than that is a mistake that must not go unnoticed: the call should fail with a `ValueError` whose message contains the number of seats asked for.",
        "`town_for(towns, postcode)`: `towns` is a dictionary from postcode to town, and people type postcodes into a search box. Return the town. Many postcodes are not in the dictionary. That is an everyday result and not a mistake, so return `None` for them.",
      ],
      starter: py`
        def seats_left(wanted, free):
            pass


        def town_for(towns, postcode):
            pass
      `,
      tests: [
        { call: "seats_left(3, 10)", expected: "7" },
        { call: "seats_left(10, 10)", expected: "0" },
        { call: "seats_left(0, 0)", expected: "0" },
        {
          setup:
            "try:\n    seats_left(11, 10)\n    failed = False\nexcept ValueError:\n    failed = True",
          call: "failed",
          expected: "True",
        },
        {
          setup: "try:\n    seats_left(57, 4)\nexcept ValueError as e:\n    msg = str(e)",
          call: "'57' in msg",
          expected: "True",
        },
        { call: "town_for({'AB1': 'Dyce', 'CF3': 'Rumney'}, 'CF3')", expected: "'Rumney'" },
        { call: "town_for({'AB1': 'Dyce'}, 'ZZ9')", expected: "None" },
        { call: "town_for({}, 'AB1')", expected: "None" },
      ],
      reference: py`
        def seats_left(wanted, free):
            if wanted > free:
                raise ValueError("asked for " + str(wanted) + " seats, only " + str(free) + " free")
            return free - wanted


        def town_for(towns, postcode):
            return towns.get(postcode)
      `,
      alsoAccepted: [
        py`
          def seats_left(wanted, free):
              left = free - wanted
              if left < 0:
                  raise ValueError(f"no room for {wanted}")
              return left


          def town_for(towns, postcode):
              if postcode in towns:
                  return towns[postcode]
              return None
        `,
        py`
          def seats_left(wanted, free):
              if wanted <= free:
                  return free - wanted
              else:
                  raise ValueError(wanted)


          def town_for(towns, postcode):
              try:
                  return towns[postcode]
              except KeyError:
                  return None
        `,
      ],
      wrong: [
        {
          why: "Returns None for a booking that is too big, so a caller who does not check never learns that it failed.",
          code: py`
            def seats_left(wanted, free):
                if wanted > free:
                    return None
                return free - wanted


            def town_for(towns, postcode):
                return towns.get(postcode)
          `,
        },
        {
          why: "Lets an unknown postcode raise KeyError, so an everyday search stops the program.",
          code: py`
            def seats_left(wanted, free):
                if wanted > free:
                    raise ValueError("asked for " + str(wanted))
                return free - wanted


            def town_for(towns, postcode):
                return towns[postcode]
          `,
        },
        {
          why: "Gives a message with no number in it, so the reader cannot see how many seats were asked for.",
          code: py`
            def seats_left(wanted, free):
                if wanted > free:
                    raise ValueError("too many seats")
                return free - wanted


            def town_for(towns, postcode):
                return towns.get(postcode)
          `,
        },
        {
          why: "Refuses a booking for exactly the seats that are free.",
          code: py`
            def seats_left(wanted, free):
                if wanted >= free:
                    raise ValueError("asked for " + str(wanted))
                return free - wanted


            def town_for(towns, postcode):
                return towns.get(postcode)
          `,
        },
      ],
    },
    {
      id: "camera-import",
      type: "scenario",
      title: "Photos from a camera",
      subskills: ["try-flow"],
      prompt: [
        "Write `import_photos(camera)`. The camera is already open. `camera.read()` returns the list of photos on it, and works only while the camera is open. `camera.close()` closes it.",
        "Return the list that `camera.read()` returns. When its memory card is damaged, `camera.read()` raises `OSError`: then return `[]`.",
        "`camera.read()` can raise other errors too. Those must reach the caller of `import_photos` unchanged.",
        "The camera must be closed by the time `import_photos` ends, whichever of these happened.",
      ],
      starter: py`
        def import_photos(camera):
            pass
      `,
      tests: [
        {
          setup: `${CAMERA}c = Camera(['beach', 'cat'], None)\nout = import_photos(c)`,
          call: "(out, c.closed)",
          expected: "(['beach', 'cat'], True)",
        },
        {
          setup: `${CAMERA}c = Camera([], None)\nout = import_photos(c)`,
          call: "(out, c.closed)",
          expected: "([], True)",
        },
        {
          setup: `${CAMERA}c = Camera(['beach'], OSError('bad card'))\nout = import_photos(c)`,
          call: "(out, c.closed)",
          expected: "([], True)",
        },
        {
          setup: `${CAMERA}c = Camera(['beach'], RuntimeError('battery'))`,
          call: "import_photos(c)",
          raises: "RuntimeError",
        },
        {
          setup: `${CAMERA}c = Camera(['beach'], TypeError('bug'))\ntry:\n    import_photos(c)\nexcept TypeError as e:\n    msg = str(e)`,
          call: "(msg, c.closed)",
          expected: "('bug', True)",
        },
      ],
      reference: py`
        def import_photos(camera):
            try:
                return camera.read()
            except OSError:
                return []
            finally:
                camera.close()
      `,
      alsoAccepted: [
        py`
          def import_photos(camera):
              photos = []
              try:
                  photos = camera.read()
              except OSError:
                  pass
              finally:
                  camera.close()
              return photos
        `,
        py`
          def import_photos(camera):
              try:
                  photos = camera.read()
              except OSError:
                  camera.close()
                  return []
              except Exception as e:
                  camera.close()
                  raise e
              camera.close()
              return photos
        `,
      ],
      wrong: [
        {
          why: "Closes the camera after the `try` statement, so any error other than OSError leaves it open.",
          code: py`
            def import_photos(camera):
                try:
                    photos = camera.read()
                except OSError:
                    photos = []
                camera.close()
                return photos
          `,
        },
        {
          why: "Catches every exception, so an error that should reach the caller turns into an empty list.",
          code: py`
            def import_photos(camera):
                try:
                    return camera.read()
                except Exception:
                    return []
                finally:
                    camera.close()
          `,
        },
        {
          why: "Closes the camera in `else`, which runs only when nothing was raised, so a damaged card leaves it open.",
          code: py`
            def import_photos(camera):
                try:
                    photos = camera.read()
                except OSError:
                    return []
                else:
                    camera.close()
                    return photos
          `,
        },
        {
          why: "Closes the camera but never catches OSError, so a damaged card stops the import instead of giving an empty list.",
          code: py`
            def import_photos(camera):
                try:
                    return camera.read()
                finally:
                    camera.close()
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "frames", type: "frames" }],
    programs: [
      {
        id: "order-lines",
        code: py`
          def parse(text):
              return int(text)


          def read_qty(line):
              name, qty = line.split(":")
              return parse(qty)


          def total(lines):
              count = 0
              skipped = 0
              for line in lines:
                  try:
                      count += read_qty(line)
                  except ValueError:
                      skipped += 1
              return count, skipped
        `,
        bind: [{ type: "frames" }],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'total(["pens:3", "ink:x"])',
        program: "order-lines",
        call: 'total(["pens:3", "ink:x"])',
        lines: "all",
        steps: [
          {
            line: 11,
            caption: "Start the count at 0.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "No lines skipped yet.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take the first line, `pens:3`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "pens:3",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "Enter the `try` block.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "pens:3",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 5,
              },
            ],
            caption: "Call `read_qty`: a second frame is pushed.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "pens:3",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "pens:3",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 6,
              },
            ],
            caption: "Split on the colon: `name` is `pens`, `qty` is the text `3`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "pens:3",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "pens:3",
                      },
                      {
                        name: "name",
                        value: "pens",
                      },
                      {
                        name: "qty",
                        value: "3",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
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
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 7,
              },
              {
                function: "parse",
                line: 1,
              },
            ],
            caption: "Call `parse`: a third frame is pushed.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "pens:3",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "pens:3",
                      },
                      {
                        name: "name",
                        value: "pens",
                      },
                      {
                        name: "qty",
                        value: "3",
                      },
                    ],
                  },
                  {
                    name: "parse",
                    vars: [
                      {
                        name: "text",
                        value: "3",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 7,
              },
              {
                function: "parse",
                line: 2,
              },
            ],
            caption: "`int` turns the text into 3, and `parse` returns it.",
            returns: 3,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "pens:3",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "pens:3",
                      },
                      {
                        name: "name",
                        value: "pens",
                      },
                      {
                        name: "qty",
                        value: "3",
                      },
                    ],
                  },
                  {
                    name: "parse",
                    vars: [
                      {
                        name: "text",
                        value: "3",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 7,
              },
            ],
            caption: "`read_qty` hands the 3 on, and its frame is popped.",
            returns: 3,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "pens:3",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "pens:3",
                      },
                      {
                        name: "name",
                        value: "pens",
                      },
                      {
                        name: "qty",
                        value: "3",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "Back in `total`, the count becomes 3.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "pens:3",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take the next line, `ink:x`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "Enter the `try` block again.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 5,
              },
            ],
            caption: "Call `read_qty` with `ink:x`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 6,
              },
            ],
            caption: "Split: `qty` is the text `x`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "ink:x",
                      },
                      {
                        name: "name",
                        value: "ink",
                      },
                      {
                        name: "qty",
                        value: "x",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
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
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 7,
              },
              {
                function: "parse",
                line: 1,
              },
            ],
            caption: "Call `parse` with `x`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "ink:x",
                      },
                      {
                        name: "name",
                        value: "ink",
                      },
                      {
                        name: "qty",
                        value: "x",
                      },
                    ],
                  },
                  {
                    name: "parse",
                    vars: [
                      {
                        name: "text",
                        value: "x",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 7,
              },
              {
                function: "parse",
                line: 2,
              },
            ],
            caption:
              "`int` cannot read `x`, so line 2 raises `ValueError`. `parse` has no handler, so its frame is popped.",
            ask: {
              kind: "value",
              prompt: "Which functions are active when line 2 raises, outermost first?",
              answer: "total, read_qty, parse",
              check: {
                expr: "call_stack()",
                expected: "['total', 'read_qty', 'parse']",
              },
            },
            raises: "ValueError",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "ink:x",
                      },
                      {
                        name: "name",
                        value: "ink",
                      },
                      {
                        name: "qty",
                        value: "x",
                      },
                    ],
                  },
                  {
                    name: "parse",
                    vars: [
                      {
                        name: "text",
                        value: "x",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 7,
              },
            ],
            caption:
              "The exception arrives in `read_qty` on line 7, which never returns. No handler here either, so this frame is popped too.",
            ask: {
              kind: "choice",
              prompt: "Does `read_qty` return a value for `ink:x`?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "returning is None",
                expected: "True",
              },
            },
            raises: "ValueError",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "ink:x",
                      },
                      {
                        name: "name",
                        value: "ink",
                      },
                      {
                        name: "qty",
                        value: "x",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption:
              "The exception arrives in `total` on line 15. The `+=` never finishes, so the count stays 3.",
            ask: {
              kind: "choice",
              prompt: "Which function's handler catches the exception?",
              options: ["parse", "read_qty", "total", "none of them"],
              answer: "total",
              check: { expr: "call_stack()", expected: "['total']" },
            },
            raises: "ValueError",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "`except ValueError` matches, so the code pane jumps to the handler.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "Count the skipped line.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "No lines left, so the loop ends.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "Return the count and the number skipped: `(3, 1)`.",
            returns: [3, 1],
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 3,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "ink:x",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["pens:3", "ink:x"],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: 'total(["cups", "mugs:2"])',
        program: "order-lines",
        call: 'total(["cups", "mugs:2"])',
        lines: "all",
        steps: [
          {
            line: 11,
            caption: "Start the count at 0.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "No lines skipped yet.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Take the first line, `cups`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "cups",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "Enter the `try` block.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "cups",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 5,
              },
            ],
            caption: "Call `read_qty`: a second frame is pushed.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "cups",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "cups",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 6,
              },
            ],
            caption:
              "`cups` has no colon, so the split gives one piece for two names. Line 6 raises `ValueError`, and the frame is popped.",
            ask: {
              kind: "choice",
              prompt: "Is `parse` ever called for `cups`?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "call_stack()",
                expected: "['total', 'read_qty']",
              },
            },
            raises: "ValueError",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "cups",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "cups",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption:
              "The exception arrives in `total` on line 15, one frame sooner than an error in `parse` would.",
            raises: "ValueError",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "cups",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "`except ValueError` matches: the handler takes over.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 0,
                      },
                      {
                        name: "line",
                        value: "cups",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "Count the skipped line.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "cups",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "The loop carries on with `mugs:2`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "Enter the `try` block.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            event: "call",
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 5,
              },
            ],
            caption: "Call `read_qty` with `mugs:2`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 6,
              },
            ],
            caption: "Split: `qty` is the text `2`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                      {
                        name: "name",
                        value: "mugs",
                      },
                      {
                        name: "qty",
                        value: "2",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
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
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 7,
              },
              {
                function: "parse",
                line: 1,
              },
            ],
            caption: "Call `parse` with `2`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                      {
                        name: "name",
                        value: "mugs",
                      },
                      {
                        name: "qty",
                        value: "2",
                      },
                    ],
                  },
                  {
                    name: "parse",
                    vars: [
                      {
                        name: "text",
                        value: "2",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 7,
              },
              {
                function: "parse",
                line: 2,
              },
            ],
            caption: "`parse` returns 2.",
            returns: 2,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                      {
                        name: "name",
                        value: "mugs",
                      },
                      {
                        name: "qty",
                        value: "2",
                      },
                    ],
                  },
                  {
                    name: "parse",
                    vars: [
                      {
                        name: "text",
                        value: "2",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "total",
                line: 15,
              },
              {
                function: "read_qty",
                line: 7,
              },
            ],
            caption: "`read_qty` returns 2, and its frame is popped.",
            returns: 2,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 0,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                    ],
                  },
                  {
                    name: "read_qty",
                    vars: [
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                      {
                        name: "name",
                        value: "mugs",
                      },
                      {
                        name: "qty",
                        value: "2",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "The count becomes 2.",
            ask: {
              kind: "value",
              prompt: "What is `count` now?",
              answer: "2",
              check: {
                expr: "count",
                expected: "2",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 2,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "No lines left, so the loop ends.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 2,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "Return `(2, 1)`.",
            returns: [2, 1],
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "total",
                    vars: [
                      {
                        name: "lines",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "count",
                        value: 2,
                      },
                      {
                        name: "skipped",
                        value: 1,
                      },
                      {
                        name: "line",
                        value: "mugs:2",
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: ["cups", "mugs:2"],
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
      id: "empty-stack-error",
      kind: "code",
      title: "EmptyStackError for pop and peek",
      subskills: ["custom", "raise-builtin"],
      statement: [
        "A stack of pending jobs fails with a bare `IndexError` when it is empty, and the scheduler cannot tell that from a bug.",
        "Define `EmptyStackError`, a subclass of `Exception`. Make `pop` and `peek` raise it, with a message, when the stack is empty. Then write `top_or(stack, default)`, which returns the top item, or `default` when the stack is empty, by catching `EmptyStackError`. Catch only that class: any other error must still be raised.",
      ],
      starter: py`
        class Stack:
            def __init__(self):
                self.items = []

            def push(self, x):
                self.items.append(x)

            def pop(self):
                return self.items.pop()

            def peek(self):
                return self.items[-1]


        def top_or(stack, default):
            pass
      `,
      tests: [
        { call: "issubclass(EmptyStackError, Exception)", expected: "True" },
        { setup: "s = Stack()", call: "s.pop()", raises: "EmptyStackError" },
        { setup: "s = Stack()", call: "s.peek()", raises: "EmptyStackError" },
        {
          setup: "s = Stack()\ntry:\n    s.peek()\nexcept EmptyStackError as e:\n    msg = str(e)",
          call: "len(msg) > 0",
          expected: "True",
        },
        {
          setup: "s = Stack()\ns.push(4)\ns.push(9)",
          call: "[top_or(s, 0), s.pop(), s.pop()]",
          expected: "[9, 9, 4]",
        },
        { setup: "s = Stack()", call: "top_or(s, 'idle')", expected: "'idle'" },
        { call: "top_or(None, 0)", raises: "AttributeError" },
      ],
      reference: py`
        class EmptyStackError(Exception):
            pass


        class Stack:
            def __init__(self):
                self.items = []

            def push(self, x):
                self.items.append(x)

            def pop(self):
                if not self.items:
                    raise EmptyStackError("pop from an empty stack")
                return self.items.pop()

            def peek(self):
                if not self.items:
                    raise EmptyStackError("peek at an empty stack")
                return self.items[-1]


        def top_or(stack, default):
            try:
                return stack.peek()
            except EmptyStackError:
                return default
      `,
      wrong: [
        {
          why: "Raises the new error from `pop` only, so `peek` on an empty stack still fails with `IndexError`.",
          code: py`
            class EmptyStackError(Exception):
                pass


            class Stack:
                def __init__(self):
                    self.items = []

                def push(self, x):
                    self.items.append(x)

                def pop(self):
                    if not self.items:
                        raise EmptyStackError("pop from an empty stack")
                    return self.items.pop()

                def peek(self):
                    return self.items[-1]


            def top_or(stack, default):
                try:
                    return stack.peek()
                except IndexError:
                    return default
          `,
        },
        {
          why: "Catches every exception in `top_or`, so passing something that is not a stack quietly returns the default instead of failing.",
          code: py`
            class EmptyStackError(Exception):
                pass


            class Stack:
                def __init__(self):
                    self.items = []

                def push(self, x):
                    self.items.append(x)

                def pop(self):
                    if not self.items:
                        raise EmptyStackError("pop from an empty stack")
                    return self.items.pop()

                def peek(self):
                    if not self.items:
                        raise EmptyStackError("peek at an empty stack")
                    return self.items[-1]


            def top_or(stack, default):
                try:
                    return stack.peek()
                except Exception:
                    return default
          `,
        },
        {
          why: "`top_or` pops instead of peeking, so asking for the top removes it.",
          code: py`
            class EmptyStackError(Exception):
                pass


            class Stack:
                def __init__(self):
                    self.items = []

                def push(self, x):
                    self.items.append(x)

                def pop(self):
                    if not self.items:
                        raise EmptyStackError("pop from an empty stack")
                    return self.items.pop()

                def peek(self):
                    if not self.items:
                        raise EmptyStackError("peek at an empty stack")
                    return self.items[-1]


            def top_or(stack, default):
                try:
                    return stack.pop()
                except EmptyStackError:
                    return default
          `,
        },
      ],
    },
    {
      id: "safe-divide",
      kind: "code",
      title: "safe_divide(a, b)",
      subskills: ["try-flow"],
      statement: [
        "A spreadsheet cell shows a ratio, and shows nothing when the bottom number is zero.",
        "Write `safe_divide(a, b)`, which returns `a / b`, or `None` when `b` is zero. Any other error, such as text passed in, must still be raised.",
      ],
      starter: py`
        def safe_divide(a, b):
            return a / b
      `,
      tests: [
        { call: "safe_divide(9, 4)", expected: "2.25" },
        { call: "safe_divide(9, 0)", expected: "None" },
        { call: "safe_divide(0, 8)", expected: "0.0" },
        { call: "safe_divide(-3, 0.0)", expected: "None" },
        { call: 'safe_divide("9", 4)', raises: "TypeError" },
      ],
      reference: py`
        def safe_divide(a, b):
            try:
                return a / b
            except ZeroDivisionError:
                return None
      `,
      alsoAccepted: [
        py`
          def safe_divide(a, b):
              if b == 0:
                  return None
              return a / b
        `,
      ],
      wrong: [
        {
          why: "Catches every exception, so text passed in returns `None` instead of failing.",
          code: py`
            def safe_divide(a, b):
                try:
                    return a / b
                except Exception:
                    return None
          `,
        },
        {
          why: "Returns 0 for a zero divisor, which the cell would show as a real ratio.",
          code: py`
            def safe_divide(a, b):
                try:
                    return a / b
                except ZeroDivisionError:
                    return 0
          `,
        },
        {
          why: "Catches `ValueError`, which division by zero never raises, so the zero case still crashes.",
          code: py`
            def safe_divide(a, b):
                try:
                    return a / b
                except ValueError:
                    return None
          `,
        },
      ],
    },
    {
      id: "parse-ints",
      kind: "code",
      title: "parse_ints(strings)",
      subskills: ["try-flow", "raise-builtin"],
      statement: [
        "A survey export holds answers typed by hand. Some are whole numbers, some are not.",
        'Write `parse_ints(strings)`, which returns a list of the entries that `int()` accepts, converted to ints, in their original order, and skips every other entry. `int()` raises `ValueError` for text such as `"3.5"` or `"n/a"`, and it accepts a minus sign and spaces around the digits.',
      ],
      starter: py`
        def parse_ints(strings):
            pass
      `,
      tests: [
        { call: 'parse_ints(["4", "x", "-2", "3.5", " 7 "])', expected: "[4, -2, 7]" },
        { call: "parse_ints([])", expected: "[]" },
        { call: 'parse_ints(["n/a", ""])', expected: "[]" },
        { call: 'parse_ints(["oops", "10", "0"])', expected: "[10, 0]" },
      ],
      reference: py`
        def parse_ints(strings):
            out = []
            for s in strings:
                try:
                    out.append(int(s))
                except ValueError:
                    pass
            return out
      `,
      alsoAccepted: [
        py`
          def parse_ints(strings):
              out = []
              for s in strings:
                  try:
                      n = int(s)
                  except ValueError:
                      continue
                  else:
                      out.append(n)
              return out
        `,
      ],
      wrong: [
        {
          why: "Puts the `try` around the whole loop, so the first bad entry ends the loop and every later number is lost.",
          code: py`
            def parse_ints(strings):
                out = []
                try:
                    for s in strings:
                        out.append(int(s))
                except ValueError:
                    pass
                return out
          `,
        },
        {
          why: "Tests `isdigit()` instead of trying `int`, so negative numbers and numbers with spaces are skipped.",
          code: py`
            def parse_ints(strings):
                out = []
                for s in strings:
                    if s.isdigit():
                        out.append(int(s))
                return out
          `,
        },
        {
          why: 'Converts with `float` first, so `"3.5"` sneaks in as 3.',
          code: py`
            def parse_ints(strings):
                out = []
                for s in strings:
                    try:
                        out.append(int(float(s)))
                    except ValueError:
                        pass
                return out
          `,
        },
      ],
    },
  ],

  defence: [
    '"Why raise here instead of returning `None`, and what does the caller do with it?"',
    '"Which exception class did you choose, and what does the message tell the person who reads it?"',
    '"Walk me through every line that runs after the `raise`, frame by frame, until something catches it."',
    '"What does your `finally` or `else` guarantee that code after the `try` statement would not?"',
  ],
} satisfies SubconceptInput;
