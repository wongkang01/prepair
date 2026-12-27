// DSA-B3.1 Functions and Scope: the first Bronze 3 subconcept.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.functions.functions-and-scope",
  code: "DSA-B3.1",
  track: "dsa",
  tier: "bronze",
  subtier: 3,
  pattern: "Functions",
  name: "Functions and Scope",
  summary:
    "Define and call functions: what a call does step by step, how arguments reach parameters, what `return` hands back and what `print` does not, and which names a line can see.",
  buildsOn: [
    "dsa.values-and-control-flow.values-types-and-operators",
    "dsa.values-and-control-flow.loops-and-accumulators",
  ],
  followedBy: [
    "dsa.functions.reading-errors",
    "dsa.python-in-depth.memory-model-and-call-frames",
    "dsa.program-structure.modules-and-imports",
    "dsa.recursion.recursion-fundamentals",
    "dsa.object-oriented-programming.classes-and-instances",
  ],

  triggers: ["returns", "prints", "takes two arguments", "defined inside"],

  primer: {
    body: [
      {
        kind: "text",
        text: "`def` builds a function and binds its name; the body does not run yet. A call runs it in four moves: evaluate every argument, create a new frame with each parameter bound to its argument, run the body in that frame, then remove the frame and go back to the caller.",
      },
      {
        kind: "text",
        text: "`return` ends the call at once and hands a value back: the call expression becomes that value. `print` only shows text on the screen and hands nothing back. A call that reaches the end of the body without a `return` gives back `None`.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          def greet(name, mark="!"):
              return "Hi " + name + mark

          greet("Lou")             # 'Hi Lou!'
          greet("Lou", mark="?")   # 'Hi Lou?'
        `,
      },
      {
        kind: "text",
        text: 'Positional arguments fill parameters left to right. A keyword argument, `mark="?"`, fills the parameter with that name. A parameter with a default may be left out. Positional arguments come before keyword ones, and each parameter gets exactly one value.',
      },
      {
        kind: "text",
        text: "A name assigned anywhere inside a function is local: it lives in that call's frame and disappears with it. A name the function only reads, and does not assign, is looked up in the global frame, at the moment the line runs. Another function's locals are never visible.",
      },
    ],
    links: [
      {
        title: "Python tutorial: More Control Flow Tools",
        url: "https://docs.python.org/3/tutorial/controlflow.html",
        note: "the sections on defining functions and on default and keyword arguments",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "return-or-print",
        title: "return or print",
        statement:
          "Distinguish returning a value from printing it, and state what a function without `return` gives back.",
        opening: '"`def cube(n): print(n ** 3)`. What happens when Python runs `x = cube(2) + 1`?"',
        level4:
          '"The call runs first: `cube(2)` prints 8 on the screen, then reaches the end of its body without a `return`, so the call gives back None. Then Python tries `None + 1`, which raises TypeError, and `x` is never bound. Printing shows a value to a person; returning hands it to the code that called. The fix is `return n ** 3`, and then `x` is 9. The same trap hides in a branch: a function that returns only inside an `if` gives None on every input that skips it. Even when the value is only shown, I return it and let the caller print it, so the function still works inside a calculation."',
        belowLevel4:
          "The player says `x` is 9, or thinks a printed value can be used by the caller.",
        followUps: [
          {
            when: "The player says `x` is 9.",
            ask: '"What does `print(cube(2))` show, and how many lines does it print?"',
          },
        ],
      },
      {
        id: "arguments",
        title: "Arguments to parameters",
        statement: "Match arguments to parameters, including default values and keyword arguments.",
        opening:
          '"Given `def book(room, nights=1, breakfast=False)`, what does each parameter hold for `book("B2", breakfast=True)`, and for `book("B2", True)`?"',
        level4:
          '"In the first call `room` is "B2" by position, `breakfast` is True by name, and `nights` keeps its default, 1. In the second call both arguments are positional, so they fill the parameters left to right: `room` is "B2" and `nights` is True, not `breakfast`, which stays False. Python does not complain, so the bug is silent; a keyword argument says which parameter I mean. A keyword argument cannot come before a positional one, leaving out `room` raises TypeError, and so does giving it twice. Matching is done once per call, before the body runs."',
        belowLevel4:
          'The player thinks `book("B2", True)` sets `breakfast`, or cannot say when a default is used.',
        followUps: [
          {
            when: 'The player says `book("B2", True)` sets `breakfast`.',
            ask: '"Number the parameters 1, 2 and 3. Which number does the second positional argument go to?"',
          },
        ],
      },
      {
        id: "trace-a-call",
        title: "Trace a call",
        statement:
          "Trace a call: evaluate arguments, create a frame, run the body, return to the caller.",
        opening:
          '"With `def g(k): return k - 1` and `def f(m): return m * m`, say what Python does, in order, for `print(f(g(23)))`."',
        level4:
          '"Arguments are evaluated before any call starts, so the innermost call runs first. Python calls `g` with 23: a frame for `g` appears with `k` bound to 23, the body returns 22, and the frame is removed. Now the argument of `f` is known, so a frame for `f` appears with `m` bound to 22, it returns 484 and is removed. Only then does `print` run and show 484. At most two frames are active at once, the module and one call, because `g` has finished before `f` starts. If `f` called `g` inside its body instead, three frames would be active at the deepest point."',
        belowLevel4:
          "The player starts with `f`, or says `f` and `g` are both active when `g` runs.",
        followUps: [
          {
            when: "The player says `f` starts before `g`.",
            ask: '"What value does `m` get when `f` starts? Can Python know it before `g` has returned?"',
          },
        ],
      },
      {
        id: "local-or-global",
        title: "Local or global",
        statement: "State which names are local and which are global at a given line.",
        opening:
          '"`limit = 13` is at the top of a file. Inside `def check(v):` the first line is `if v > limit:` and a later line is `limit = v`. What happens when `check(21)` runs?"',
        level4:
          '"Python decides before the call starts which names are local: any name assigned anywhere in the body. `limit` is assigned on a later line, so it is local in every line of `check`, including the first. The first line reads the local `limit` before it has a value, so the call raises UnboundLocalError, a kind of NameError, and the global 13 is never read. If I delete the assignment, `limit` is only read, so Python finds the global and the call works. The clean fix is to pass the limit in as a parameter and return the new value, so nothing reaches outside the frame."',
        belowLevel4:
          "The player says the first line reads the global 13 and only the later line makes a local.",
        followUps: [
          {
            when: "The player says the first line reads the global.",
            ask: '"Delete the line `limit = v`. Does the answer change? Why would one line further down change what the first line reads?"',
          },
        ],
      },
    ],
  },

  drills: [
    {
      id: "nested-calls",
      type: "trace",
      title: "sum_of_squares calls square",
      subskills: ["trace-a-call"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def square(n):
            result = n * n
            return result

        def sum_of_squares(a, b):
            first = square(a)
            second = square(b)
            return first + second

        side = 5
        answer = sum_of_squares(side - 2, side - 1)
        print(answer, side)
      `,
      checkpoints: [
        {
          question: "What are `a` and `b` when `sum_of_squares` starts?",
          answer: "`a` is 3 and `b` is 4. Both arguments are worked out before the call starts.",
          check: { kind: "value", expr: "(a, b)", expected: "(3, 4)", at: { line: 6 } },
        },
        {
          question: "What is `n` the second time line 2 runs?",
          answer: "`4`: the second call, `square(b)`, binds `n` to 4 in a new frame.",
          check: { kind: "value", expr: "n", expected: "4", at: { line: 2, hit: 2 } },
        },
        {
          question:
            "The second time line 2 runs, which calls are active, outermost first? Give the function names, separated by commas, starting with `module`.",
          answer: "The module, `sum_of_squares` and `square`: three frames.",
          check: {
            kind: "value",
            expr: "call_stack()",
            expected: "['<module>', 'sum_of_squares', 'square']",
            at: { line: 2, hit: 2 },
          },
        },
        {
          question:
            "When the second call of `square` starts, does its frame still hold `result` from the first call? Why?",
          answer:
            "No. Each call gets a new, empty frame. The first frame, with its `result` of 9, was removed when that call returned.",
          check: { kind: "judged" },
        },
        {
          question: "How many times does line 3 run?",
          answer: "Twice, once per call of `square`.",
          check: { kind: "runs", line: 3, expected: 2 },
        },
        {
          question: "What is printed?",
          answer: "`25 5`. The calls never touch the global `side`.",
          check: { kind: "stdout", expected: "25 5\n" },
        },
      ],
    },
    {
      id: "argument-order",
      type: "trace",
      title: "combine(note(...), note(...))",
      subskills: ["trace-a-call", "return-or-print"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def note(tag, value):
            print("got", tag)
            return value

        def combine(left, right):
            print("combine")
            return left * 10 + right

        out = combine(note("L", 7), note("R", 2))
        print(out)
        print(note("again", out) - 1)
      `,
      checkpoints: [
        {
          question: "What is printed, line by line?",
          answer:
            "`got L`, `got R`, `combine`, `72`, `got again` and `71`. Both arguments of `combine` run before `combine` prints anything.",
          check: { kind: "stdout", expected: "got L\ngot R\ncombine\n72\ngot again\n71\n" },
        },
        {
          question: "What are `left` and `right` when `combine` starts?",
          answer: "`7` and `2`: the values the two `note` calls returned, not what they printed.",
          check: { kind: "value", expr: "(left, right)", expected: "(7, 2)", at: { line: 6 } },
        },
        {
          question: "While line 6 runs, is a frame for `note` still active?",
          answer:
            "No. Both `note` calls returned before `combine` started, so only the module and `combine` are active.",
          check: {
            kind: "value",
            expr: "'note' in call_stack()",
            expected: "False",
            at: { line: 6 },
          },
        },
        {
          question: "How many times does line 2 run?",
          answer: "Three: twice for the arguments on line 9 and once on line 11.",
          check: { kind: "runs", line: 2, expected: 3 },
        },
        {
          question: "On line 11, which runs first: the `print` of `got again` or the subtraction?",
          answer:
            "The `print` inside `note`. The call has to return 72 before `72 - 1` can be worked out, and only then does the outer `print` show 71.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "printed-or-returned",
      type: "predict",
      title: "area prints, perimeter returns",
      subskills: ["return-or-print"],
      prompt: ["Give the output without running the code."],
      program: py`
        def area(w, h):
            print(w * h)

        def perimeter(w, h):
            return 2 * (w + h)

        a = area(3, 5)
        p = perimeter(3, 5)
        print(a, p)
        print(area(2, 2))
        perimeter(1, 1)
      `,
      expected: { kind: "prints", stdout: "15\nNone 16\n4\nNone\n" },
      explanation: [
        "`area` prints 15 while line 7 runs, then reaches the end of its body, so `a` is `None`.",
        "Line 10 prints twice: `area` prints 4, then the outer `print` shows what `area` returned, `None`.",
        "Line 11 computes 4 and returns it, but nothing prints it or stores it, so it is lost.",
      ],
      followUps: [
        {
          question: "Line 2 becomes `return w * h`. What is printed now?",
          line: 2,
          replacement: "return w * h",
          expected: { kind: "prints", stdout: "15 16\n4\n" },
        },
      ],
    },
    {
      id: "return-ends-the-call",
      type: "predict",
      title: "first_over and the end of the body",
      subskills: ["return-or-print"],
      prompt: ["Give the output without running the code."],
      program: py`
        def first_over(nums, cap):
            for n in nums:
                if n > cap:
                    return n
                print("skip", n)
            print("none over", cap)

        print(first_over([3, 8, 1], 5))
        print(first_over([2, 4], 5))
      `,
      expected: { kind: "prints", stdout: "skip 3\n8\nskip 2\nskip 4\nnone over 5\nNone\n" },
      explanation: [
        "In the first call `return 8` ends the call at once, so 1 is never read and line 6 never runs.",
        "In the second call no number is over 5, so the loop runs out, line 6 prints, and the body ends with no `return`: the call gives back `None`.",
      ],
      followUps: [
        {
          question: "Line 6 becomes `return -1`. What is printed now?",
          line: 6,
          replacement: "return -1",
          expected: { kind: "prints", stdout: "skip 3\n8\nskip 2\nskip 4\n-1\n" },
        },
      ],
    },
    {
      id: "defaults-and-keywords",
      type: "predict",
      title: "label with defaults and keywords",
      subskills: ["arguments"],
      prompt: [
        "`str(n)` turns a number into text, so `str(4)` is `'4'`.",
        "Give the output without running the code.",
      ],
      program: py`
        def label(name, size=10, unit="cm"):
            return name + " " + str(size) + unit

        print(label("rope"))
        print(label("pipe", 4))
        print(label("wire", unit="m"))
        print(label(unit="mm", name="tape"))
        print(label("cord", "m"))
      `,
      expected: {
        kind: "prints",
        stdout: "rope 10cm\npipe 4cm\nwire 10m\ntape 10mm\ncord mcm\n",
      },
      explanation: [
        'A parameter that gets no argument keeps its default, so `label("rope")` uses 10 and `cm`.',
        "Keyword arguments go by name, in any order, so line 7 works with `name` given last.",
        'On line 8 both arguments are positional: `"m"` fills the second parameter, `size`, not `unit`. Python does not complain, and `unit` keeps `cm`.',
      ],
      followUps: [
        {
          question: 'Line 8 becomes `print(label("cord", 3, "m", 1))`. What happens now?',
          line: 8,
          replacement: 'print(label("cord", 3, "m", 1))',
          expected: {
            kind: "raises",
            exception: "TypeError",
            stdout: "rope 10cm\npipe 4cm\nwire 10m\ntape 10mm\n",
          },
        },
        {
          question: "Line 8 becomes `print(label(size=3))`. What happens now?",
          line: 8,
          replacement: "print(label(size=3))",
          expected: {
            kind: "raises",
            exception: "TypeError",
            stdout: "rope 10cm\npipe 4cm\nwire 10m\ntape 10mm\n",
          },
        },
      ],
    },
    {
      id: "which-rate",
      type: "trace",
      title: "scale, shift and two globals",
      subskills: ["local-or-global"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        rate = 2
        count = 0

        def scale(x):
            rate = 3
            return x * rate

        def shift(x):
            return x + count + rate

        count = 10
        a = scale(4)
        b = shift(a)
        print(rate, count, a, b)
      `,
      checkpoints: [
        {
          question: "Which names are local to `scale`?",
          answer: "`x` and `rate`. `rate` is assigned inside `scale`, so it is a new local name.",
          check: {
            kind: "value",
            expr: "scale.__code__.co_varnames",
            expected: "('x', 'rate')",
            accept: ["('rate', 'x')"],
          },
        },
        {
          question: "On line 6, what is `rate`?",
          answer: "`3`: the local `rate` hides the global one inside `scale`.",
          check: { kind: "value", expr: "rate", expected: "3", at: { line: 6 } },
        },
        {
          question: "Which names are local to `shift`?",
          answer:
            "Only `x`. `shift` reads `count` and `rate` but never assigns them, so Python finds them in the global frame.",
          check: {
            kind: "value",
            expr: "shift.__code__.co_varnames",
            expected: "('x',)",
            accept: ["'x'"],
          },
        },
        {
          question: "On line 9, is `count` 0 or 10?",
          answer:
            "`10`. A global is read when the line runs, and line 11 rebound `count` before `shift` was called.",
          check: { kind: "value", expr: "count", expected: "10", at: { line: 9 } },
        },
        {
          question: "What is printed?",
          answer: "`2 10 12 24`. The global `rate` is still 2: `scale` only made its own.",
          check: { kind: "stdout", expected: "2 10 12 24\n" },
        },
        {
          question: "If line 5 were deleted, what would be printed?",
          answer:
            "`2 10 8 20`. `scale` would then read the global `rate`, 2, so `a` is 8 and `b` is 8 + 10 + 2.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "assigned-means-local",
      type: "predict",
      title: "record() and a global counter",
      subskills: ["local-or-global"],
      prompt: ["Give the output without running the code."],
      program: py`
        visits = 0

        def record():
            visits = visits + 1
            return visits

        print("start")
        print(record())
      `,
      expected: { kind: "raises", exception: "UnboundLocalError", stdout: "start\n" },
      explanation: [
        "`visits` is assigned inside `record`, so it is local in the whole body, line 4 included.",
        "Line 4 reads that local before it has a value. Python raises `UnboundLocalError`, a kind of `NameError`, and never looks at the global.",
      ],
      followUps: [
        {
          question: "Line 4 becomes `return visits + 1`. What is printed now?",
          line: 4,
          replacement: "return visits + 1",
          expected: { kind: "prints", stdout: "start\n1\n" },
        },
      ],
    },
    {
      id: "delivery-days",
      type: "implement",
      title: "delivery_days from its docstring",
      subskills: ["return-or-print", "arguments"],
      prompt: [
        "The text in triple quotes under the `def` line is the function's docstring: what it must do, with example calls after `>>>` and the value each call returns on the line below.",
        "Write the body. Return the answer; do not print it.",
      ],
      starter: py`
        def delivery_days(km, express=False):
            """Return how many days a parcel takes to travel km kilometres.

            km is a whole number, at least 1. A van covers 300 km a day,
            and a part of a day counts as a full day. Express takes one
            day less, but never less than 1 day.

            >>> delivery_days(600)
            2
            >>> delivery_days(601)
            3
            >>> delivery_days(250, express=True)
            1
            """
            pass
      `,
      tests: [
        { call: "delivery_days(600)", expected: "2" },
        { call: "delivery_days(601)", expected: "3" },
        { call: "delivery_days(1)", expected: "1" },
        { call: "delivery_days(300)", expected: "1" },
        { call: "delivery_days(250, express=True)", expected: "1" },
        { call: "delivery_days(900, True)", expected: "2" },
        { call: "delivery_days(km=1201, express=True)", expected: "4" },
        { call: "type(delivery_days(450)).__name__", expected: "'int'" },
      ],
      reference: py`
        def delivery_days(km, express=False):
            days = (km + 299) // 300
            if express:
                days = days - 1
            if days < 1:
                days = 1
            return days
      `,
      alsoAccepted: [
        py`
          def delivery_days(km, express=False):
              days = km // 300
              if km % 300 != 0:
                  days += 1
              if express and days > 1:
                  days -= 1
              return days
        `,
      ],
      wrong: [
        {
          why: "Prints the answer instead of returning it, so every call gives back `None`.",
          code: py`
            def delivery_days(km, express=False):
                days = (km + 299) // 300
                if express:
                    days = days - 1
                if days < 1:
                    days = 1
                print(days)
          `,
        },
        {
          why: "Rounds down with `km // 300`, so a part of a day is lost: 601 km gives 2.",
          code: py`
            def delivery_days(km, express=False):
                days = km // 300
                if express:
                    days = days - 1
                if days < 1:
                    days = 1
                return days
          `,
        },
        {
          why: "Forgets the floor of 1 day for express, so a short express trip gives 0.",
          code: py`
            def delivery_days(km, express=False):
                days = (km + 299) // 300
                if express:
                    days = days - 1
                return days
          `,
        },
        {
          why: "Renames the second parameter, so a call that names `express` raises TypeError.",
          code: py`
            def delivery_days(km, fast=False):
                days = (km + 299) // 300
                if fast:
                    days = days - 1
                if days < 1:
                    days = 1
                return days
          `,
        },
      ],
    },
    {
      id: "rate-as-parameter",
      type: "implement",
      title: "with_vat without the global",
      subskills: ["local-or-global", "arguments"],
      prompt: [
        "A shop stores prices in pence. `with_vat` adds VAT at the rate held in the global `RATE`, so every caller gets 20 per cent.",
        "Some goods now use other rates. Change `with_vat` so the rate is a parameter called `rate`, which defaults to 20, and so the function no longer reads `RATE`. Callers that pass only `pence` must still get 20 per cent.",
      ],
      starter: py`
        RATE = 20

        def with_vat(pence):
            return pence + pence * RATE // 100
      `,
      tests: [
        { call: "with_vat(500)", expected: "600" },
        { call: "with_vat(500, 5)", expected: "525" },
        { call: "with_vat(500, rate=0)", expected: "500" },
        { call: "with_vat(999)", expected: "1198" },
        { call: "with_vat(rate=5, pence=2000)", expected: "2100" },
        {
          setup: "import solution\nsolution.RATE = 50",
          call: "with_vat(400, 25)",
          expected: "500",
        },
      ],
      reference: py`
        def with_vat(pence, rate=20):
            return pence + pence * rate // 100
      `,
      wrong: [
        {
          why: "Adds the parameter but still multiplies by the global `RATE`, so the rate passed in is ignored.",
          code: py`
            RATE = 20

            def with_vat(pence, rate=20):
                return pence + pence * RATE // 100
          `,
        },
        {
          why: "Gives `rate` no default, so a call with only `pence` raises TypeError.",
          code: py`
            def with_vat(pence, rate):
                return pence + pence * rate // 100
          `,
        },
        {
          why: "Puts `rate` first, so `with_vat(500, 5)` treats 500 as the rate and 5 as the price.",
          code: py`
            def with_vat(rate=20, pence=0):
                return pence + pence * rate // 100
          `,
        },
      ],
    },
    {
      id: "where-none-enters",
      type: "trigger",
      title: "Where does None come from?",
      subskills: ["return-or-print", "trace-a-call"],
      prompt: [
        "Each statement describes a short program and what it did.",
        "Name the expression where the surprising value first appears, and the words that decided it. Some statements need something else.",
      ],
      statements: [
        {
          text: "A helper `def half(n): print(n / 2)` prints 4.5, as hoped. The next line, `total = half(9) + 1`, crashes with a TypeError that mentions `NoneType`.",
          answer: "`half(9)`: it prints, then returns `None`",
          subconcept: "dsa.functions.functions-and-scope",
          why: '"Prints" is not the same as returning. The call gives back `None`, and `None + 1` fails.',
        },
        {
          text: "`ranked = scores.sort()` runs without complaint. The next line, `print(ranked[0])`, expects `ranked` to hold what `sort` returns, and crashes because it is `None`.",
          answer: "`scores.sort()`: it sorts the list in place and returns `None`",
          subconcept: "dsa.functions.functions-and-scope",
          why: "A method that changes its list returns `None`, like a function with no `return`. `scores` itself is sorted.",
        },
        {
          text: '`def sign(n):` returns `"plus"` when `n > 0` and `"minus"` when `n < 0`. A report built from it shows the word `None` beside a few readings.',
          answer: "`sign(0)`: no `return` runs when `n` is 0",
          subconcept: "dsa.functions.functions-and-scope",
          why: 'It "returns" only inside two branches; an input that skips both reaches the end of the body.',
        },
        {
          text: "`def add_fee(p): result = p + 3` should give back the price plus a fee, but the caller's `print(add_fee(10))` prints `None`.",
          answer: "The body of `add_fee`: it computes `result` and never returns it",
          subconcept: "dsa.functions.functions-and-scope",
          why: "`result` is a local name of that call and disappears with the frame. Only `return` hands it back.",
        },
        {
          text: "`def pay(hours, rate):` takes two arguments and returns `hours * rate`. The caller writes `pay(38)`, and the program stops with a TypeError before any line of `pay` runs.",
          answer: "Not `None`: the call gives one argument for two parameters",
          subconcept: "dsa.functions.functions-and-scope",
          why: '"Takes two arguments": matching fails before the frame is created, so the error names the missing `rate`.',
        },
        {
          text: "The caller's `basket` list loses its last item after `checkout(basket)` runs, though the caller never touched it. It seems to be modified inside the function.",
          answer: "Not `None`: aliasing, the parameter refers to the caller's list (DSA-B2.3)",
          subconcept: "dsa.sequences.mutability-and-aliasing",
          why: '"Modified inside the function": the parameter is a second name for the caller\'s list, DSA-B2.3.',
        },
        {
          text: "A price lookup crashes with a `KeyError` for a product that was added this morning.",
          answer: "Not `None`: needs the error read first (DSA-B3.2)",
          subconcept: "dsa.functions.reading-errors",
          why: '"Crashes with" a named error calls for reading the traceback, DSA-B3.2.',
        },
      ],
    },
    {
      id: "waiting-room",
      type: "scenario",
      title: "A clinic's waiting room",
      subskills: ["return-or-print", "arguments"],
      prompt: [
        "Write the two functions. You may change what is inside the brackets of a `def` line, but keep the names and their order.",
        "`show_queue(names)`: the screen in the waiting room shows the people waiting, one name per line, in the order of the list. An empty list shows nothing at all. The code that calls it needs nothing back, so a call gives `None`.",
        "`minutes_to_wait(ahead, each)`: someone has `ahead` people in front of them, and each of those takes `each` minutes. The calling code adds the wait to the time now, as in `now + minutes_to_wait(3, 15)`, and shows nothing itself, so nothing may appear on the screen. Most calls leave out `each`, as in `minutes_to_wait(3)`, and then it is 10 minutes. Both are whole numbers of 0 or more.",
      ],
      starter: py`
        def show_queue(names):
            pass


        def minutes_to_wait(ahead, each):
            pass
      `,
      tests: [
        {
          setup:
            'import io, contextlib\nbuf = io.StringIO()\nwith contextlib.redirect_stdout(buf):\n    got = show_queue(["Ana", "Raj", "Lee"])',
          call: "(got, buf.getvalue().splitlines())",
          expected: "(None, ['Ana', 'Raj', 'Lee'])",
        },
        {
          setup:
            "import io, contextlib\nbuf = io.StringIO()\nwith contextlib.redirect_stdout(buf):\n    got = show_queue([])",
          call: "(got, buf.getvalue())",
          expected: "(None, '')",
        },
        { call: "540 + minutes_to_wait(3, 15)", expected: "585" },
        { call: "minutes_to_wait(4)", expected: "40" },
        { call: "minutes_to_wait(0)", expected: "0" },
        { call: "minutes_to_wait(5, 0)", expected: "0" },
        { call: "minutes_to_wait(2, each=20)", expected: "40" },
        {
          setup:
            "import io, contextlib\nbuf = io.StringIO()\nwith contextlib.redirect_stdout(buf):\n    got = minutes_to_wait(2, 7)",
          call: "(got, buf.getvalue())",
          expected: "(14, '')",
        },
      ],
      reference: py`
        def show_queue(names):
            for name in names:
                print(name)


        def minutes_to_wait(ahead, each=10):
            return ahead * each
      `,
      alsoAccepted: [
        py`
          def show_queue(names):
              i = 0
              while i < len(names):
                  print(names[i])
                  i += 1
              return None


          def minutes_to_wait(ahead, each=10):
              total = 0
              for _ in range(ahead):
                  total += each
              return total
        `,
        py`
          def show_queue(names):
              if len(names) > 0:
                  print("\n".join(names))


          def minutes_to_wait(ahead, each=None):
              if each is None:
                  each = 10
              wait = ahead * each
              return wait
        `,
      ],
      wrong: [
        {
          why: "Prints the wait instead of returning it, so `540 + minutes_to_wait(3, 15)` adds a number to `None`.",
          code: py`
            def show_queue(names):
                for name in names:
                    print(name)


            def minutes_to_wait(ahead, each=10):
                print(ahead * each)
          `,
        },
        {
          why: "Returns the names instead of printing them, so the screen stays empty.",
          code: py`
            def show_queue(names):
                return names


            def minutes_to_wait(ahead, each=10):
                return ahead * each
          `,
        },
        {
          why: "Leaves `each` without a value of its own, so `minutes_to_wait(4)` raises TypeError.",
          code: py`
            def show_queue(names):
                for name in names:
                    print(name)


            def minutes_to_wait(ahead, each):
                return ahead * each
          `,
        },
        {
          why: "Sets `each = 10` inside the body, which replaces the value the caller passed.",
          code: py`
            def show_queue(names):
                for name in names:
                    print(name)


            def minutes_to_wait(ahead, each=10):
                each = 10
                return ahead * each
          `,
        },
      ],
    },
    {
      id: "late-trains",
      type: "scenario",
      title: "The late trains board",
      subskills: ["local-or-global"],
      prompt: [
        "A station lists its late trains. `trains` is a list of `(name, minutes)` tuples, and a train is late when it is more than 5 minutes behind.",
        "`late_trains(trains)` should return a list of the names of the late trains in `trains`, in order. The first call of the day is right, but later calls also show trains from earlier calls.",
        "Fix the code so that each call answers only for the trains it is given. The station keeps the list from every call, so a later call must not change a list that was returned before.",
      ],
      starter: py`
        late = []


        def late_trains(trains):
            for name, minutes in trains:
                if minutes > 5:
                    late.append(name)
            return late
      `,
      tests: [
        {
          call: 'late_trains([("Leeds", 12), ("York", 5), ("Hull", 6)])',
          expected: "['Leeds', 'Hull']",
        },
        {
          setup: 'late_trains([("Leeds", 12)])',
          call: 'late_trains([("Bath", 9)])',
          expected: "['Bath']",
        },
        {
          setup: 'first = late_trains([("Leeds", 12)])\nsecond = late_trains([("Bath", 9)])',
          call: "(first, second)",
          expected: "(['Leeds'], ['Bath'])",
        },
        { setup: 'late_trains([("Leeds", 12)])', call: "late_trains([])", expected: "[]" },
      ],
      reference: py`
        def late_trains(trains):
            late = []
            for name, minutes in trains:
                if minutes > 5:
                    late.append(name)
            return late
      `,
      alsoAccepted: [
        py`
          late = []


          def late_trains(trains):
              found = []
              for name, minutes in trains:
                  if minutes > 5:
                      found.append(name)
              return found
        `,
        py`
          def late_trains(trains):
              names = []
              for train in trains:
                  if train[1] > 5:
                      names = names + [train[0]]
              return names
        `,
      ],
      wrong: [
        {
          why: "Empties the one shared list at the start of each call, so the list returned by an earlier call changes too.",
          code: py`
            late = []


            def late_trains(trains):
                while len(late) > 0:
                    late.pop()
                for name, minutes in trains:
                    if minutes > 5:
                        late.append(name)
                return late
          `,
        },
        {
          why: "Returns a copy but still collects in the list outside the function, so names from earlier calls stay.",
          code: py`
            late = []


            def late_trains(trains):
                for name, minutes in trains:
                    if minutes > 5:
                        late.append(name)
                return late[:]
          `,
        },
        {
          why: "Assigns to `late` inside the function without starting it there, so it is a local name with no value yet and Python raises `UnboundLocalError`.",
          code: py`
            late = []


            def late_trains(trains):
                for name, minutes in trains:
                    if minutes > 5:
                        late = late + [name]
                return late
          `,
        },
        {
          why: "Starts the list inside the loop, so only the last train can be on it.",
          code: py`
            def late_trains(trains):
                late = []
                for name, minutes in trains:
                    late = []
                    if minutes > 5:
                        late.append(name)
                return late
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "frames", type: "frames" }],
    programs: [
      {
        id: "bill",
        code: py`
          def tip(amount, percent=10):
              extra = amount * percent // 100
              return extra

          def bill(food, drinks):
              subtotal = food + drinks
              total = subtotal + tip(subtotal)
              return total

          paid = bill(food, drinks)
        `,
        bind: [{ type: "frames" }],
      },
      {
        id: "fare",
        code: py`
          def fare(km, night=False, rate=2):
              cost = km * rate
              if night:
                  cost = cost + 5
              return cost

          day = fare(8)
          late = fare(3, night=True)
        `,
        bind: [{ type: "frames" }],
      },
    ],
    presets: [
      {
        id: "A",
        label: "food = 40, drinks = 12",
        program: "bill",
        setup: "food = 40\ndrinks = 12",
        lines: "all",
        steps: [
          {
            line: 1,
            caption:
              "Define `tip`: the name is bound to a function, and its body does not run yet.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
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
            caption: "Define `bill`. Nothing has been called so far.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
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
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 5,
              },
            ],
            caption: "Call `bill(40, 12)`: a new frame binds `food` to 40 and `drinks` to 12.",
            ask: {
              kind: "choice",
              prompt: "How many frames are active now, counting the global one?",
              options: ["1", "2", "3"],
              answer: "2",
              check: {
                expr: "len(call_stack())",
                expected: "2",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 6,
              },
            ],
            caption: "Bind `subtotal` to 52 in `bill`'s frame.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                      {
                        name: "subtotal",
                        value: 52,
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
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 7,
              },
              {
                function: "tip",
                line: 1,
              },
            ],
            caption:
              "Call `tip(52)`: a third frame binds `amount` to 52, and `percent` takes its default.",
            ask: {
              kind: "value",
              prompt: "What is `percent` in the new frame?",
              answer: "10",
              check: {
                expr: "percent",
                expected: "10",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                      {
                        name: "subtotal",
                        value: 52,
                      },
                    ],
                  },
                  {
                    name: "tip",
                    vars: [
                      {
                        name: "amount",
                        value: 52,
                      },
                      {
                        name: "percent",
                        value: 10,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 7,
              },
              {
                function: "tip",
                line: 2,
              },
            ],
            caption: "`52 * 10 // 100` is 5, bound to `extra` in `tip`'s frame.",
            ask: {
              kind: "value",
              prompt: "What is `extra`?",
              answer: "5",
              check: {
                expr: "extra",
                expected: "5",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                      {
                        name: "subtotal",
                        value: 52,
                      },
                    ],
                  },
                  {
                    name: "tip",
                    vars: [
                      {
                        name: "amount",
                        value: 52,
                      },
                      {
                        name: "percent",
                        value: 10,
                      },
                      {
                        name: "extra",
                        value: 5,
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
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 7,
              },
              {
                function: "tip",
                line: 3,
              },
            ],
            caption: "`tip` returns 5.",
            returns: 5,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                      {
                        name: "subtotal",
                        value: 52,
                      },
                    ],
                  },
                  {
                    name: "tip",
                    vars: [
                      {
                        name: "amount",
                        value: 52,
                      },
                      {
                        name: "percent",
                        value: 10,
                      },
                      {
                        name: "extra",
                        value: 5,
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
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 7,
              },
            ],
            caption:
              "Back in `bill`, the call has become 5, so `total` is 57. `tip`'s frame is gone.",
            ask: {
              kind: "value",
              prompt: "What is `total`?",
              answer: "57",
              check: {
                expr: "total",
                expected: "57",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                      {
                        name: "subtotal",
                        value: 52,
                      },
                      {
                        name: "total",
                        value: 57,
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
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 8,
              },
            ],
            caption: "`bill` returns 57.",
            returns: 57,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                      {
                        name: "subtotal",
                        value: 52,
                      },
                      {
                        name: "total",
                        value: 57,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 10,
            caption:
              "`bill`'s frame is gone and the global `paid` is 57. The global `food` and `drinks` never changed.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 40,
                      },
                      {
                        name: "drinks",
                        value: 12,
                      },
                      {
                        name: "paid",
                        value: 57,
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
        label: "food = 18, drinks = 9",
        program: "bill",
        setup: "food = 18\ndrinks = 9",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "Define `tip`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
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
            caption: "Define `bill`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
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
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 5,
              },
            ],
            caption:
              "Call `bill(18, 9)`. Its `food` and `drinks` are new names in its own frame, separate from the global ones.",
            ask: {
              kind: "choice",
              prompt: "Which frame does the name `food` on line 6 read from?",
              options: ["global", "bill"],
              answer: "bill",
              check: {
                expr: "call_stack()[-1]",
                expected: "'bill'",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 6,
              },
            ],
            caption: "Bind `subtotal` to 27.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                      {
                        name: "subtotal",
                        value: 27,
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
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 7,
              },
              {
                function: "tip",
                line: 1,
              },
            ],
            caption: "Call `tip(27)`, with `percent` at its default, 10.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                      {
                        name: "subtotal",
                        value: 27,
                      },
                    ],
                  },
                  {
                    name: "tip",
                    vars: [
                      {
                        name: "amount",
                        value: 27,
                      },
                      {
                        name: "percent",
                        value: 10,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 7,
              },
              {
                function: "tip",
                line: 2,
              },
            ],
            caption: "`27 * 10 // 100` is 2: `//` drops the fraction.",
            ask: {
              kind: "value",
              prompt: "What is `extra`?",
              answer: "2",
              check: {
                expr: "extra",
                expected: "2",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                      {
                        name: "subtotal",
                        value: 27,
                      },
                    ],
                  },
                  {
                    name: "tip",
                    vars: [
                      {
                        name: "amount",
                        value: 27,
                      },
                      {
                        name: "percent",
                        value: 10,
                      },
                      {
                        name: "extra",
                        value: 2,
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
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 7,
              },
              {
                function: "tip",
                line: 3,
              },
            ],
            caption: "`tip` returns 2.",
            returns: 2,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                      {
                        name: "subtotal",
                        value: 27,
                      },
                    ],
                  },
                  {
                    name: "tip",
                    vars: [
                      {
                        name: "amount",
                        value: 27,
                      },
                      {
                        name: "percent",
                        value: 10,
                      },
                      {
                        name: "extra",
                        value: 2,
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
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 7,
              },
            ],
            caption: "`total` is 27 + 2, which is 29.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                      {
                        name: "subtotal",
                        value: 27,
                      },
                      {
                        name: "total",
                        value: 29,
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
                function: "<module>",
                line: 10,
              },
              {
                function: "bill",
                line: 8,
              },
            ],
            caption: "`bill` returns 29.",
            returns: 29,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                    ],
                  },
                  {
                    name: "bill",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                      {
                        name: "subtotal",
                        value: 27,
                      },
                      {
                        name: "total",
                        value: 29,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 10,
            caption: "The global `paid` is 29.",
            ask: {
              kind: "value",
              prompt: "What is `paid`?",
              answer: "29",
              check: {
                expr: "paid",
                expected: "29",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "food",
                        value: 18,
                      },
                      {
                        name: "drinks",
                        value: 9,
                      },
                      {
                        name: "paid",
                        value: 29,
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
        id: "C",
        label: "fare(8) and fare(3, night=True)",
        program: "fare",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "Define `fare`, whose last two parameters have defaults.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [],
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
                function: "<module>",
                line: 7,
              },
              {
                function: "fare",
                line: 1,
              },
            ],
            caption: "Call `fare(8)`: `km` is 8, and `night` and `rate` take their defaults.",
            ask: {
              kind: "choice",
              prompt: "What is `night` in the new frame?",
              options: ["False", "True"],
              answer: "False",
              check: {
                expr: "night",
                expected: "False",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "fare",
                    vars: [
                      {
                        name: "km",
                        value: 8,
                      },
                      {
                        name: "night",
                        value: false,
                      },
                      {
                        name: "rate",
                        value: 2,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "<module>",
                line: 7,
              },
              {
                function: "fare",
                line: 2,
              },
            ],
            caption: "`cost` is 8 * 2, which is 16.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "fare",
                    vars: [
                      {
                        name: "km",
                        value: 8,
                      },
                      {
                        name: "night",
                        value: false,
                      },
                      {
                        name: "rate",
                        value: 2,
                      },
                      {
                        name: "cost",
                        value: 16,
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
                function: "<module>",
                line: 7,
              },
              {
                function: "fare",
                line: 3,
              },
            ],
            caption: "`night` is False, so the surcharge is skipped.",
            result: {
              expr: "night",
              value: false,
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "fare",
                    vars: [
                      {
                        name: "km",
                        value: 8,
                      },
                      {
                        name: "night",
                        value: false,
                      },
                      {
                        name: "rate",
                        value: 2,
                      },
                      {
                        name: "cost",
                        value: 16,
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
                function: "<module>",
                line: 7,
              },
              {
                function: "fare",
                line: 5,
              },
            ],
            caption: "Return 16.",
            returns: 16,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [],
                  },
                  {
                    name: "fare",
                    vars: [
                      {
                        name: "km",
                        value: 8,
                      },
                      {
                        name: "night",
                        value: false,
                      },
                      {
                        name: "rate",
                        value: 2,
                      },
                      {
                        name: "cost",
                        value: 16,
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
            caption: "The frame is gone and `day` is 16.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "day",
                        value: 16,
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
                function: "<module>",
                line: 8,
              },
              {
                function: "fare",
                line: 1,
              },
            ],
            caption:
              "Call `fare(3, night=True)` in a fresh frame. `night` is set by name and `rate` keeps its default.",
            ask: {
              kind: "value",
              prompt: "What is `rate` in the new frame?",
              answer: "2",
              check: {
                expr: "rate",
                expected: "2",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "day",
                        value: 16,
                      },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      {
                        name: "km",
                        value: 3,
                      },
                      {
                        name: "night",
                        value: true,
                      },
                      {
                        name: "rate",
                        value: 2,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "<module>",
                line: 8,
              },
              {
                function: "fare",
                line: 2,
              },
            ],
            caption: "`cost` is 3 * 2, which is 6.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "day",
                        value: 16,
                      },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      {
                        name: "km",
                        value: 3,
                      },
                      {
                        name: "night",
                        value: true,
                      },
                      {
                        name: "rate",
                        value: 2,
                      },
                      {
                        name: "cost",
                        value: 6,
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
                function: "<module>",
                line: 8,
              },
              {
                function: "fare",
                line: 3,
              },
            ],
            caption: "`night` is True this time.",
            result: {
              expr: "night",
              value: true,
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "day",
                        value: 16,
                      },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      {
                        name: "km",
                        value: 3,
                      },
                      {
                        name: "night",
                        value: true,
                      },
                      {
                        name: "rate",
                        value: 2,
                      },
                      {
                        name: "cost",
                        value: 6,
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
                function: "<module>",
                line: 8,
              },
              {
                function: "fare",
                line: 4,
              },
            ],
            caption: "Add the night surcharge: `cost` is 11.",
            ask: {
              kind: "value",
              prompt: "What is `cost` now?",
              answer: "11",
              check: {
                expr: "cost",
                expected: "11",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "day",
                        value: 16,
                      },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      {
                        name: "km",
                        value: 3,
                      },
                      {
                        name: "night",
                        value: true,
                      },
                      {
                        name: "rate",
                        value: 2,
                      },
                      {
                        name: "cost",
                        value: 11,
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
                function: "<module>",
                line: 8,
              },
              {
                function: "fare",
                line: 5,
              },
            ],
            caption: "Return 11.",
            returns: 11,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "day",
                        value: 16,
                      },
                    ],
                  },
                  {
                    name: "fare",
                    vars: [
                      {
                        name: "km",
                        value: 3,
                      },
                      {
                        name: "night",
                        value: true,
                      },
                      {
                        name: "rate",
                        value: 2,
                      },
                      {
                        name: "cost",
                        value: 11,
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
            caption:
              "`late` is 11. Each call had its own frame, so the first call's `cost` never got in the way.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "day",
                        value: 16,
                      },
                      {
                        name: "late",
                        value: 11,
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
    ],
  },

  problems: [],

  exercises: [
    {
      id: "average-and-above",
      kind: "code",
      title: "average(nums) and above_average(nums)",
      subskills: ["return-or-print", "trace-a-call"],
      statement: [
        "A teacher wants to see which test marks beat the class mean.",
        "Write `average(nums)`, which returns the mean of a non-empty list of numbers as a float, and `above_average(nums)`, which returns a new list of the numbers strictly above the mean, in their original order.",
        "`above_average` must get the mean by calling `average`, not by working it out again.",
      ],
      starter: py`
        def average(nums):
            pass

        def above_average(nums):
            pass
      `,
      tests: [
        { call: "average([2, 4, 9])", expected: "5.0" },
        { call: "average([3])", expected: "3.0" },
        { call: "type(average([2, 4])).__name__", expected: "'float'" },
        { call: "above_average([2, 4, 9])", expected: "[9]" },
        { call: "above_average([5, 5])", expected: "[]" },
        { call: "above_average([-4, 0, 1])", expected: "[0, 1]" },
        { call: "above_average([7, 1, 8, 2])", expected: "[7, 8]" },
        {
          setup: "import solution\nsolution.average = lambda nums: 0",
          call: "above_average([5, 10, 20])",
          expected: "[5, 10, 20]",
        },
      ],
      reference: py`
        def average(nums):
            total = 0
            for x in nums:
                total += x
            return total / len(nums)

        def above_average(nums):
            mean = average(nums)
            out = []
            for x in nums:
                if x > mean:
                    out.append(x)
            return out
      `,
      alsoAccepted: [
        py`
          def average(nums):
              return sum(nums) / len(nums)

          def above_average(nums):
              out = []
              for x in nums:
                  if x > average(nums):
                      out.append(x)
              return out
        `,
      ],
      wrong: [
        {
          why: "Uses `//` in `average`, so the mean is an int and loses its fraction.",
          code: py`
            def average(nums):
                return sum(nums) // len(nums)

            def above_average(nums):
                mean = average(nums)
                out = []
                for x in nums:
                    if x > mean:
                        out.append(x)
                return out
          `,
        },
        {
          why: "`average` prints the mean instead of returning it, so `above_average` compares numbers with `None` and crashes.",
          code: py`
            def average(nums):
                print(sum(nums) / len(nums))

            def above_average(nums):
                mean = average(nums)
                out = []
                for x in nums:
                    if x > mean:
                        out.append(x)
                return out
          `,
        },
        {
          why: "Writes `>=`, so numbers equal to the mean are kept: `[5, 5]` gives both.",
          code: py`
            def average(nums):
                return sum(nums) / len(nums)

            def above_average(nums):
                mean = average(nums)
                out = []
                for x in nums:
                    if x >= mean:
                        out.append(x)
                return out
          `,
        },
        {
          why: "Works the mean out again inside `above_average` instead of calling `average`.",
          code: py`
            def average(nums):
                return sum(nums) / len(nums)

            def above_average(nums):
                mean = sum(nums) / len(nums)
                out = []
                for x in nums:
                    if x > mean:
                        out.append(x)
                return out
          `,
        },
      ],
    },
    {
      id: "print-to-return",
      kind: "code",
      title: "longest_name returns, not prints",
      subskills: ["return-or-print"],
      statement: [
        "`longest_name(names)` finds the longest name in a list, keeping the first one on a tie, and an empty string for an empty list. It prints its answer, so other code cannot use it.",
        "Change it so that it returns the name and prints nothing.",
      ],
      starter: py`
        def longest_name(names):
            best = ""
            for name in names:
                if len(name) > len(best):
                    best = name
            print(best)
      `,
      tests: [
        { call: 'longest_name(["Bo", "Alys", "Kit"])', expected: "'Alys'" },
        { call: 'longest_name(["Ann", "Bob"])', expected: "'Ann'" },
        { call: "longest_name([])", expected: "''" },
        { call: 'longest_name(["Jo", "Mae", "Rosa"])', expected: "'Rosa'" },
        {
          setup:
            'import io, contextlib\nbuf = io.StringIO()\nwith contextlib.redirect_stdout(buf):\n    got = longest_name(["Al", "Ida"])',
          call: "(got, buf.getvalue())",
          expected: "('Ida', '')",
        },
      ],
      reference: py`
        def longest_name(names):
            best = ""
            for name in names:
                if len(name) > len(best):
                    best = name
            return best
      `,
      wrong: [
        {
          why: "Keeps the `print` and adds a `return`, so the answer is still shown on the screen.",
          code: py`
            def longest_name(names):
                best = ""
                for name in names:
                    if len(name) > len(best):
                        best = name
                print(best)
                return best
          `,
        },
        {
          why: "Puts the `return` inside the loop, so the call ends after the first name.",
          code: py`
            def longest_name(names):
                best = ""
                for name in names:
                    if len(name) > len(best):
                        best = name
                    return best
          `,
        },
        {
          why: "Returns what `print` gives back, which is `None`.",
          code: py`
            def longest_name(names):
                best = ""
                for name in names:
                    if len(name) > len(best):
                        best = name
                return print(best)
          `,
        },
      ],
    },
    {
      id: "clamp",
      kind: "code",
      title: "clamp(x, low=0, high=100)",
      subskills: ["arguments"],
      statement: [
        "A volume slider must stay inside a range.",
        "Write `clamp(x, low=0, high=100)`, which returns `low` when `x` is below `low`, `high` when `x` is above `high`, and `x` otherwise. Callers may pass `low` and `high` by position or by name.",
      ],
      starter: py`
        def clamp(x, low=0, high=100):
            pass
      `,
      tests: [
        { call: "clamp(150)", expected: "100" },
        { call: "clamp(-5)", expected: "0" },
        { call: "clamp(50)", expected: "50" },
        { call: "clamp(100)", expected: "100" },
        { call: "clamp(5, 10)", expected: "10" },
        { call: "clamp(5, high=3)", expected: "3" },
        { call: "clamp(x=7, high=9, low=8)", expected: "8" },
        { call: "clamp(20, 10, 30)", expected: "20" },
      ],
      reference: py`
        def clamp(x, low=0, high=100):
            if x < low:
                return low
            elif x > high:
                return high
            else:
                return x
      `,
      alsoAccepted: [
        py`
          def clamp(x, low=0, high=100):
              return min(max(x, low), high)
        `,
      ],
      wrong: [
        {
          why: "Swaps the order of the parameters, so `clamp(5, 10)` sets `high` to 10 instead of `low`.",
          code: py`
            def clamp(x, high=100, low=0):
                if x < low:
                    return low
                elif x > high:
                    return high
                else:
                    return x
          `,
        },
        {
          why: "Has no `return` for a value inside the range, so `clamp(50)` gives `None`.",
          code: py`
            def clamp(x, low=0, high=100):
                if x < low:
                    return low
                if x > high:
                    return high
          `,
        },
        {
          why: "Ignores the parameters and tests the fixed numbers 0 and 100, so a caller's range is never used.",
          code: py`
            def clamp(x, low=0, high=100):
                if x < 0:
                    return 0
                elif x > 100:
                    return 100
                else:
                    return x
          `,
        },
      ],
    },
  ],

  defence: [
    '"Does your function return its answer or print it, and what would a caller get if you swapped one for the other?"',
    '"Which of your parameters have defaults, and what happens if a caller passes the arguments in a different order?"',
    '"At the line you are on now, which names are local and which come from outside the function?"',
    '"Which input reaches the end of your function without a `return`, and what does the caller get then?"',
  ],
} satisfies SubconceptInput;
