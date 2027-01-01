// DSA-P1.1 Recursion Fundamentals: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.recursion.recursion-fundamentals",
  code: "DSA-P1.1",
  track: "dsa",
  tier: "platinum",
  subtier: 1,
  pattern: "Recursion",
  name: "Recursion Fundamentals",
  summary:
    "Solve a problem by calling the same function on a smaller input: a base case answered directly, a recursive case that trusts the smaller call, and a stack of frames whose depth costs memory.",
  buildsOn: [
    "dsa.python-in-depth.memory-model-and-call-frames",
    "dsa.functions.functions-and-scope",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: [
    "dsa.recursion.divide-and-conquer-sorting",
    "dsa.binary-trees.tree-traversals",
    "dsa.backtracking.subsets-and-combinations",
    "dsa.grids.grid-flood-fill",
    "dsa.dynamic-programming.one-dimensional-dp",
    "dsa.binary-trees.dfs-return-values",
  ],

  triggers: [
    "defined in terms of itself",
    "smaller version of the same problem",
    "nested to any depth",
    "n-th term",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A recursive function answers a question by asking the same question of a smaller input. It needs a base case, an input small enough to answer directly, and a recursive case that calls the function on an input closer to the base case. If an input can skip past the base case, the calls never end.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          def stars(n):
              if n == 0:
                  return ""
              return stars(n - 1) + "*"
        `,
      },
      {
        kind: "text",
        text: "Every call gets its own frame on the call stack, with its own parameters and locals. `stars(2)` pushes frames for 2, 1 and 0 before anything returns, so the base-case call is the deepest point. Then the frames pop in reverse order, each handing its return value to its caller, which resumes on the line where it was waiting.",
      },
      {
        kind: "text",
        text: "To write the recursive case, trust the call. Assume `stars(n - 1)` already returns the right answer for the smaller input, and write only the step that turns it into the answer for n. Trace into the inner calls to check your work, not to write it.",
      },
      {
        kind: "text",
        text: "The depth of a recursion is the number of frames at its deepest point, and each frame costs memory, so depth is stack space. Python allows about 1,000 frames by default and raises `RecursionError` past that. Taking 1 off the input each call makes the depth as large as the input; halving it makes it far shallower.",
      },
    ],
    links: [
      {
        title: "Depth-First Search Fundamentals",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/fundamentals",
        note: "recursion and the call stack",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "base-and-recursive",
        title: "Base and recursive case",
        statement:
          "Name the base case and the recursive case, and show that every call moves toward the base case.",
        opening:
          '"`trim(n)` returns 0 when n is 0, and otherwise returns `trim(n - 4)`. Which starting values of n ever return, and how would you change it so that every non-negative n does?"',
        level4:
          '"The base case is n equal to 0, answered directly. The recursive case calls trim on n - 4, so each call is 4 smaller. Only multiples of 4 land exactly on 0. Any other n jumps past it, goes negative and keeps going until Python raises RecursionError at about 1,000 frames. I would test `n <= 0` instead, so everything at or below zero stops. To show that it ends, I name a measure, here n itself, that falls by at least 1 on every call and has a floor the base case catches. The depth is about n / 4 frames, so for a large n I would write a loop."',
        belowLevel4:
          "The player names a base case but cannot show that every input reaches it, or checks termination only on the example input.",
        followUps: [
          {
            when: "The player says the base case is fine because `trim(8)` returns.",
            ask: '"Walk through `trim(6)` call by call. What is n on the third call?"',
          },
        ],
      },
      {
        id: "deepest-stack",
        title: "Stack at the deepest call",
        statement: "Give the call stack at the deepest point of a call.",
        opening:
          '"`climb(lo, hi)` returns `[]` when lo is greater than hi, and otherwise `[lo] + climb(lo + 2, hi)`. Write the call stack at its deepest point for `climb(1, 6)`, outermost first."',
        level4:
          '"Outermost is climb(1, 6), then climb(3, 6), then climb(5, 6), and the deepest is climb(7, 6), the base case, because 7 is past 6. That is four frames, each with its own lo and hi. Every frame except the deepest is paused on the line with the recursive call, and nothing has returned yet. The depth grows with hi minus lo, about half of it plus one, so the stack space is linear in the range; a loop would use one frame."',
        belowLevel4:
          "The player lists the calls in the order they return, leaves out the base-case frame, or shows frames that have already returned.",
      },
      {
        id: "return-order",
        title: "Order of returns",
        statement: "Trace the order in which calls return and what each one returns.",
        opening:
          '"`g(n)` returns n when n is below 2, and otherwise `g(n - 1) + g(n - 2)`. List the calls made by `g(4)` in the order they return, with the value each one returns."',
        level4:
          '"g(1) returns 1 and g(0) returns 0, so g(2) returns 1. Then g(1) returns 1 and g(3) returns 2. Then the right side of g(4): g(1) gives 1, g(0) gives 0, g(2) gives 1, and last of all g(4) returns 3. That is nine calls. A call returns only after every call it made has returned, so the left subtree of calls finishes before the right one starts. The same calls repeat, g(2) twice and g(1) three times, which is why the time grows exponentially; remembering results would make it linear. The stack is never more than four frames deep."',
        belowLevel4:
          "The player lists the calls in the order they start, or loses track of where each return value goes.",
      },
      {
        id: "leap-of-faith",
        title: "Trust the smaller call",
        statement:
          "Trust the recursive call to solve the smaller input and write only the combining step.",
        opening:
          '"`spaced(word)` puts one space between each letter of a word and the next, so the word cat becomes c a t. Assume `spaced(word[1:])` already works. What do you write for the rest?"',
        level4:
          '"I trust spaced(word[1:]) to return the rest of the word already spaced, so the combining step is word[0] plus a space plus that. The base case is a word of length 0 or 1, returned unchanged; with only the empty word as the base case, the last letter would get a space after it. Each call slices the word, which copies it, so the total is O(n squared) time and n frames deep. `" ".join(word)` does the same in one O(n) pass, so in real code I would use that."',
        belowLevel4:
          "The player traces several levels of calls before writing anything, or writes a combining step that does part of the smaller call's work again.",
      },
      {
        id: "depth-and-limit",
        title: "Depth and RecursionError",
        statement:
          "State the depth of the recursion and connect it to stack space and `RecursionError`.",
        opening:
          '"`ones(n)` returns 1 when n is below 3, and otherwise `ones(n // 3) + 1`. How deep does `ones(59049)` go, and what happens to a version that takes 1 off n instead of dividing?"',
        level4:
          '"59049 is 3 to the 10th, so the calls go 59049, 19683, and so on down to 3 and then 1: eleven frames, about log base 3 of n, so O(log n) stack space. The version that takes 1 off would need about 59,000 frames. Python stops at about 1,000 by default and raises RecursionError. Raising the limit with `sys.setrecursionlimit` only moves the problem, because every frame still costs memory. For depth that grows with n I would write a loop, or make each call shrink the input by a factor."',
        belowLevel4:
          "The player gives the time cost when asked for the depth, or does not know that Python has a frame limit.",
      },
    ],
  },

  drills: [
    {
      id: "total-from-index",
      type: "trace",
      title: "total([7, 2, 5], 0)",
      subskills: ["deepest-stack", "return-order"],
      prompt: [
        "`total(nums, i)` adds up the numbers from position `i` to the end.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: py`
        def total(nums, i):
            if i == len(nums):
                return 0
            rest = total(nums, i + 1)
            return nums[i] + rest

        print(total([7, 2, 5], 0))
      `,
      checkpoints: [
        {
          question:
            "When the base case is reached, which values of `i` are in the frames on the stack, outermost first?",
          answer: "0, 1, 2 and 3. Every call is still waiting on line 4 except the deepest.",
          check: {
            kind: "value",
            expr: "i",
            expected: "[0, 1, 2, 3]",
            at: { line: 2, hit: "all" },
          },
        },
        {
          question: "When the base case is reached, how many calls to `total` are active?",
          format: "Count, a whole number",
          answer: "Four.",
          check: {
            kind: "value",
            expr: 'call_stack().count("total")',
            expected: "4",
            at: { line: 3 },
          },
        },
        {
          question: "What is `i` in the first frame that gets a value for `rest`?",
          answer: "2: that frame made the base-case call, which returns first.",
          check: { kind: "value", expr: "i", expected: "2", at: { line: 5, hit: 1 } },
        },
        {
          question: "What value does `rest` get in that frame?",
          answer: "0, from the base case.",
          check: { kind: "value", expr: "rest", expected: "0", at: { line: 5, hit: 1 } },
        },
        {
          question: "What do the calls return from line 5, in the order they return?",
          answer: "5, then 7, then 14. The base case returned 0 before any of them.",
          check: {
            kind: "value",
            expr: "nums[i] + rest",
            expected: "[5, 7, 14]",
            at: { line: 5, hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`14`",
          check: { kind: "stdout", expected: "14\n" },
        },
        {
          question: "Why must the deepest call be the first to return?",
          answer:
            "Every other call is paused on line 4, waiting for the call it made. Only the base case returns without calling anything.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "down-and-up",
      type: "predict",
      title: "Printing on the way down and up",
      subskills: ["return-order"],
      prompt: ["Give the output without running the code."],
      program: py`
        def echo(n):
            if n == 0:
                print("base")
                return
            print("down", n)
            echo(n - 1)
            print("up", n)

        echo(3)
      `,
      expected: {
        kind: "prints",
        stdout: "down 3\ndown 2\ndown 1\nbase\nup 1\nup 2\nup 3\n",
      },
      explanation: [
        "Each call prints its `down` line before it calls, so those come out as the stack grows: 3, 2, 1.",
        "Each call prints its `up` line only after the call it made has returned. The deepest of those calls finishes first, so the `up` lines come out in the reverse order: 1, 2, 3.",
      ],
    },
    {
      id: "two-calls",
      type: "predict",
      title: "A function that calls itself twice",
      subskills: ["return-order", "deepest-stack"],
      prompt: ["Give the output without running the code."],
      program: py`
        out = []

        def show(n):
            if n == 0:
                return
            show(n - 1)
            out.append(n)
            show(n - 1)

        show(3)
        print(out)
      `,
      expected: { kind: "prints", stdout: "[1, 2, 1, 3, 1, 2, 1]\n" },
      explanation: [
        "`show(n)` appends everything `show(n - 1)` appends, then n, then everything `show(n - 1)` appends again.",
        "`show(1)` gives `[1]`, so `show(2)` gives `[1, 2, 1]`, and `show(3)` gives that list, then 3, then the list again.",
        "There are 15 calls in all, but never more than four `show` frames on the stack at once.",
      ],
      followUps: [
        {
          question: "Change line 8 to `pass`. What is printed now?",
          line: 8,
          replacement: "pass",
          expected: { kind: "prints", stdout: "[1, 2, 3]\n" },
        },
      ],
    },
    {
      id: "nest-depth-base",
      type: "implement",
      title: "The base case of nest_depth",
      subskills: ["base-and-recursive"],
      prompt: [
        "A nested list holds whole numbers and other nested lists, to any depth. `nest_depth` says how many levels of list a nested list has: `[]` and `[5, 8]` have 1, `[[5], 8]` has 2, and `[5, [[8]]]` has 3.",
        "The recursive case is written. Replace `pass` with the base case it needs, so that every nested list gets the right answer. `isinstance(x, int)` is True when `x` is a whole number.",
      ],
      starter: py`
        def nest_depth(item):
            pass
            deepest = 0
            for x in item:
                deepest = max(deepest, nest_depth(x))
            return 1 + deepest
      `,
      tests: [
        { call: "nest_depth([])", expected: "1" },
        { call: "nest_depth([7, 2])", expected: "1" },
        { call: "nest_depth([1, [2, [3]], 4])", expected: "3" },
        { call: "nest_depth([[], [[]]])", expected: "3" },
        { call: "nest_depth([[[[9]]]])", expected: "4" },
      ],
      reference: py`
        def nest_depth(item):
            if isinstance(item, int):
                return 0
            deepest = 0
            for x in item:
                deepest = max(deepest, nest_depth(x))
            return 1 + deepest
      `,
      alsoAccepted: [
        py`
          def nest_depth(item):
              if not isinstance(item, list):
                  return 0
              deepest = 0
              for x in item:
                  deepest = max(deepest, nest_depth(x))
              return 1 + deepest
        `,
      ],
      wrong: [
        {
          why: "Counts a number as one level, so a list with a number at its deepest point comes out one too deep.",
          code: py`
            def nest_depth(item):
                if isinstance(item, int):
                    return 1
                deepest = 0
                for x in item:
                    deepest = max(deepest, nest_depth(x))
                return 1 + deepest
          `,
        },
        {
          why: "Stops at the empty list instead of at a number, so a number reaches the loop and raises `TypeError`.",
          code: py`
            def nest_depth(item):
                if item == []:
                    return 1
                deepest = 0
                for x in item:
                    deepest = max(deepest, nest_depth(x))
                return 1 + deepest
          `,
        },
        {
          why: "Treats a one-item list as a base case, so it never looks inside it.",
          code: py`
            def nest_depth(item):
                if isinstance(item, int):
                    return 0
                if len(item) == 1:
                    return 1
                deepest = 0
                for x in item:
                    deepest = max(deepest, nest_depth(x))
                return 1 + deepest
          `,
        },
      ],
    },
    {
      id: "flatten-combine",
      type: "implement",
      title: "The combining step of flatten",
      subskills: ["leap-of-faith"],
      prompt: [
        "`flatten(item)` returns the numbers in a nested list as one flat list, left to right. A number on its own gives a list holding just that number.",
        "The base case is written. Trust `flatten(x)` to return the flat list for each `x` inside `item`, and replace `pass` with the combining step. `isinstance(item, int)` is True when `item` is a whole number.",
      ],
      starter: py`
        def flatten(item):
            if isinstance(item, int):
                return [item]
            pass
      `,
      tests: [
        { call: "flatten(4)", expected: "[4]" },
        { call: "flatten([])", expected: "[]" },
        { call: "flatten([1, [2, [3, 4]], 5])", expected: "[1, 2, 3, 4, 5]" },
        { call: "flatten([[[]], [6]])", expected: "[6]" },
      ],
      reference: py`
        def flatten(item):
            if isinstance(item, int):
                return [item]
            out = []
            for x in item:
                out.extend(flatten(x))
            return out
      `,
      alsoAccepted: [
        py`
          def flatten(item):
              if isinstance(item, int):
                  return [item]
              out = []
              for x in item:
                  out = out + flatten(x)
              return out
        `,
      ],
      wrong: [
        {
          why: "Appends each flat list as one item, so the result is nested again.",
          code: py`
            def flatten(item):
                if isinstance(item, int):
                    return [item]
                out = []
                for x in item:
                    out.append(flatten(x))
                return out
          `,
        },
        {
          why: "Splits off the first item but has no base case for the empty list, so it raises `IndexError`.",
          code: py`
            def flatten(item):
                if isinstance(item, int):
                    return [item]
                return flatten(item[0]) + flatten(item[1:])
          `,
        },
      ],
    },
    {
      id: "skips-the-base",
      type: "predict",
      title: "steps_of_two on 6 and 7",
      subskills: ["base-and-recursive", "depth-and-limit"],
      prompt: ["Give the output without running the code."],
      program: py`
        def steps_of_two(n):
            if n == 0:
                return 0
            return 1 + steps_of_two(n - 2)

        print(steps_of_two(6))
        print(steps_of_two(7))
      `,
      expected: { kind: "raises", exception: "RecursionError", stdout: "3\n" },
      explanation: [
        "From 6 the calls go 6, 4, 2, 0, and the base case stops them, so 3 is printed.",
        "From 7 they go 7, 5, 3, 1, -1, and so on: n is never exactly 0, so the calls continue until Python's frame limit raises `RecursionError`.",
      ],
      followUps: [
        {
          question:
            "Change one line so that `steps_of_two(n)` returns n / 2, rounded up, for every whole number n from 0 up.",
          line: 2,
          replacement: "if n <= 0:",
          expected: { kind: "prints", stdout: "3\n4\n" },
        },
      ],
    },
    {
      id: "too-deep",
      type: "predict",
      title: "total_to on 500 and 5000",
      subskills: ["depth-and-limit"],
      prompt: ["Give the output without running the code."],
      program: py`
        def total_to(n):
            if n == 0:
                return 0
            return n + total_to(n - 1)

        print(total_to(500))
        print(total_to(5000))
      `,
      expected: { kind: "raises", exception: "RecursionError", stdout: "125250\n" },
      explanation: [
        "`total_to(500)` is 501 frames deep, counting the base case `total_to(0)`. That is under Python's default limit of about 1,000, so it prints 125250.",
        "`total_to(5000)` would need 5,001 frames. The function is correct, but it is too deep, so Python raises `RecursionError`.",
      ],
      followUps: [
        {
          question: "Change line 7 to `print(total_to(900))`. What is printed now?",
          line: 7,
          replacement: "print(total_to(900))",
          expected: { kind: "prints", stdout: "125250\n405450\n" },
        },
      ],
    },
    {
      id: "halving-depth",
      type: "trace",
      title: "How deep bits(n) goes",
      subskills: ["depth-and-limit"],
      prompt: [
        "`bits(n)` counts the binary digits of a positive whole number by halving it.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: py`
        def bits(n):
            if n < 2:
                return 1
            return 1 + bits(n // 2)

        print(bits(100), bits(1000))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`7 10`",
          check: { kind: "stdout", expected: "7 10\n" },
        },
        {
          question: "How many `bits` frames are on the stack at the deepest point of `bits(100)`?",
          format: "Count, a whole number",
          answer: "7, one for each of 100, 50, 25, 12, 6, 3 and 1.",
          check: {
            kind: "value",
            expr: 'call_stack().count("bits")',
            expected: "7",
            at: { line: 3, hit: 1 },
          },
        },
        {
          question: "How many `bits` frames are on the stack at the deepest point of `bits(1000)`?",
          format: "Count, a whole number",
          answer: "10, one for each of 1000, 500, 250, 125, 62, 31, 15, 7, 3 and 1.",
          check: {
            kind: "value",
            expr: 'call_stack().count("bits")',
            expected: "10",
            at: { line: 3, hit: 2 },
          },
        },
        {
          question: "How many times does line 2 run in the whole program?",
          answer: "17: 7 calls for 100 and 10 for 1000.",
          check: { kind: "runs", line: 2, expected: 17 },
        },
        {
          question:
            "About how many frames deep does `bits(n)` go for n = 1,000,000, and how do you know without tracing it?",
          answer:
            "About 20, because a million can be halved about 20 times before it drops below 2: 2 to the 20th is just over a million.",
          check: { kind: "judged" },
        },
        {
          question: "How much stack space does `bits(n)` need, in Big-O?",
          answer: "O(log n).",
          check: { kind: "judged" },
        },
        {
          question:
            "Line 4 is changed to `return 1 + bits(n - 1)`. What happens when `bits(3000)` is called now, and why?",
          answer:
            "It raises `RecursionError`. It needs 3,000 frames, one for every value from 3000 down to 1, and Python's default limit is about 1,000.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "nested-weights",
      type: "trace",
      title: "weigh([3, [4, [5]], 6])",
      subskills: ["deepest-stack", "return-order"],
      prompt: [
        "`weigh(item)` adds up every number in a nested list. `isinstance(item, int)` is True when `item` is a whole number.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: py`
        def weigh(item):
            if isinstance(item, int):
                return item
            total = 0
            for x in item:
                total += weigh(x)
            return total

        print(weigh([3, [4, [5]], 6]))
      `,
      checkpoints: [
        {
          question: "How many `weigh` frames are on the stack at the deepest point of the run?",
          format: "Count, a whole number",
          answer: "Four: the whole list, `[4, [5]]`, `[5]`, and the call for the number 5.",
          check: {
            kind: "value",
            expr: 'call_stack().count("weigh")',
            expected: "4",
            at: { line: 3, hit: "deepest" },
          },
        },
        {
          question: "What is `item` in the deepest frame?",
          answer: "`5`",
          check: { kind: "value", expr: "item", expected: "5", at: { line: 3, hit: "deepest" } },
        },
        {
          question: "Which numbers are returned from line 3, in order?",
          answer: "3, 4, 5 and 6.",
          check: {
            kind: "value",
            expr: "item",
            expected: "[3, 4, 5, 6]",
            at: { line: 3, hit: "all" },
          },
        },
        {
          question: "Which totals are returned from line 7, in order?",
          answer: "5 for `[5]`, then 9 for `[4, [5]]`, then 18 for the whole list.",
          check: {
            kind: "value",
            expr: "total",
            expected: "[5, 9, 18]",
            at: { line: 7, hit: "all" },
          },
        },
        {
          question: "How many calls to `weigh` are made in all?",
          answer: "7: three lists and four numbers.",
          check: { kind: "runs", line: 2, expected: 7 },
        },
        {
          question: "What is printed?",
          answer: "`18`",
          check: { kind: "stdout", expected: "18\n" },
        },
      ],
    },
    {
      id: "workshop-plans",
      type: "scenario",
      title: "What the workshop has to buy",
      subskills: ["base-and-recursive", "leap-of-faith"],
      prompt: [
        "A workshop keeps a dictionary `plans`. Each key is the name of a thing it builds, and the value is a dictionary of that thing's parts, from the part's name to how many are needed (1 or more). A part can have a plan of its own, whose parts can have plans too, through any number of levels. A name that is not a key of `plans` is a piece bought from a shop. Nothing is ever a part of itself, at any level.",
        "Write `pieces_to_buy(plans, name)`, which returns how many bought pieces go into one `name`. If `name` is not a key of `plans`, it is itself one bought piece, so return 1. A plan with no parts, `{}`, needs 0.",
        "For example, a table needs 4 legs and 1 top, and each leg needs 2 screws and 1 pole. Only the table and the leg have plans. One table takes 13 bought pieces: 8 screws, 4 poles and 1 top.",
      ],
      starter: py`
        def pieces_to_buy(plans, name):
            pass
      `,
      tests: [
        {
          setup: 'plans = {"table": {"leg": 4, "top": 1}, "leg": {"screw": 2, "pole": 1}}',
          call: 'pieces_to_buy(plans, "table")',
          expected: "13",
        },
        {
          call: 'pieces_to_buy({}, "nail")',
          expected: "1",
        },
        {
          setup: 'plans = {"table": {"leg": 4, "top": 1}, "leg": {"screw": 2, "pole": 1}}',
          call: '(pieces_to_buy(plans, "leg"), pieces_to_buy(plans, "pole"))',
          expected: "(3, 1)",
        },
        {
          call: '(pieces_to_buy({"gap": {}}, "gap"), pieces_to_buy({"wall": {"gap": 3, "brick": 5}, "gap": {}}, "wall"))',
          expected: "(0, 5)",
        },
        {
          setup:
            'plans = {"train": {"coach": 3, "engine": 1}, "coach": {"bogie": 2}, "bogie": {"axle": 2, "frame": 1}, "axle": {"wheel": 2, "rod": 1}}',
          call: 'pieces_to_buy(plans, "train")',
          expected: "43",
        },
        {
          setup: py`
            plans = {"kit": {"box": 2, "lid": 1}, "box": {"hinge": 2, "side": 4}, "lid": {"hinge": 1, "top": 1}, "hinge": {"screw": 3, "plate": 2}}
          `,
          call: 'pieces_to_buy(plans, "kit")',
          expected: "34",
        },
      ],
      reference: py`
        def pieces_to_buy(plans, name):
            if name not in plans:
                return 1
            total = 0
            for part, count in plans[name].items():
                total += count * pieces_to_buy(plans, part)
            return total
      `,
      alsoAccepted: [
        py`
          def pieces_to_buy(plans, name):
              todo = [(name, 1)]
              total = 0
              while todo:
                  thing, count = todo.pop()
                  if thing in plans:
                      for part in plans[thing]:
                          todo.append((part, count * plans[thing][part]))
                  else:
                      total += count
              return total
        `,
        py`
          def pieces_to_buy(plans, name):
              pile = [name]
              bought = 0
              while pile:
                  thing = pile.pop()
                  if thing not in plans:
                      bought += 1
                      continue
                  for part, count in plans[thing].items():
                      pile += [part] * count
              return bought
        `,
      ],
      wrong: [
        {
          why: "Adds up the parts of one plan only, so a leg counts as one piece although it has a plan.",
          code: py`
            def pieces_to_buy(plans, name):
                if name not in plans:
                    return 1
                return sum(plans[name].values())
          `,
        },
        {
          why: "Writes one loop per level, two in all, so a train that goes four levels down is counted wrong.",
          code: py`
            def pieces_to_buy(plans, name):
                if name not in plans:
                    return 1
                total = 0
                for part, count in plans[name].items():
                    if part in plans:
                        total += count * sum(plans[part].values())
                    else:
                        total += count
                return total
          `,
        },
        {
          why: "Combines wrongly: it adds the pieces for one of each part and ignores how many are needed.",
          code: py`
            def pieces_to_buy(plans, name):
                if name not in plans:
                    return 1
                total = 0
                for part in plans[name]:
                    total += pieces_to_buy(plans, part)
                return total
          `,
        },
        {
          why: "Returns 0 when there is no plan, so nothing is ever counted.",
          code: py`
            def pieces_to_buy(plans, name):
                if name not in plans:
                    return 0
                total = 0
                for part, count in plans[name].items():
                    total += count * pieces_to_buy(plans, part)
                return total
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "stack", type: "frames" }],
    programs: [
      {
        id: "length",
        code: py`
          def length(word):
              if word == "":
                  return 0
              rest = length(word[1:])
              return rest + 1
        `,
        bind: [{ type: "frames" }],
      },
      {
        id: "weigh",
        code: py`
          def weigh(item):
              if isinstance(item, int):
                  return item
              total = 0
              for x in item:
                  total += weigh(x)
              return total
        `,
        bind: [{ type: "frames" }],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'word = "sky"',
        program: "length",
        call: 'length("sky")',
        lines: "all",
        steps: [
          {
            line: 2,
            caption: '"sky" is not empty, so this is the recursive case.',
            result: {
              expr: 'word == ""',
              value: false,
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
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
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 1,
              },
            ],
            caption: 'Line 4 calls `length("ky")`: push a second frame.',
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "ky",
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
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 2,
              },
            ],
            caption: '"ky" is not empty either.',
            result: {
              expr: 'word == ""',
              value: false,
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "ky",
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
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 1,
              },
            ],
            caption: 'Push a third frame for `length("y")`.',
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "ky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "y",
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
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 2,
              },
            ],
            caption: '"y" is not empty.',
            result: {
              expr: 'word == ""',
              value: false,
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "ky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "y",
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
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 1,
              },
            ],
            caption: 'Push a fourth frame for `length("")`. This is the deepest point.',
            ask: {
              kind: "value",
              prompt: "How many `length` frames are on the stack once this call starts?",
              answer: "4",
              check: {
                expr: 'call_stack().count("length")',
                expected: "4",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "ky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "y",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "",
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
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 2,
              },
            ],
            caption: "The word is empty: the base case.",
            result: {
              expr: 'word == ""',
              value: true,
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "ky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "y",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "",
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
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 3,
              },
            ],
            caption: "Return 0 and pop the deepest frame.",
            returns: 0,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "ky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "y",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "",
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
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 4,
              },
            ],
            caption: 'The frame for "y" receives 0 as `rest`.',
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "ky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "y",
                      },
                      {
                        name: "rest",
                        value: 0,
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
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 5,
              },
            ],
            caption: "Return 1 and pop that frame.",
            returns: 1,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "ky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "y",
                      },
                      {
                        name: "rest",
                        value: 0,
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
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 4,
              },
            ],
            caption: 'The frame for "ky" receives 1 as `rest`.',
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "ky",
                      },
                      {
                        name: "rest",
                        value: 1,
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
                function: "length",
                line: 4,
              },
              {
                function: "length",
                line: 5,
              },
            ],
            caption: "Return 2 and pop that frame.",
            ask: {
              kind: "value",
              prompt: 'What does the frame for "ky" return?',
              answer: "2",
              check: {
                expr: "returning",
                expected: "2",
              },
            },
            returns: 2,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                    ],
                  },
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "ky",
                      },
                      {
                        name: "rest",
                        value: 1,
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
            caption: "The first frame receives 2 as `rest`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                      {
                        name: "rest",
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
            line: 5,
            caption: 'Return 3, the length of "sky", and pop the last frame.',
            returns: 3,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "length",
                    vars: [
                      {
                        name: "word",
                        value: "sky",
                      },
                      {
                        name: "rest",
                        value: 2,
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
        label: "item = [1, [2, 3]]",
        program: "weigh",
        call: "weigh([1, [2, 3]])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "`[1, [2, 3]]` is a list, not a number.",
            result: {
              expr: "isinstance(item, int)",
              value: false,
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Start the total at 0.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take the first item, 1.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 0,
                      },
                      {
                        name: "x",
                        value: 1,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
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
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 1,
              },
            ],
            caption: "Push a frame for `weigh(1)`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 0,
                      },
                      {
                        name: "x",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: 1,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 2,
              },
            ],
            caption: "1 is a number: a base case.",
            result: {
              expr: "isinstance(item, int)",
              value: true,
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 0,
                      },
                      {
                        name: "x",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: 1,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 3,
              },
            ],
            caption: "Return 1 and pop that frame.",
            returns: 1,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 0,
                      },
                      {
                        name: "x",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: 1,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The outer frame adds 1, so its `total` is 1.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: 1,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take the second item, the list `[2, 3]`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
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
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 1,
              },
            ],
            caption:
              "Push a frame for `weigh([2, 3])`. Its `item` refers to the same inner list as `x` below it.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 2,
              },
            ],
            caption: "`[2, 3]` is a list.",
            result: {
              expr: "isinstance(item, int)",
              value: false,
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 4,
              },
            ],
            caption: "This frame starts its own `total` at 0.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 5,
              },
            ],
            caption: "Take 2.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 0,
                      },
                      {
                        name: "x",
                        value: 2,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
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
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 1,
              },
            ],
            caption: "Push a third frame for `weigh(2)`: the deepest point of the run.",
            ask: {
              kind: "value",
              prompt: "How many `weigh` frames are on the stack once this call starts?",
              answer: "3",
              check: {
                expr: 'call_stack().count("weigh")',
                expected: "3",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 0,
                      },
                      {
                        name: "x",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: 2,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 2,
              },
            ],
            caption: "2 is a number.",
            result: {
              expr: "isinstance(item, int)",
              value: true,
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 0,
                      },
                      {
                        name: "x",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: 2,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 3,
              },
            ],
            caption: "Return 2 and pop that frame.",
            returns: 2,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 0,
                      },
                      {
                        name: "x",
                        value: 2,
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: 2,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 6,
              },
            ],
            caption: "The middle frame adds 2, so its `total` is 2.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 2,
                      },
                      {
                        name: "x",
                        value: 2,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 5,
              },
            ],
            caption: "Take 3.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 2,
                      },
                      {
                        name: "x",
                        value: 3,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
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
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 1,
              },
            ],
            caption: "Push a frame for `weigh(3)`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 2,
                      },
                      {
                        name: "x",
                        value: 3,
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: 3,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 2,
              },
            ],
            caption: "3 is a number.",
            result: {
              expr: "isinstance(item, int)",
              value: true,
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 2,
                      },
                      {
                        name: "x",
                        value: 3,
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: 3,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 3,
              },
            ],
            caption: "Return 3 and pop that frame.",
            returns: 3,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 2,
                      },
                      {
                        name: "x",
                        value: 3,
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: 3,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 6,
              },
            ],
            caption: "The middle frame adds 3, so its `total` is 5.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 5,
                      },
                      {
                        name: "x",
                        value: 3,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 5,
              },
            ],
            caption: "`[2, 3]` has no items left.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 5,
                      },
                      {
                        name: "x",
                        value: 3,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            stack: [
              {
                function: "weigh",
                line: 6,
              },
              {
                function: "weigh",
                line: 7,
              },
            ],
            caption: "Return 5 and pop the middle frame.",
            ask: {
              kind: "value",
              prompt: "What does `weigh([2, 3])` return?",
              answer: "5",
              check: {
                expr: "returning",
                expected: "5",
              },
            },
            returns: 5,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 1,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "total",
                        value: 5,
                      },
                      {
                        name: "x",
                        value: 3,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The outer frame adds 5, so its `total` is 6.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 6,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "The outer list has no items left.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 6,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Return 6, the sum of every number in the nested list.",
            returns: 6,
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "weigh",
                    vars: [
                      {
                        name: "item",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "total",
                        value: 6,
                      },
                      {
                        name: "x",
                        value: {
                          ref: "o2",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [
                      1,
                      {
                        ref: "o2",
                      },
                    ],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [2, 3],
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
      number: 50,
      title: "Pow(x, n)",
      url: "https://leetcode.com/problems/powx-n/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Recursion that halves its input, so the depth is logarithmic.",
    },
  ],

  exercises: [],

  defence: [
    '"What is your base case, and how do you know every input reaches it?"',
    '"Draw the call stack at the deepest point for a small input."',
    '"How deep does your recursion go for the largest input, and is that safe in Python?"',
    '"Rewrite it as a loop. What do you gain and what do you lose?"',
  ],
} satisfies SubconceptInput;
