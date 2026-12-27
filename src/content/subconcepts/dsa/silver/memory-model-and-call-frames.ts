// DSA-S1.1 Memory Model, Frames and Copying: the first Silver subconcept.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.python-in-depth.memory-model-and-call-frames",
  code: "DSA-S1.1",
  track: "dsa",
  tier: "silver",
  subtier: 1,
  pattern: "Python in Depth",
  name: "Memory Model, Frames and Copying",
  summary:
    "Trace Python as names that refer to objects across a stack of call frames, so a changed argument, a mutable default, a repeated row or a shallow copy stops being a surprise.",
  buildsOn: ["dsa.sequences.mutability-and-aliasing", "dsa.functions.functions-and-scope"],
  followedBy: [
    "dsa.object-oriented-programming.classes-and-instances",
    "dsa.recursion.recursion-fundamentals",
    "dsa.matrices.matrix-index-manipulation",
    "dsa.program-structure.modules-and-imports",
    "dsa.two-pointers.read-and-write-pointers",
  ],

  triggers: [
    "what does this print after the call",
    "default argument",
    "changing one row changed all of them",
    "deep copy",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: 'Every value in Python is an object with an id, a type and a value. A name is a reference to one object, never a box that holds it. `is` compares ids and `==` compares values: after `s = "ok"` and `r = s`, `r is s` stays true until either name is rebound.',
      },
      {
        kind: "text",
        text: "Each call pushes a frame onto the call stack. The frame binds every parameter to the object the caller passed, then holds the call's other local names. When the call returns, its frame is popped, but an object another name still refers to lives on. Rebinding a parameter changes only its own frame; mutating the object it refers to is seen through every name for that object.",
      },
      {
        kind: "text",
        text: "A default value is evaluated once, when the `def` statement runs, and every call that leaves the argument out gets that same object. The usual guard is `None` as the default, with a new object made inside the body.",
      },
      {
        kind: "text",
        text: "`*` on a list repeats references, not objects. `[{}] * 3` is one dictionary three times over, so an update made through any position shows at all three.",
      },
      {
        kind: "text",
        text: "`x[:]`, `list(x)` and `copy.copy(x)` make a shallow copy: a new outer list whose items are the same objects as before. `copy.deepcopy(x)` also copies every mutable object inside it, all the way down.",
      },
    ],
    links: [
      {
        title: "Python Programming FAQ",
        url: "https://docs.python.org/3/faq/programming.html",
        note: 'the questions "Why are default values shared between objects?", "Why did changing list \'y\' also change list \'x\'?", "How do I copy an object in Python?" and "How do I create a multidimensional list?"',
      },
      {
        title: "Python library: copy",
        url: "https://docs.python.org/3/library/copy.html",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "id-type-value",
        title: "Id, type and value",
        statement:
          "Describe an object as an id, a type and a value, and a variable as a reference to one.",
        opening:
          '"After `m = [44]`, `k = m` and `m += [45]`, do `m` and `k` still refer to one object? Describe each object involved by its id, type and value."',
        level4:
          '"Yes, one object. `m = [44]` creates a list object with some id, type list and value [44], and binds m to it. `k = m` binds k to that same object, so `k is m` is True. `+=` on a list extends it in place, so the id stays the same and the value becomes [44, 45], seen through both names. Had I written `m = m + [45]`, Python would build a second list with a new id and rebind only m, so k would still show [44]. A name has no type of its own; only the object has one. With a tuple or an int, `+=` cannot change the object, so it always rebinds the name to a new one."',
        belowLevel4:
          "The player says `k` is a copy, or treats `+=` on a list the same as `m = m + [...]`.",
        followUps: [
          {
            when: "The player says `k` still shows the old list.",
            ask: '"What does `k is m` give after the `+=` line? Would `id(m)` be the same before and after?"',
          },
        ],
      },
      {
        id: "call-stack",
        title: "The call stack",
        statement: "Give the call stack at a given line, with one frame per active call.",
        opening:
          '"`main` calls `parse`, which calls `clean` twice inside a loop. After `parse` returns, `main` calls `save`. List the call stack at the first line of `save`."',
        level4:
          '"Three frames: the module frame at the bottom, then main, then save on top. parse and both clean frames are gone. Each call gets its own frame, pushed when the call starts and popped when it returns, so the two clean calls were never on the stack together, and the deepest the stack got was four frames, with clean on top of parse and main. The locals of parse went with its frame, but an object it returned lives on if main bound a name to it. If save raised an error now, the traceback would list exactly these frames, outermost first."',
        belowLevel4:
          "The player lists every function that has run so far, or puts both `clean` calls on the stack at once.",
        followUps: [
          {
            when: "The player keeps `parse` on the stack.",
            ask: '"Which line of `parse` would run next if its frame were still there?"',
          },
        ],
      },
      {
        id: "binding-arguments",
        title: "Arguments are bindings",
        statement: "Explain argument passing as binding a parameter name to the caller's object.",
        opening:
          '"`def refill(bag): bag = bag + [13]` is called as `refill(stock)`. Does `stock` change? What if the body is `bag += [13]` instead?"',
        level4:
          '"The call binds the parameter bag to the same list object that stock refers to; nothing is copied. `bag = bag + [13]` builds a new list and rebinds only the local name bag, so stock is unchanged, and the new list is lost when the frame is popped, because refill returns None. `bag += [13]` extends the shared list in place, so stock changes. It is the same rule as assignment: rebinding a parameter never reaches the caller, and mutating the object it refers to always does. If I want the caller to get a new list without mutating, I return it and the caller rebinds. With an int or a string there is nothing to mutate, so the caller never sees a change."',
        belowLevel4:
          'The player says Python passes "by value" or "by reference" and cannot say what happens on rebinding against mutating.',
        followUps: [
          {
            when: "The player says `stock` changes in both cases.",
            ask: '"After `bag = bag + [13]`, which object does `bag` refer to, and which does `stock`?"',
          },
        ],
      },
      {
        id: "mutable-default",
        title: "Mutable defaults",
        statement: "Predict the behaviour of a mutable default argument across several calls.",
        opening:
          '"`def queue_up(job, waiting=[])` appends `job` to `waiting` and returns it. You run `r = queue_up(31)`, then `r.clear()`, then `queue_up(33)`. What does the last call return, and what is `r` now?"',
        level4:
          '"Both are [33], because they are one list. The default list is made once, when the def statement runs, and kept with the function. The first call appends 31 to it and returns that same object, so r refers to the default itself. `r.clear()` empties the default, and the next call that leaves out waiting appends 33 to it. So any caller holding a returned list can change what later calls start with, and every call that leaves out waiting adds one item to the same list. The fix is `waiting=None` with `if waiting is None: waiting = []` in the body, which makes a new list on each call. An `or []` guard is wrong when the caller passes an empty list on purpose, because it swaps in a different one. An int or string default is safe, because it cannot be mutated."',
        belowLevel4:
          "The player expects a fresh empty list on every call, or cannot say when the default is created.",
        followUps: [
          {
            when: "The player says the last call returns `[31, 33]`.",
            ask: '"Which object does `r` refer to after the first call, and what did `r.clear()` empty?"',
          },
        ],
      },
      {
        id: "repeated-row",
        title: "Repeated rows",
        statement: "Explain why `[[0] * n] * m` creates one row referenced m times.",
        opening:
          '"`chart = [["."] * 4] * 5`, then `chart[4][3] = "Q"`. What does `chart` look like now, and how many list objects are there?"',
        level4:
          '"Every row ends in Q: `[".", ".", ".", "Q"]` five times. The inner `* 4` repeats a reference to the string "." four times, which is harmless because a string cannot change. The outer `* 5` repeats a reference to the one row list five times, so there are two list objects: the outer list and one row. Writing chart[4][3] changes that one row, which all five positions refer to. For independent rows I build a new row on each turn of a loop, which gives five rows and the outer list, six list objects. The bug stays hidden until something mutates a row: `chart[4] = [...]` would rebind one position only and look fine."',
        belowLevel4: "The player says only the last row changes, or cannot count the list objects.",
        followUps: [
          {
            when: "The player says only `chart[4]` changes.",
            ask: '"What does `chart[0] is chart[4]` give?"',
          },
        ],
      },
      {
        id: "shallow-deep",
        title: "Shallow or deep copy",
        statement: "Distinguish a shallow copy from a deep copy by which inner objects are shared.",
        opening:
          '"`teams = [["ivy", "max"], ["sol"]]`. You take `a = list(teams)` and `b = copy.deepcopy(teams)`, then run `teams[1].append("kai")`. What do `a` and `b` show?"',
        level4:
          '"a shows kai and b does not. `list(teams)` is a shallow copy: a new outer list whose two items are the same inner lists, so `a[1] is teams[1]` is True and the append shows through a. deepcopy copies the inner lists too, so b keeps its own `[["ivy", "max"], ["sol"]]`. Had I written `teams[1] = ["kai"]` instead, a would not change either, because that rebinds a position of the outer list only. A shallow copy is enough when the items are immutable, like numbers or strings. deepcopy does more work, because it copies every object inside, so I use it only when inner objects will be mutated."',
        belowLevel4:
          "The player says any copy is independent, or cannot say which objects a shallow copy shares.",
      },
    ],
  },

  drills: [
    {
      id: "nested-calls",
      type: "trace",
      title: "Three calls share one log",
      subskills: ["call-stack", "binding-arguments", "repeated-row"],
      prompt: [
        "`run` calls `stage`, which calls `record`, and all three work on one list. Lines 17 and 18 then put that list into a small grid.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:multi-class",
      program: py`
        def record(log, item):
            log.append(item)
            return len(log)

        def stage(log, item):
            n = record(log, item)
            log = log + ["!"]
            return n

        def run(items):
            log = []
            for item in items:
                stage(log, item)
            return log

        result = run(["p", "q"])
        board = [result] * 2
        board[0].append("r")
        print(result, len(board[1]))
      `,
      checkpoints: [
        {
          question:
            "Give the call stack, outermost first, the first time line 2 is about to run. Give the function names, separated by commas, starting with `module`.",
          answer:
            "The module frame, then `run`, `stage` and `record`: four frames, one per active call.",
          check: {
            kind: "value",
            expr: "call_stack()",
            expected: "['<module>', 'run', 'stage', 'record']",
            at: { line: 2, hit: 1 },
          },
        },
        {
          question: "What is `log` in `stage` once line 7 has run for the first time?",
          answer:
            "`['p', '!']`, a new list. `stage` rebound its own `log`; the list in `run` is still `['p']`.",
          check: {
            kind: "value",
            expr: "log",
            expected: "['p', '!']",
            at: { line: 7, moment: "after", hit: 1 },
          },
        },
        {
          question: "What is `log` in `run` when it returns?",
          answer: "`['p', 'q']`. Both appends in `record` reached it; neither `'!'` did.",
          check: {
            kind: "value",
            expr: "log",
            expected: "['p', 'q']",
            at: { line: 14 },
          },
        },
        {
          question: "What does `stage` return on its second call?",
          answer: "`2`: `record` has just appended `'q'` to a list that already held `'p'`.",
          check: { kind: "value", expr: "n", expected: "2", at: { line: 8, hit: 2 } },
        },
        {
          question: "After line 18, is `board[1]` the same object as `result`?",
          answer: "Yes. `[result] * 2` holds two references to the one list `result` names.",
          check: {
            kind: "value",
            expr: "board[1] is result",
            expected: "True",
            at: { line: 19 },
          },
        },
        {
          question: "What is printed?",
          answer: "`['p', 'q', 'r'] 3`",
          check: { kind: "stdout", expected: "['p', 'q', 'r'] 3\n" },
        },
      ],
    },
    {
      id: "stack-at-each-line",
      type: "trace",
      title: "The stack while audit runs",
      subskills: ["call-stack"],
      prompt: [
        "`audit` calls `gather`, which calls `tidy` once per tag, and then calls `tally`.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:multi-class",
      program: py`
        def tidy(tag):
            return tag.lower()

        def gather(raw):
            tags = []
            for t in raw:
                tags.append(tidy(t))
            return tags

        def tally(tags):
            return len(set(tags))

        def audit(raw):
            tags = gather(raw)
            n = tally(tags)
            return n

        print(audit(["Ox", "ox", "Elk"]))
      `,
      checkpoints: [
        {
          question:
            "Give the call stack, outermost first, the first time line 2 runs. Give the function names, separated by commas, starting with `module`.",
          answer: "The module frame, then `audit`, `gather` and `tidy`.",
          check: {
            kind: "value",
            expr: "call_stack()",
            expected: "['<module>', 'audit', 'gather', 'tidy']",
            at: { line: 2, hit: 1 },
          },
        },
        {
          question:
            "When line 2 runs for the second time, how many `tidy` frames are on the stack?",
          answer:
            "One. The first `tidy` call returned and its frame was popped before the loop took its next turn.",
          check: {
            kind: "value",
            expr: "call_stack().count('tidy')",
            expected: "1",
            at: { line: 2, hit: 2 },
          },
        },
        {
          question: "How many `tidy` frames are pushed in the whole run?",
          answer: "3, one per tag, and never two at once.",
          check: { kind: "runs", line: 2, expected: 3 },
        },
        {
          question:
            "Give the call stack when line 11 runs, outermost first. Give the function names, separated by commas, starting with `module`.",
          answer:
            "The module frame, `audit` and `tally`. `gather` returned before `tally` was called, so its frame is gone.",
          check: {
            kind: "value",
            expr: "call_stack()",
            expected: "['<module>', 'audit', 'tally']",
            at: { line: 11 },
          },
        },
        {
          question: "What does `tally`'s `tags` refer to at line 11?",
          answer:
            "`['ox', 'ox', 'elk']`, the list `gather` built. `audit`'s `tags` refers to it too; the frame that built it has been popped, but the list lives on.",
          check: {
            kind: "value",
            expr: "tags",
            expected: "['ox', 'ox', 'elk']",
            at: { line: 11 },
          },
        },
        {
          question: "What is the most frames, the module frame included, on the stack at one time?",
          answer: "4: the module frame, `audit`, `gather` and `tidy`.",
          check: {
            kind: "value",
            expr: "len(call_stack())",
            expected: "4",
            at: { line: 2, hit: "deepest" },
          },
        },
        {
          question: "What is printed?",
          answer: "`2`",
          check: { kind: "stdout", expected: "2\n" },
        },
      ],
    },
    {
      id: "names-and-objects",
      type: "trace",
      title: "Names, items and the objects behind them",
      subskills: ["id-type-value"],
      prompt: [
        "Draw each name as an arrow to an object, and give each object its type and value.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        x = 300
        y = x
        x = x + 1
        row = [x, y]
        same = row
        row[0] = "x"
        print(type(x).__name__, type(row[0]).__name__)
        print(x, y, same)
      `,
      checkpoints: [
        {
          question: "After line 3, which object does `y` refer to?",
          answer:
            "The int 300. Line 3 made a new int, 301, and rebound only `x`; an int cannot be changed in place.",
          check: {
            kind: "value",
            expr: "(x, y)",
            expected: "(301, 300)",
            accept: [
              "300",
              "'int 300'",
              "'integer 300'",
              "'300 (int)'",
              "('int', 300)",
              "(300, 'int')",
            ],
            at: { line: 4 },
          },
        },
        {
          question: "After line 5, how many list objects exist?",
          answer: "One list. `row` and `same` both refer to it.",
          check: {
            kind: "value",
            expr: "len({id(row), id(same)})",
            expected: "1",
            at: { line: 6 },
          },
        },
        {
          question:
            "Line 6 puts the string `'x'` into position 0. What does the name `x` refer to afterwards?",
          answer:
            "Still the int 301. Position 0 of the list held a reference to that object, not to the name `x`, and line 6 replaced the reference only.",
          check: {
            kind: "value",
            expr: "x",
            expected: "301",
            accept: ["'int 301'", "'integer 301'", "'301 (int)'", "('int', 301)", "(301, 'int')"],
            at: { line: 7 },
          },
        },
        {
          question: "What is printed?",
          answer: "`int str`, then `301 300 ['x', 300]`.",
          check: { kind: "stdout", expected: "int str\n301 300 ['x', 300]\n" },
        },
        {
          question: "`row[0]` was an int and is now a str. Did a variable change its type? Why?",
          answer:
            "No. Names and list positions have no type; they refer to objects, and each object keeps its own type. Position 0 now refers to a different object.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "plus-equals-identity",
      type: "predict",
      title: "+= on a list and on a tuple",
      subskills: ["id-type-value"],
      prompt: ["Give the output without running the code."],
      program: py`
        a = [5, 6]
        b = a
        a += [7]
        print(b, a is b)
        a = a + [8]
        print(b, a is b)
        t = (5, 6)
        u = t
        t += (7,)
        print(u, t is u)
      `,
      expected: {
        kind: "prints",
        stdout: "[5, 6, 7] True\n[5, 6, 7] False\n(5, 6) False\n",
      },
      explanation: [
        "`+=` on a list extends the object in place, so `a` and `b` still refer to one list and both show the 7.",
        "`a + [8]` builds a new list, and the assignment rebinds only `a`. `b` keeps the old object.",
        "A tuple cannot change, so `t += (7,)` builds a new tuple and rebinds `t`. `u` still refers to `(5, 6)`.",
      ],
      followUps: [
        {
          question: "Line 3 becomes `a = a + [7]`. What is printed now?",
          line: 3,
          replacement: "a = a + [7]",
          expected: {
            kind: "prints",
            stdout: "[5, 6] False\n[5, 6] False\n(5, 6) False\n",
          },
        },
      ],
    },
    {
      id: "default-three-calls",
      type: "predict",
      title: "A [] default called three times",
      subskills: ["mutable-default"],
      prompt: ["Give the output without running the code."],
      program: py`
        def tag(word, found=[]):
            found.append(word)
            return found

        print(tag("ant"))
        print(tag("bee", []))
        print(tag("cat"))
      `,
      expected: { kind: "prints", stdout: "['ant']\n['bee']\n['ant', 'cat']\n" },
      explanation: [
        "The default list is created once, when the `def` line runs. The first and third calls both use it.",
        "The second call passes its own new list, so the default is left alone.",
      ],
      followUps: [
        {
          question:
            "Someone changes line 1 to `def tag(word, found=None):` and nothing else. What happens now?",
          line: 1,
          replacement: "def tag(word, found=None):",
          expected: { kind: "raises", exception: "AttributeError", stdout: "" },
        },
      ],
    },
    {
      id: "int-and-list-defaults",
      type: "trace",
      title: "visit with two defaults",
      subskills: ["mutable-default", "id-type-value"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def visit(page, count=0, pages=[]):
            count += 1
            pages.append(page)
            return count, len(pages)

        print(visit("home"))
        print(visit("shop"))
        print(visit("cart", 5))
        print(visit("help", 0, []))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`(1, 1)`, `(1, 2)`, `(6, 3)` and `(1, 1)`, one per line.",
          check: { kind: "stdout", expected: "(1, 1)\n(1, 2)\n(6, 3)\n(1, 1)\n" },
        },
        {
          question: "What is `pages` once line 3 has run in the third call?",
          answer:
            "`['home', 'shop', 'cart']`: the default list, with one page from each call that used it.",
          check: {
            kind: "value",
            expr: "pages",
            expected: "['home', 'shop', 'cart']",
            at: { line: 4, hit: 3 },
          },
        },
        {
          question: "Why does `count` not grow from call to call the way `pages` does?",
          answer:
            "An int cannot be mutated. `count += 1` rebinds the local name to a new int, so the default 0 is never changed. `pages.append` changes the one default list.",
          check: { kind: "judged" },
        },
        {
          question: "In the fourth call, does `pages` refer to the default list?",
          answer: "No. The caller passed a new empty list, so `pages` refers to that one.",
          check: {
            kind: "value",
            expr: "pages",
            expected: "['help']",
            accept: ["False"],
            at: { line: 4, hit: 4 },
          },
        },
      ],
    },
    {
      id: "slice-and-deepcopy",
      type: "predict",
      title: "a[0] is b[0] after two kinds of copy",
      subskills: ["shallow-deep"],
      prompt: [
        "`import copy` loads Python's `copy` module, so that `copy.deepcopy` can be called.",
        "Give the output without running the code.",
      ],
      program: py`
        import copy
        a = [[2, 4], [6]]
        b = a[:]
        c = copy.deepcopy(a)
        print(a == b, a is b, a[0] is b[0])
        print(a == c, a[0] is c[0])
        b[1].append(8)
        c[0].append(10)
        print(a)
        print(c)
      `,
      expected: {
        kind: "prints",
        stdout: "True False True\nTrue False\n[[2, 4], [6, 8]]\n[[2, 4, 10], [6]]\n",
      },
      explanation: [
        "`a[:]` makes a new outer list, so `a is b` is False, but its items are the same inner lists, so `a[0] is b[0]` is True.",
        "`copy.deepcopy` copies the inner lists too, so `a[0] is c[0]` is False while the values are still equal.",
        "Appending through `b[1]` changes the list `a[1]` refers to. Appending through `c[0]` touches only the deep copy.",
      ],
      followUps: [
        {
          question: "Line 7 becomes `b[1] = [8]`. What is printed now?",
          line: 7,
          replacement: "b[1] = [8]",
          expected: {
            kind: "prints",
            stdout: "True False True\nTrue False\n[[2, 4], [6]]\n[[2, 4, 10], [6]]\n",
          },
        },
      ],
    },
    {
      id: "aliased-grid",
      type: "trace",
      title: "One grid by *, one by a loop",
      subskills: ["repeated-row"],
      prompt: [
        "`for _ in range(m)` runs its body m times; the name `_` says the loop variable is not used.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        m, n = 3, 2
        grid = [[0] * n] * m
        grid[0][1] = 4
        safe = []
        for _ in range(m):
            safe.append([0] * n)
        safe[0][1] = 4
        print(grid)
        print(safe)
        print(grid[1] is grid[2], safe[1] is safe[2])
      `,
      checkpoints: [
        {
          question: "What is `grid` after line 3?",
          answer: "`[[0, 4], [0, 4], [0, 4]]`: the three positions are one row.",
          check: {
            kind: "value",
            expr: "grid",
            expected: "[[0, 4], [0, 4], [0, 4]]",
            at: { line: 4 },
          },
        },
        {
          question: "How many different row objects does `grid` hold?",
          answer: "One, referenced three times.",
          check: {
            kind: "value",
            expr: "len({id(row) for row in grid})",
            expected: "1",
            at: { line: 4 },
          },
        },
        {
          question: "How many times does line 6 run?",
          answer: "3 times, so three separate rows.",
          check: { kind: "runs", line: 6, expected: 3 },
        },
        {
          question: "What is printed?",
          answer: "`[[0, 4], [0, 4], [0, 4]]`, then `[[0, 4], [0, 0], [0, 0]]`, then `True False`.",
          check: {
            kind: "stdout",
            expected: "[[0, 4], [0, 4], [0, 4]]\n[[0, 4], [0, 0], [0, 0]]\nTrue False\n",
          },
        },
        {
          question: "Why is `[0] * n` safe inside a row when `[...] * m` is not safe for the rows?",
          answer:
            "Both repeat references. The repeated item in a row is the int 0, which cannot be mutated: `grid[0][1] = 4` rebinds one position of the row. The repeated item in the outer list is a row list, which is mutated through any of its positions.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "rebind-or-mutate",
      type: "predict",
      title: "Four functions, one list",
      subskills: ["binding-arguments"],
      prompt: ["Give the output without running the code."],
      program: py`
        def wipe(xs):
            xs = []

        def zero(xs):
            xs[0] = 0

        def extend(xs):
            xs = xs + [1]
            return xs

        def grow(xs):
            xs += [2]

        v = [9]
        wipe(v)
        print(v)
        zero(v)
        print(v)
        w = extend(v)
        print(v, w)
        grow(v)
        print(v)
      `,
      expected: { kind: "prints", stdout: "[9]\n[0]\n[0] [0, 1]\n[0, 2]\n" },
      explanation: [
        "Each call binds `xs` to the list `v` refers to.",
        "`wipe` and `extend` rebind `xs` to a new list, which `v` never sees. `extend` hands its new list back, and the caller binds `w` to it.",
        "`zero` writes into the shared list and `grow` extends it in place, so both changes show through `v`.",
      ],
      followUps: [
        {
          question: "Line 2 becomes `xs.clear()`. What happens now?",
          line: 2,
          replacement: "xs.clear()",
          expected: { kind: "raises", exception: "IndexError", stdout: "[]\n" },
        },
      ],
    },
    {
      id: "rows-from-template",
      type: "implement",
      title: "rows_from(template, m)",
      subskills: ["repeated-row", "shallow-deep"],
      prompt: [
        "A spreadsheet tool starts a new sheet by repeating one template row, such as `[0, 0, 0]` or `['', 'n/a']`.",
        "Write `rows_from(template, m)`, which returns a list of `m` rows, each equal to `template`. Every row must be its own list, and none of them may be the template itself, so editing any one cell changes nothing else.",
      ],
      starter: py`
        def rows_from(template, m):
            pass
      `,
      tests: [
        { call: "rows_from([0, 0, 0], 2)", expected: "[[0, 0, 0], [0, 0, 0]]" },
        { call: "rows_from([1], 0)", expected: "[]" },
        {
          setup: "sheet = rows_from(['', 'n/a'], 3)\nsheet[1][0] = 'x'",
          call: "sheet",
          expected: "[['', 'n/a'], ['x', 'n/a'], ['', 'n/a']]",
        },
        {
          setup: "t = [5, 5]\nsheet = rows_from(t, 2)\nsheet[0][0] = 9",
          call: "t",
          expected: "[5, 5]",
        },
        {
          setup: "t = [7]\nsheet = rows_from(t, 1)",
          call: "sheet[0] is t",
          expected: "False",
        },
      ],
      reference: py`
        def rows_from(template, m):
            rows = []
            for _ in range(m):
                rows.append(template[:])
            return rows
      `,
      alsoAccepted: [
        py`
          def rows_from(template, m):
              return [list(template) for _ in range(m)]
        `,
      ],
      wrong: [
        {
          why: "Repeats one reference with `*`, so every row is the template itself.",
          code: py`
            def rows_from(template, m):
                return [template] * m
          `,
        },
        {
          why: "Copies the template once, before the loop, so all the rows are that one copy.",
          code: py`
            def rows_from(template, m):
                row = template[:]
                rows = []
                for _ in range(m):
                    rows.append(row)
                return rows
          `,
        },
        {
          why: "Makes a new row each turn but appends the template, not the copy.",
          code: py`
            def rows_from(template, m):
                rows = []
                for _ in range(m):
                    row = list(template)
                    rows.append(template)
                return rows
          `,
        },
      ],
    },
    {
      id: "add-column",
      type: "implement",
      title: "add_column(table, values)",
      subskills: ["shallow-deep", "binding-arguments"],
      prompt: [
        "A marks table is a list of rows, one per student, each a list of numbers. `values` holds one new mark per row, in the same order.",
        "Write `add_column(table, values)`, which returns a new table with `values[i]` added to the end of row `i`. The caller's `table` and its rows must not change.",
        "You may `import copy` and use `copy.deepcopy` if you want to.",
      ],
      starter: py`
        def add_column(table, values):
            pass
      `,
      tests: [
        {
          call: "add_column([[1, 2], [3, 4]], [5, 6])",
          expected: "[[1, 2, 5], [3, 4, 6]]",
        },
        { call: "add_column([], [])", expected: "[]" },
        {
          setup: "t = [[1], [2]]\nout = add_column(t, [8, 9])",
          call: "t",
          expected: "[[1], [2]]",
        },
        {
          setup: "t = [[1], [2]]\nout = add_column(t, [8, 9])",
          call: "out",
          expected: "[[1, 8], [2, 9]]",
        },
      ],
      reference: py`
        def add_column(table, values):
            out = []
            for i in range(len(table)):
                out.append(table[i] + [values[i]])
            return out
      `,
      alsoAccepted: [
        py`
          import copy

          def add_column(table, values):
              out = copy.deepcopy(table)
              for i in range(len(out)):
                  out[i].append(values[i])
              return out
        `,
      ],
      wrong: [
        {
          why: "Takes a shallow copy, so the new table shares its rows with the caller's and the appends change both.",
          code: py`
            def add_column(table, values):
                out = table[:]
                for i in range(len(out)):
                    out[i].append(values[i])
                return out
          `,
        },
        {
          why: "Binds a second name to the caller's table, so it changes the caller's rows and returns the same object.",
          code: py`
            def add_column(table, values):
                out = table
                for i in range(len(out)):
                    out[i].append(values[i])
                return out
          `,
        },
      ],
    },
    {
      id: "name-the-cause",
      type: "trigger",
      title: "Where did the surprise come from",
      subskills: ["binding-arguments", "mutable-default", "repeated-row", "shallow-deep"],
      prompt: [
        "Each statement is shown without a label.",
        "Say whether the surprise comes from rebinding, from mutation, or from a shared inner object, or what else it needs, and give the words that decided it.",
      ],
      statements: [
        {
          text: "An interviewer shows a helper that should empty the basket list it is given, then asks what does this print after the call. The basket still prints its three items, and no error is raised.",
          answer: "Rebinding",
          subconcept: "dsa.python-in-depth.memory-model-and-call-frames",
          why: '"What does this print after the call", with the caller\'s list unchanged: the helper most likely rebinds its parameter to a new empty list, which only its own frame sees. Clearing the list in place would reach the caller.',
        },
        {
          text: "A function adds 1 to the score it is passed. Asked what does this print after the call, a tester finds the caller's score is still 7, the old value.",
          answer: "Rebinding",
          subconcept: "dsa.python-in-depth.memory-model-and-call-frames",
          why: "An int cannot be mutated, so adding to the parameter can only rebind the local name. The function has to return the new number.",
        },
        {
          text: "An order builder has a default argument for its list of items. The first order is right, but the second order also lists the first order's items.",
          answer: "Mutation of a shared default",
          subconcept: "dsa.python-in-depth.memory-model-and-call-frames",
          why: '"Default argument" with items that pile up across calls: the default list was made once and each call appends to it.',
        },
        {
          text: "A cinema seating plan starts as five rows of free seats. After one booking, changing one row changed all of them: that seat shows as taken in every row.",
          answer: "A shared inner object",
          subconcept: "dsa.python-in-depth.memory-model-and-call-frames",
          why: '"Changing one row changed all of them" is one row object referenced five times, as `[[...] * n] * 5` builds.',
        },
        {
          text: "A test saves what its author calls a deep copy of a list of lists of settings, made with a slice. After the test edits one inner list, the saved copy shows the edit too.",
          answer: "A shared inner object",
          subconcept: "dsa.python-in-depth.memory-model-and-call-frames",
          why: '"Deep copy" was the intent, but a slice is a shallow copy: the outer list is new and its inner lists are shared, so an edit to one shows in both. `copy.deepcopy` copies the inner lists too.',
        },
        {
          text: "A function was meant only to read a list of marks, but the list was modified inside the function and the caller's marks are now in a different order.",
          answer: "Mutation through an alias (DSA-B2.3)",
          subconcept: "dsa.sequences.mutability-and-aliasing",
          why: '"Modified inside the function" is plain aliasing, DSA-B2.3: the parameter and the caller\'s name refer to one flat list, and something like `sort` mutated it.',
        },
        {
          text: "A function shows the right average on the screen, but the value it returns, stored in `avg`, is `None`.",
          answer: "Prints instead of returning (DSA-B3.1)",
          subconcept: "dsa.functions.functions-and-scope",
          why: '"Shows" the answer but "returns" `None` is DSA-B3.1: a function with no `return` gives back `None`. Nothing was rebound or mutated.',
        },
        {
          text: "A drawing app needs to compare two objects that hold the same coordinates, but `==` says they are different.",
          answer: "Not this: needs `__eq__` on a class (DSA-S2.1)",
          subconcept: "dsa.object-oriented-programming.classes-and-instances",
          why: '"Compare two objects" is DSA-S2.1: without `__eq__`, `==` on two instances falls back to identity.',
        },
        {
          text: "Show the players sorted by score, highest first.",
          answer: "Not this: needs `sorted` with a key (DSA-S1.3)",
          subconcept: "dsa.python-in-depth.comprehensions-and-iteration-tools",
          why: '"Sorted by" is DSA-S1.3, not a memory question.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "memory", type: "frames" }],
    programs: [
      {
        id: "pass-along",
        code: py`
          def top_up(box, extra):
              box.append(extra)
              box = [extra]
              return box

          def pack(box):
              spare = top_up(box, 3)
              return len(box)

          crate = [1]
          size = pack(crate)
        `,
        bind: [{ type: "frames" }],
      },
      {
        id: "defaults",
        code: py`
          def note(text, notes=[]):
              notes.append(text)
              return notes

          first = note("hi")
          second = note("yo")
          other = note("ok", [])
        `,
        bind: [{ type: "frames" }],
      },
      {
        id: "rows",
        code: py`
          import copy
          grid = [[0] * 2] * 3
          grid[2][1] = 8
          pair = [[5], [6]]
          flat = pair[:]
          deep = copy.deepcopy(pair)
          flat[0].append(7)
        `,
        bind: [{ type: "frames" }],
      },
    ],
    presets: [
      {
        id: "A",
        label: "crate = [1]",
        program: "pass-along",
        lines: "selected",
        steps: [
          {
            line: 10,
            caption: "Bind `crate` to a new list object, `[1]`.",
            views: [
              {
                type: "frames",
                frames: [{ name: "global", vars: [{ name: "crate", value: { ref: "o1" } }] }],
                objects: [{ id: "o1", kind: "list", items: [1] }],
              },
            ],
          },
          {
            line: 6,
            event: "call",
            stack: [
              { function: "<module>", line: 11 },
              { function: "pack", line: 6 },
            ],
            caption: "Call `pack`: push its frame and bind `box` to the list `crate` refers to.",
            ask: {
              kind: "choice",
              prompt: "Does `pack`'s `box` refer to the same object as `crate`?",
              options: ["Yes", "No, to a copy"],
              answer: "Yes",
              check: { expr: "box is crate", expected: "True" },
            },
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [{ name: "crate", value: { ref: "o1" } }] },
                  { name: "pack", vars: [{ name: "box", value: { ref: "o1" } }] },
                ],
                objects: [{ id: "o1", kind: "list", items: [1] }],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              { function: "<module>", line: 11 },
              { function: "pack", line: 7 },
              { function: "top_up", line: 1 },
            ],
            caption:
              "Call `top_up`: push a third frame, with `box` bound to the same list and `extra` to 3.",
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [{ name: "crate", value: { ref: "o1" } }] },
                  { name: "pack", vars: [{ name: "box", value: { ref: "o1" } }] },
                  {
                    name: "top_up",
                    vars: [
                      { name: "box", value: { ref: "o1" } },
                      { name: "extra", value: 3 },
                    ],
                  },
                ],
                objects: [{ id: "o1", kind: "list", items: [1] }],
              },
            ],
          },
          {
            line: 2,
            stack: [
              { function: "<module>", line: 11 },
              { function: "pack", line: 7 },
              { function: "top_up", line: 2 },
            ],
            caption: "Append 3 to the shared list, so every name that refers to it sees `[1, 3]`.",
            ask: {
              kind: "value",
              prompt: "What does `crate` show now?",
              answer: "[1, 3]",
              check: { expr: "crate", expected: "[1, 3]" },
            },
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [{ name: "crate", value: { ref: "o1" } }] },
                  { name: "pack", vars: [{ name: "box", value: { ref: "o1" } }] },
                  {
                    name: "top_up",
                    vars: [
                      { name: "box", value: { ref: "o1" } },
                      { name: "extra", value: 3 },
                    ],
                  },
                ],
                objects: [{ id: "o1", kind: "list", items: [1, 3] }],
                highlight: ["o1"],
              },
            ],
          },
          {
            line: 3,
            stack: [
              { function: "<module>", line: 11 },
              { function: "pack", line: 7 },
              { function: "top_up", line: 3 },
            ],
            caption:
              "Rebind `top_up`'s `box` to a new list `[3]`. The shared list does not change.",
            ask: {
              kind: "choice",
              prompt: "Which names now refer to the list `[1, 3]`?",
              options: ["`crate` only", "`crate` and `pack`'s `box`", "All three names"],
              answer: "`crate` and `pack`'s `box`",
              check: { expr: "(box, crate)", expected: "([3], [1, 3])" },
            },
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [{ name: "crate", value: { ref: "o1" } }] },
                  { name: "pack", vars: [{ name: "box", value: { ref: "o1" } }] },
                  {
                    name: "top_up",
                    vars: [
                      { name: "box", value: { ref: "o2" } },
                      { name: "extra", value: 3 },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [1, 3] },
                  { id: "o2", kind: "list", items: [3] },
                ],
                highlight: ["o2"],
              },
            ],
          },
          {
            line: 4,
            stack: [
              { function: "<module>", line: 11 },
              { function: "pack", line: 7 },
              { function: "top_up", line: 4 },
            ],
            caption: "Return the new list `[3]` to `pack`.",
            returns: [3],
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [{ name: "crate", value: { ref: "o1" } }] },
                  { name: "pack", vars: [{ name: "box", value: { ref: "o1" } }] },
                  {
                    name: "top_up",
                    vars: [
                      { name: "box", value: { ref: "o2" } },
                      { name: "extra", value: 3 },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [1, 3] },
                  { id: "o2", kind: "list", items: [3] },
                ],
              },
            ],
          },
          {
            line: 7,
            stack: [
              { function: "<module>", line: 11 },
              { function: "pack", line: 7 },
            ],
            caption:
              "`top_up`'s frame is popped. `spare` is bound to `[3]`, and `pack`'s `box` still refers to `[1, 3]`.",
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [{ name: "crate", value: { ref: "o1" } }] },
                  {
                    name: "pack",
                    vars: [
                      { name: "box", value: { ref: "o1" } },
                      { name: "spare", value: { ref: "o2" } },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [1, 3] },
                  { id: "o2", kind: "list", items: [3] },
                ],
              },
            ],
          },
          {
            line: 8,
            stack: [
              { function: "<module>", line: 11 },
              { function: "pack", line: 8 },
            ],
            caption: "Return `len(box)`, which counts the shared list.",
            ask: {
              kind: "value",
              prompt: "What does `pack` return?",
              answer: "2",
              check: { expr: "len(box)", expected: "2" },
            },
            returns: 2,
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [{ name: "crate", value: { ref: "o1" } }] },
                  {
                    name: "pack",
                    vars: [
                      { name: "box", value: { ref: "o1" } },
                      { name: "spare", value: { ref: "o2" } },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [1, 3] },
                  { id: "o2", kind: "list", items: [3] },
                ],
              },
            ],
          },
          {
            line: 11,
            caption:
              "`pack`'s frame is popped and `size` is bound to 2. `crate` shows the append but not the rebinding.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      { name: "crate", value: { ref: "o1" } },
                      { name: "size", value: 2 },
                    ],
                  },
                ],
                objects: [{ id: "o1", kind: "list", items: [1, 3] }],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "three calls of note",
        program: "defaults",
        lines: "selected",
        steps: [
          {
            line: 1,
            event: "call",
            stack: [
              { function: "<module>", line: 5 },
              { function: "note", line: 1 },
            ],
            caption:
              "Call `note` with no list: `notes` is bound to the default list, made once when the `def` ran.",
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [] },
                  {
                    name: "note",
                    vars: [
                      { name: "text", value: "hi" },
                      { name: "notes", value: { ref: "o1" } },
                    ],
                  },
                ],
                objects: [{ id: "o1", kind: "list", items: [] }],
              },
            ],
          },
          {
            line: 2,
            stack: [
              { function: "<module>", line: 5 },
              { function: "note", line: 2 },
            ],
            caption: "Append `'hi'` to the default list.",
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [] },
                  {
                    name: "note",
                    vars: [
                      { name: "text", value: "hi" },
                      { name: "notes", value: { ref: "o1" } },
                    ],
                  },
                ],
                objects: [{ id: "o1", kind: "list", items: ["hi"] }],
                highlight: ["o1"],
              },
            ],
          },
          {
            line: 3,
            stack: [
              { function: "<module>", line: 5 },
              { function: "note", line: 3 },
            ],
            caption: "Return the default list itself.",
            returns: ["hi"],
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [] },
                  {
                    name: "note",
                    vars: [
                      { name: "text", value: "hi" },
                      { name: "notes", value: { ref: "o1" } },
                    ],
                  },
                ],
                objects: [{ id: "o1", kind: "list", items: ["hi"] }],
              },
            ],
          },
          {
            line: 5,
            caption: "Bind `first` to the default list.",
            views: [
              {
                type: "frames",
                frames: [{ name: "global", vars: [{ name: "first", value: { ref: "o1" } }] }],
                objects: [{ id: "o1", kind: "list", items: ["hi"] }],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              { function: "<module>", line: 6 },
              { function: "note", line: 1 },
            ],
            caption: "Call `note` again with no list: `notes` is bound to the same default list.",
            ask: {
              kind: "choice",
              prompt: "Is `notes` empty at the start of this call?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "notes == []", expected: "False" },
            },
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [{ name: "first", value: { ref: "o1" } }] },
                  {
                    name: "note",
                    vars: [
                      { name: "text", value: "yo" },
                      { name: "notes", value: { ref: "o1" } },
                    ],
                  },
                ],
                objects: [{ id: "o1", kind: "list", items: ["hi"] }],
              },
            ],
          },
          {
            line: 2,
            stack: [
              { function: "<module>", line: 6 },
              { function: "note", line: 2 },
            ],
            caption: "Append `'yo'` to that same list.",
            ask: {
              kind: "value",
              prompt: "What does `first` show now?",
              answer: "['hi', 'yo']",
              check: { expr: "first", expected: "['hi', 'yo']" },
            },
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [{ name: "first", value: { ref: "o1" } }] },
                  {
                    name: "note",
                    vars: [
                      { name: "text", value: "yo" },
                      { name: "notes", value: { ref: "o1" } },
                    ],
                  },
                ],
                objects: [{ id: "o1", kind: "list", items: ["hi", "yo"] }],
                highlight: ["o1"],
              },
            ],
          },
          {
            line: 3,
            stack: [
              { function: "<module>", line: 6 },
              { function: "note", line: 3 },
            ],
            caption: "Return the default list again.",
            returns: ["hi", "yo"],
            views: [
              {
                type: "frames",
                frames: [
                  { name: "global", vars: [{ name: "first", value: { ref: "o1" } }] },
                  {
                    name: "note",
                    vars: [
                      { name: "text", value: "yo" },
                      { name: "notes", value: { ref: "o1" } },
                    ],
                  },
                ],
                objects: [{ id: "o1", kind: "list", items: ["hi", "yo"] }],
              },
            ],
          },
          {
            line: 6,
            caption: "Bind `second`. `first` and `second` refer to one list.",
            ask: {
              kind: "choice",
              prompt: "What is `first is second`?",
              options: ["True", "False"],
              answer: "True",
              check: { expr: "first is second", expected: "True" },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      { name: "first", value: { ref: "o1" } },
                      { name: "second", value: { ref: "o1" } },
                    ],
                  },
                ],
                objects: [{ id: "o1", kind: "list", items: ["hi", "yo"] }],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              { function: "<module>", line: 7 },
              { function: "note", line: 1 },
            ],
            caption:
              "Call `note` with a new empty list, so `notes` is bound to that list and the default is not used.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      { name: "first", value: { ref: "o1" } },
                      { name: "second", value: { ref: "o1" } },
                    ],
                  },
                  {
                    name: "note",
                    vars: [
                      { name: "text", value: "ok" },
                      { name: "notes", value: { ref: "o2" } },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: ["hi", "yo"] },
                  { id: "o2", kind: "list", items: [] },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              { function: "<module>", line: 7 },
              { function: "note", line: 2 },
            ],
            caption: "Append `'ok'` to the caller's new list.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      { name: "first", value: { ref: "o1" } },
                      { name: "second", value: { ref: "o1" } },
                    ],
                  },
                  {
                    name: "note",
                    vars: [
                      { name: "text", value: "ok" },
                      { name: "notes", value: { ref: "o2" } },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: ["hi", "yo"] },
                  { id: "o2", kind: "list", items: ["ok"] },
                ],
                highlight: ["o2"],
              },
            ],
          },
          {
            line: 3,
            stack: [
              { function: "<module>", line: 7 },
              { function: "note", line: 3 },
            ],
            caption: "Return that new list.",
            returns: ["ok"],
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      { name: "first", value: { ref: "o1" } },
                      { name: "second", value: { ref: "o1" } },
                    ],
                  },
                  {
                    name: "note",
                    vars: [
                      { name: "text", value: "ok" },
                      { name: "notes", value: { ref: "o2" } },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: ["hi", "yo"] },
                  { id: "o2", kind: "list", items: ["ok"] },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Bind `other`. The default list still holds two items.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      { name: "first", value: { ref: "o1" } },
                      { name: "second", value: { ref: "o1" } },
                      { name: "other", value: { ref: "o2" } },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: ["hi", "yo"] },
                  { id: "o2", kind: "list", items: ["ok"] },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "a grid and two copies",
        program: "rows",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "Load the `copy` module.",
            views: [{ type: "frames", frames: [{ name: "global", vars: [] }], objects: [] }],
          },
          {
            line: 2,
            caption:
              "`[0] * 2` makes one row, and `* 3` puts three references to that row in a new outer list.",
            ask: {
              kind: "choice",
              prompt: "How many list objects make up `grid`?",
              options: ["2", "4"],
              answer: "2",
              check: { expr: "len({id(r) for r in grid}) + 1", expected: "2" },
            },
            views: [
              {
                type: "frames",
                frames: [{ name: "global", vars: [{ name: "grid", value: { ref: "o1" } }] }],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o2" }, { ref: "o2" }] },
                  { id: "o2", kind: "list", items: [0, 0] },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Write 8 into the one row, so every position of `grid` shows it.",
            ask: {
              kind: "value",
              prompt: "What is `grid[0]` now?",
              answer: "[0, 8]",
              check: { expr: "grid[0]", expected: "[0, 8]" },
            },
            views: [
              {
                type: "frames",
                frames: [{ name: "global", vars: [{ name: "grid", value: { ref: "o1" } }] }],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o2" }, { ref: "o2" }] },
                  { id: "o2", kind: "list", items: [0, 8] },
                ],
                highlight: ["o2"],
              },
            ],
          },
          {
            line: 4,
            caption: "Bind `pair` to an outer list holding two inner lists.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      { name: "grid", value: { ref: "o1" } },
                      { name: "pair", value: { ref: "o3" } },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o2" }, { ref: "o2" }] },
                  { id: "o2", kind: "list", items: [0, 8] },
                  { id: "o3", kind: "list", items: [{ ref: "o4" }, { ref: "o5" }] },
                  { id: "o4", kind: "list", items: [5] },
                  { id: "o5", kind: "list", items: [6] },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`pair[:]` makes a new outer list that holds the same two inner lists.",
            ask: {
              kind: "choice",
              prompt: "What is `flat[0] is pair[0]`?",
              options: ["True", "False"],
              answer: "True",
              check: { expr: "flat[0] is pair[0]", expected: "True" },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      { name: "grid", value: { ref: "o1" } },
                      { name: "pair", value: { ref: "o3" } },
                      { name: "flat", value: { ref: "o6" } },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o2" }, { ref: "o2" }] },
                  { id: "o2", kind: "list", items: [0, 8] },
                  { id: "o3", kind: "list", items: [{ ref: "o4" }, { ref: "o5" }] },
                  { id: "o4", kind: "list", items: [5] },
                  { id: "o5", kind: "list", items: [6] },
                  { id: "o6", kind: "list", items: [{ ref: "o4" }, { ref: "o5" }] },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "`copy.deepcopy` makes a new outer list and new inner lists.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      { name: "grid", value: { ref: "o1" } },
                      { name: "pair", value: { ref: "o3" } },
                      { name: "flat", value: { ref: "o6" } },
                      { name: "deep", value: { ref: "o7" } },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o2" }, { ref: "o2" }] },
                  { id: "o2", kind: "list", items: [0, 8] },
                  { id: "o3", kind: "list", items: [{ ref: "o4" }, { ref: "o5" }] },
                  { id: "o4", kind: "list", items: [5] },
                  { id: "o5", kind: "list", items: [6] },
                  { id: "o6", kind: "list", items: [{ ref: "o4" }, { ref: "o5" }] },
                  { id: "o7", kind: "list", items: [{ ref: "o8" }, { ref: "o9" }] },
                  { id: "o8", kind: "list", items: [5] },
                  { id: "o9", kind: "list", items: [6] },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Append 7 through `flat[0]`: `pair` shows it too, and `deep` does not.",
            ask: {
              kind: "value",
              prompt: "What does `pair` show now?",
              answer: "[[5, 7], [6]]",
              check: { expr: "pair", expected: "[[5, 7], [6]]" },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      { name: "grid", value: { ref: "o1" } },
                      { name: "pair", value: { ref: "o3" } },
                      { name: "flat", value: { ref: "o6" } },
                      { name: "deep", value: { ref: "o7" } },
                    ],
                  },
                ],
                objects: [
                  { id: "o1", kind: "list", items: [{ ref: "o2" }, { ref: "o2" }, { ref: "o2" }] },
                  { id: "o2", kind: "list", items: [0, 8] },
                  { id: "o3", kind: "list", items: [{ ref: "o4" }, { ref: "o5" }] },
                  { id: "o4", kind: "list", items: [5, 7] },
                  { id: "o5", kind: "list", items: [6] },
                  { id: "o6", kind: "list", items: [{ ref: "o4" }, { ref: "o5" }] },
                  { id: "o7", kind: "list", items: [{ ref: "o8" }, { ref: "o9" }] },
                  { id: "o8", kind: "list", items: [5] },
                  { id: "o9", kind: "list", items: [6] },
                ],
                highlight: ["o4"],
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
      id: "frames-at-marked-line",
      kind: "trace",
      title: "Frames at line 5",
      subskills: ["call-stack", "binding-arguments", "id-type-value"],
      statement: [
        "The marked line is line 5, `return out`, the first time it is about to run.",
        "List the frames on the call stack there, the names in each frame, and the object each name refers to. Then answer each question.",
      ],
      tag: "trace:multi-class",
      program: py`
        def scale(values, factor):
            out = values
            for i in range(len(values)):
                out[i] = values[i] * factor
            return out

        def report(values):
            doubled = scale(values, 2)
            return doubled is values

        prices = [4, 7]
        same = report(prices)
        print(prices, same)
      `,
      checkpoints: [
        {
          question:
            "Which frames are on the call stack at line 5, outermost first? Give the function names, separated by commas, starting with `module`.",
          answer: "The module frame, `report` and `scale`.",
          check: {
            kind: "value",
            expr: "call_stack()",
            expected: "['<module>', 'report', 'scale']",
            at: { line: 5 },
          },
        },
        {
          question: "Which names in `scale`'s frame refer to the list `prices` refers to?",
          answer:
            "Both `values` and `out`. `values` was bound to the caller's list, and `out = values` binds a second name to it.",
          check: {
            kind: "value",
            expr: "values is out is prices",
            expected: "True",
            accept: ["('values', 'out')", "('out', 'values')"],
            at: { line: 5 },
          },
        },
        {
          question: "What are `factor` and `i` at line 5?",
          answer: "`factor` is 2 and `i` is 1, the last index the loop used.",
          check: { kind: "value", expr: "(factor, i)", expected: "(2, 1)", at: { line: 5 } },
        },
        {
          question:
            "`report`'s frame has no `doubled` yet at line 5. Once `scale` returns, is `doubled` the same list as `prices`?",
          answer:
            "Yes: it is the caller's list again, the one `prices` refers to, because `scale` returned `out`.",
          check: {
            kind: "value",
            expr: "doubled is prices",
            expected: "True",
            at: { line: 9 },
          },
        },
        {
          question: "What is printed?",
          answer:
            "`[8, 14] True`: `scale` changed the caller's list and handed the same object back.",
          check: { kind: "stdout", expected: "[8, 14] True\n" },
        },
      ],
    },
    {
      id: "fix-add-item",
      kind: "code",
      title: "Fix add_item(item, bucket=[])",
      subskills: ["mutable-default"],
      statement: [
        "`add_item(item, bucket)` adds `item` to the end of `bucket` and returns `bucket`. When the caller gives no bucket, each call must start a new empty one.",
        "The version below keeps items from earlier calls. Fix it. When the caller passes a list, even an empty one, that same list must be changed and returned.",
      ],
      starter: py`
        def add_item(item, bucket=[]):
            bucket.append(item)
            return bucket
      `,
      tests: [
        { call: "add_item('a')", expected: "['a']" },
        { setup: "add_item('a')", call: "add_item('b')", expected: "['b']" },
        {
          setup: "b = ['x']\nout = add_item('y', b)",
          call: "out is b and b == ['x', 'y']",
          expected: "True",
        },
        {
          setup: "b = []\nout = add_item('z', b)",
          call: "out is b and b == ['z']",
          expected: "True",
        },
      ],
      reference: py`
        def add_item(item, bucket=None):
            if bucket is None:
                bucket = []
            bucket.append(item)
            return bucket
      `,
      wrong: [
        {
          why: "Uses `bucket or []`, so a caller's empty list is swapped for a new one and never changed.",
          code: py`
            def add_item(item, bucket=None):
                bucket = bucket or []
                bucket.append(item)
                return bucket
          `,
        },
        {
          why: "Changes the default to `None` but never makes a list, so a call with no bucket calls `append` on `None`.",
          code: py`
            def add_item(item, bucket=None):
                bucket.append(item)
                return bucket
          `,
        },
        {
          why: "Copies the bucket on every call, so the caller's own list is never changed.",
          code: py`
            def add_item(item, bucket=[]):
                bucket = list(bucket)
                bucket.append(item)
                return bucket
          `,
        },
      ],
    },
    {
      id: "make-grid",
      kind: "code",
      title: "make_grid(rows, cols, fill)",
      subskills: ["repeated-row"],
      statement: [
        "A game board is a list of rows, and each row is a list of cells.",
        "Write `make_grid(rows, cols, fill)`, which returns `rows` rows of `cols` cells, every cell set to `fill`. `fill` is a number, a string or `None`. Changing one cell must change no other cell.",
      ],
      starter: py`
        def make_grid(rows, cols, fill):
            pass
      `,
      tests: [
        { call: "make_grid(2, 3, 0)", expected: "[[0, 0, 0], [0, 0, 0]]" },
        { call: "make_grid(0, 5, 1)", expected: "[]" },
        { call: "make_grid(2, 0, 1)", expected: "[[], []]" },
        {
          setup: "g = make_grid(3, 2, '.')\ng[1][0] = '#'",
          call: "g",
          expected: "[['.', '.'], ['#', '.'], ['.', '.']]",
        },
        {
          setup: "g = make_grid(2, 2, None)",
          call: "g[0] is g[1]",
          expected: "False",
        },
      ],
      reference: py`
        def make_grid(rows, cols, fill):
            grid = []
            for _ in range(rows):
                grid.append([fill] * cols)
            return grid
      `,
      alsoAccepted: [
        py`
          def make_grid(rows, cols, fill):
              return [[fill] * cols for _ in range(rows)]
        `,
      ],
      wrong: [
        {
          why: "Repeats one row with `*`, so a change to one cell shows in every row.",
          code: py`
            def make_grid(rows, cols, fill):
                return [[fill] * cols] * rows
          `,
        },
        {
          why: "Swaps the two sizes, so it makes `cols` rows of `rows` cells.",
          code: py`
            def make_grid(rows, cols, fill):
                grid = []
                for _ in range(cols):
                    grid.append([fill] * rows)
                return grid
          `,
        },
      ],
    },
    {
      id: "remove-negatives",
      kind: "code",
      title: "remove_negatives(nums)",
      subskills: ["binding-arguments"],
      statement: [
        "Write `remove_negatives(nums)`, which removes every negative number from the caller's list `nums` and returns nothing. The numbers that stay keep their order.",
        "The caller must see the change in the list it passed, and no negative number may be skipped, even when two are next to each other.",
      ],
      starter: py`
        def remove_negatives(nums):
            pass
      `,
      tests: [
        {
          setup: "nums = [3, -1, -2, 4]\nout = remove_negatives(nums)",
          call: "out is None and nums == [3, 4]",
          expected: "True",
        },
        {
          setup: "nums = [-5, -6]\nremove_negatives(nums)",
          call: "nums",
          expected: "[]",
        },
        { setup: "nums = []\nremove_negatives(nums)", call: "nums", expected: "[]" },
        {
          setup: "nums = [0, 2]\nremove_negatives(nums)",
          call: "nums",
          expected: "[0, 2]",
        },
        {
          setup: "nums = [-1, 2, -3]\nremove_negatives(nums)",
          call: "nums",
          expected: "[2]",
        },
      ],
      reference: py`
        def remove_negatives(nums):
            i = 0
            while i < len(nums):
                if nums[i] < 0:
                    nums.pop(i)
                else:
                    i += 1
      `,
      alsoAccepted: [
        py`
          def remove_negatives(nums):
              kept = []
              for x in nums:
                  if x >= 0:
                      kept.append(x)
              nums[:] = kept
        `,
        py`
          def remove_negatives(nums):
              for i in range(len(nums) - 1, -1, -1):
                  if nums[i] < 0:
                      nums.pop(i)
        `,
      ],
      wrong: [
        {
          why: "Removes items from the list it is looping over, so the item after each removed one is skipped: `[3, -1, -2, 4]` keeps the -2.",
          code: py`
            def remove_negatives(nums):
                for x in nums:
                    if x < 0:
                        nums.remove(x)
          `,
        },
        {
          why: "Builds the right list but rebinds the local name `nums` to it, so the caller's list never changes.",
          code: py`
            def remove_negatives(nums):
                kept = []
                for x in nums:
                    if x >= 0:
                        kept.append(x)
                nums = kept
          `,
        },
        {
          why: "Walks the original indices while popping, so the list gets shorter than the range and `nums[i]` raises `IndexError`.",
          code: py`
            def remove_negatives(nums):
                for i in range(len(nums)):
                    if nums[i] < 0:
                        nums.pop(i)
          `,
        },
      ],
    },
  ],

  defence: [
    '"Draw the frames and objects at the line where your function changes the list. Which names refer to that list?"',
    '"Your function takes a list. Does the caller see your changes, and do you want it to?"',
    '"Where in your code could two positions of one structure end up referring to the same object?"',
    '"Would a shallow copy be enough here, or do you need a deep one? What does the deep copy cost you?"',
  ],
} satisfies SubconceptInput;
