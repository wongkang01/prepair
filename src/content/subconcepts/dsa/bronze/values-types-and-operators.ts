// DSA-B1.1 Values, Operators and Conditionals: the first Bronze subconcept.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.values-and-control-flow.values-types-and-operators",
  code: "DSA-B1.1",
  track: "dsa",
  tier: "bronze",
  subtier: 1,
  pattern: "Values and Control Flow",
  name: "Values, Operators and Conditionals",
  summary:
    "Read single lines of Python exactly: what an assignment binds, the type and value of an expression, how `//`, `%`, `and` and `or` behave, and which one branch of a chain runs.",
  buildsOn: [],
  followedBy: [
    "dsa.values-and-control-flow.loops-and-accumulators",
    "dsa.functions.functions-and-scope",
    "dsa.sequences.lists-and-tuples",
    "dsa.sequences.mutability-and-aliasing",
  ],

  triggers: [
    "what type is the result",
    "integer division",
    "remainder",
    "either or both",
    "otherwise",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "An assignment runs in two steps: Python evaluates the right side to a value, then binds the name on the left to it. So `n = n * 3` reads the old `n` before `n` changes.",
      },
      {
        kind: "text",
        text: "Every value has a type. `/` always gives a `float`: `9 / 3` is `3.0`. `//` divides and rounds down, and `%` gives the remainder; with two ints both give an int, and with a float on either side, a float. `True` counts as 1 and `False` as 0. Python never turns a string into a number.",
      },
      {
        kind: "text",
        text: "`//` rounds towards minus infinity, not towards zero, so `-9 // 4` is `-3`. The remainder makes `(a // b) * b + a % b == a` true, so `-9 % 4` is `3`.",
      },
      {
        kind: "text",
        text: '`and` and `or` return one of their operands, not always a bool, and stop as soon as the answer is known. `x or y` gives `x` when `x` is truthy, otherwise `y`. `0`, `0.0`, `""`, `[]` and `None` are falsy. `not` always gives `True` or `False`.',
      },
      {
        kind: "text",
        text: "An `if` / `elif` / `else` chain runs exactly one branch: the first whose condition is true, or the `else`. Separate `if` statements are each tested. In a function, the starter gives the `def` line, you write the body, and `return` hands the answer back.",
      },
    ],
    links: [
      {
        title: "Python tutorial: An Informal Introduction to Python",
        url: "https://docs.python.org/3/tutorial/introduction.html",
        note: "the sections on numbers and on text",
      },
      {
        title: "Python tutorial: More Control Flow Tools",
        url: "https://docs.python.org/3/tutorial/controlflow.html",
        note: "the section on `if` statements",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "evaluate-then-bind",
        title: "Evaluate, then bind",
        statement: 'Read an assignment as "evaluate the right side, then bind the name".',
        opening: '"`n` is 9. Say what `n = n * 2 - 1` does, step by step."',
        level4:
          '"Python evaluates the right side first, with the current value of n, so it computes 9 times 2, which is 18, minus 1, which is 17. Then it binds the name n to 17. Nothing else changes: if I had written `m = n` earlier, m is still 9, because m was bound to the value, not to the name n. The same rule explains `a, b = b, a`: both values on the right are read before either name is rebound, so it swaps without a temporary name. If n had never been assigned, the right side would raise NameError before anything was bound."',
        belowLevel4:
          "The player reads `=` as a statement of equality, or thinks that changing `x` later also changes a `y` that was copied from it.",
        followUps: [
          {
            when: "The player says `y` changes when `x` is rebound after `y = x`.",
            ask: '"Run `p = 5`, then `q = p`, then `p = p - 2` by hand. What is `q`?"',
          },
        ],
      },
      {
        id: "types-and-values",
        title: "Type and value",
        statement:
          "Predict the type and value of an expression that mixes `int`, `float`, `str` and `bool`.",
        opening: '"Give the type and the value of `9 / 4`, of `9 // 4`, and of `False + 3.5`."',
        level4:
          '"`9 / 4` is 2.25, a float, because `/` always gives a float, even when the division is exact, so `8 / 4` is 2.0. `9 // 4` is 2, an int, because both operands are ints; `9.0 // 4` would be 2.0, a float. `False + 3.5` is 3.5, a float, because False counts as 0 and the other operand is a float. A string does not mix with a number: `"5" + 1` raises TypeError, so I convert on purpose, `int("5") + 1` for 6 or `"5" + str(1)` for the string 51."',
        belowLevel4:
          'The player says `8 / 4` is the int 2, or expects `"5" + 1` to give 6 or "51".',
        followUps: [
          {
            when: "The player says `8 / 4` is an int.",
            ask: '"What does `print(8 / 4)` show on the screen?"',
          },
        ],
      },
      {
        id: "floor-and-remainder",
        title: "// and %",
        statement: "Use `//` and `%` correctly, including with a negative operand.",
        opening: '"What are `23 // 4` and `23 % 4`? And `-23 // 4` and `-23 % 4`?"',
        level4:
          '"23 // 4 is 5 and 23 % 4 is 3: 23 is five fours with 3 left over. `//` rounds down towards minus infinity, not towards zero, so -23 // 4 is -6, and -23 % 4 is 1, because -6 times 4 plus 1 is -23. The rule `(a // b) * b + a % b == a` always holds, and with a positive divisor the remainder is never negative, so `n % 2 == 1` is a safe odd test even for a negative n. `int(-23 / 4)` cuts towards zero and gives -5, so it is not the same as `//`."',
        belowLevel4:
          "The player says `-23 // 4` is -5, or cannot state how `//` and `%` fit together.",
        followUps: [
          {
            when: "The player says `-23 // 4` is -5.",
            ask: '"-23 / 4 is -5.75. Is -5 above or below -5.75, and which way does `//` round?"',
          },
        ],
      },
      {
        id: "boolean-logic",
        title: "and, or, not",
        statement:
          'Evaluate `and`, `or` and `not` with short-circuiting, and state the truthiness of `0`, `""`, `[]` and `None`.',
        opening:
          '"What does `limit or 35` give when `limit` is `0`, and when it is `40`? Is the result a bool?"',
        level4:
          '"`or` gives its first operand if that is truthy and otherwise its second, so a limit of 0 gives 35 and a limit of 40 gives 40. It returns one of the operands, not True or False. `0`, `0.0`, the empty string, `[]` and `None` are all falsy, so this replaces a real limit of 0 as well; when 0 is a valid value I test `limit is None` instead. `and` stops at the first falsy operand, so `x != 0 and 10 / x > 2` never divides by zero. `not` always gives a bool."',
        belowLevel4:
          "The player says `or` returns True or False, or does not know that the right side may never run.",
        followUps: [
          {
            when: "The player says `0 or 5` is True.",
            ask: '"What does `print(0 or 5)` print, and what is the type of what it prints?"',
          },
        ],
      },
      {
        id: "one-branch",
        title: "One branch runs",
        statement: "Trace an `if` / `elif` / `else` chain and name the single branch that runs.",
        opening:
          '"In a chain of `if`, `elif` and `else`, how many branches can run, and how does Python pick?"',
        level4:
          '"Exactly one. Python tests the conditions from the top and runs the first branch whose condition is true, then leaves the chain, even if a later condition is also true. The `else` runs only when none was true, and with no `else` it is possible that no branch runs. So the order matters: for speed bands I test the highest first, `speed > 70` before `speed > 50`, or 90 would get the lower band. Two separate `if` statements are different, because each is tested, so both can run."',
        belowLevel4:
          "The player thinks every true condition in the chain runs, or cannot say why the order of the conditions matters.",
        followUps: [
          {
            when: "The player says the order of the conditions does not matter.",
            ask: '"Swap the first two conditions of your chain and run it on the top score. Which branch runs now?"',
          },
        ],
      },
    ],
  },

  drills: [
    {
      id: "assign-and-branch",
      type: "trace",
      title: "Five assignments and a chain",
      subskills: ["evaluate-then-bind", "types-and-values", "one-branch"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        a = 7
        b = a // 2
        a = a + b
        b, a = a, b % 2
        c = a * 2.5
        if c > 5:
            label = "first"
        elif b > 9:
            label = "second"
        else:
            label = "third"
        print(a, b, c, label)
      `,
      checkpoints: [
        {
          question: "What is `b` after line 2?",
          answer: "`3`",
          check: { kind: "value", expr: "b", expected: "3", at: { line: 3 } },
        },
        {
          question: "What is `a` after line 3?",
          answer: "`10`",
          check: { kind: "value", expr: "a", expected: "10", at: { line: 4 } },
        },
        {
          question: "What are `a` and `b` after line 4?",
          answer:
            "`a` is 1 and `b` is 10. Both values on the right, `10` and `3 % 2`, are worked out before either name is rebound.",
          check: { kind: "value", expr: "(a, b)", expected: "(1, 10)", at: { line: 5 } },
        },
        {
          question: "What is the type of `c`?",
          answer: "`float`: an int times a float is a float, so `c` is 2.5.",
          check: {
            kind: "value",
            expr: "type(c).__name__",
            expected: "'float'",
            at: { line: 6 },
          },
        },
        {
          question: "Which line sets `label`? Give its number.",
          answer:
            "Line 9, under the `elif`. `c > 5` is False and `b > 9` is True, so the `else` is skipped.",
          check: {
            kind: "value",
            expr: "next_line",
            expected: "9",
            accept: ["'elif'"],
            at: { line: 8, moment: "after" },
          },
        },
        {
          question: "What is printed?",
          answer: "`1 10 2.5 second`",
          check: { kind: "stdout", expected: "1 10 2.5 second\n" },
        },
      ],
    },
    {
      id: "rebind-or-copy",
      type: "predict",
      title: "Rebinding and swapping",
      subskills: ["evaluate-then-bind"],
      prompt: ["Give the output without running the code."],
      program: py`
        x = 3
        y = x
        x = x + 1
        a, b = 1, 2
        a, b = b, a + b
        print(x, y, a, b)
      `,
      expected: { kind: "prints", stdout: "4 3 2 3\n" },
      explanation: [
        "`y = x` binds `y` to the value 3. Rebinding `x` afterwards does not touch `y`.",
        "On line 5 both values on the right, `2` and `1 + 2`, are worked out before `a` or `b` changes.",
      ],
      followUps: [
        {
          question: "Line 5 becomes two lines, `a = b` and then `b = a + b`. What is printed now?",
          line: 5,
          replacement: "a = b\nb = a + b",
          expected: { kind: "prints", stdout: "4 3 2 4\n" },
        },
      ],
    },
    {
      id: "division-results",
      type: "predict",
      title: "Types of results",
      subskills: ["types-and-values", "floor-and-remainder"],
      prompt: [
        "Give the output without running the code.",
        "`type(v)` gives the type of `v`, and printing a type shows it in this form: `<class 'str'>` for a string.",
      ],
      program: py`
        print(7 / 2, 7 // 2, 7 % 2)
        print(6 / 2, type(6 / 2))
        print(7.0 // 2, True + 2)
        print("3" * 2, "3" + "4")
      `,
      expected: { kind: "prints", stdout: "3.5 3 1\n3.0 <class 'float'>\n3.0 3\n33 34\n" },
      explanation: [
        "`/` always gives a float, so `6 / 2` is `3.0`, not `3`.",
        "`//` gives a float when either operand is a float, so `7.0 // 2` is `3.0`.",
        '`True` counts as 1 in arithmetic. `"3" * 2` repeats the string, and `"3" + "4"` joins two strings.',
      ],
      followUps: [
        {
          question: 'Line 4 becomes `print("3" + 4)`. What happens now?',
          line: 4,
          replacement: 'print("3" + 4)',
          expected: {
            kind: "raises",
            exception: "TypeError",
            stdout: "3.5 3 1\n3.0 <class 'float'>\n3.0 3\n",
          },
        },
      ],
    },
    {
      id: "negative-division",
      type: "predict",
      title: "// and % with negatives",
      subskills: ["floor-and-remainder"],
      prompt: ["Give the output without running the code."],
      program: py`
        print(17 // 5, 17 % 5)
        print(-17 // 5, -17 % 5)
        print(17 // -5, 17 % -5)
        print(int(-17 / 5))
        print(-7 % 2 == 1)
      `,
      expected: { kind: "prints", stdout: "3 2\n-4 3\n-4 -3\n-3\nTrue\n" },
      explanation: [
        "`//` rounds towards minus infinity: -3.4 rounds down to -4.",
        "`%` then makes `(a // b) * b + a % b` equal `a`, so `-17 % 5` is 3 and `17 % -5` is -3. The remainder takes the sign of the divisor.",
        "`int()` cuts towards zero instead, so `int(-17 / 5)` is -3.",
        "`-7 % 2` is 1, so `n % 2 == 1` is a correct odd test for negative numbers too.",
      ],
    },
    {
      id: "or-and-short-circuit",
      type: "predict",
      title: "What and and or return",
      subskills: ["boolean-logic"],
      prompt: ["Give the output without running the code."],
      program: py`
        name = ""
        count = 0
        print(name or "guest")
        print(count or 10)
        print(0 and 1 / 0)
        print(not [], None or [] or "last")
      `,
      expected: { kind: "prints", stdout: "guest\n10\n0\nTrue last\n" },
      explanation: [
        "`or` gives its first truthy operand, or its last operand when none is truthy. The empty string and 0 are falsy, so lines 3 and 4 print the right side.",
        "`and` stops at the first falsy operand and gives it back, so line 5 prints 0 and never divides by zero.",
        '`not []` is True because an empty list is falsy. `None or [] or "last"` passes two falsy operands and gives `"last"`.',
      ],
      followUps: [
        {
          question: "Line 5 becomes `print(1 and 1 / 0)`. What happens now?",
          line: 5,
          replacement: "print(1 and 1 / 0)",
          expected: { kind: "raises", exception: "ZeroDivisionError", stdout: "guest\n10\n" },
        },
      ],
    },
    {
      id: "what-to-wear",
      type: "trace",
      title: "advice(temp, raining) on five days",
      subskills: ["one-branch", "boolean-logic"],
      prompt: [
        "`advice` is a function. Each `print(advice(...))` runs its body with `temp` and `raining` set to the two values in brackets, and the `return` that runs hands back the word that is printed.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def advice(temp, raining):
            if temp >= 25 and not raining:
                return "shorts"
            elif raining or temp < 5:
                return "coat"
            elif temp >= 15:
                return "jumper"
            else:
                return "jacket"

        print(advice(30, True))
        print(advice(18, False))
        print(advice(25, False))
        print(advice(4, False))
        print(advice(10, False))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`coat`, `jumper`, `shorts`, `coat` and `jacket`, one per line.",
          check: { kind: "stdout", expected: "coat\njumper\nshorts\ncoat\njacket\n" },
        },
        {
          question:
            "For `advice(30, True)`, what do `temp >= 25`, `not raining` and `raining or temp < 5` give?",
          answer:
            "`temp >= 25` is True but `not raining` is False, so the `and` is False. The next condition, `raining or temp < 5`, is True.",
          check: {
            kind: "value",
            expr: "(temp >= 25, not raining, raining or temp < 5)",
            expected: "(True, False, True)",
            at: { line: 5, when: "temp == 30" },
          },
        },
        {
          question: "For `advice(18, False)`, is `not raining` on line 2 ever evaluated? Why?",
          answer: "No. `temp >= 25` is False, so `and` stops without reading its right side.",
          check: { kind: "judged" },
        },
        {
          question:
            "For `advice(18, False)`, give the number of the line that returns, then how many conditions were tested, as two numbers.",
          answer: "Line 7, after three conditions: lines 2, 4 and 6.",
          check: {
            kind: "value",
            expr: "(temp >= 25 and not raining, raining or temp < 5, temp >= 15)",
            expected: "(False, False, True)",
            accept: ["(7, 3)"],
            at: { line: 7, when: "temp == 18" },
          },
        },
        {
          question:
            "`advice(25, False)` passes both `temp >= 25` and `temp >= 15`. Which line runs after line 2?",
          answer:
            "Line 3. The first true condition wins and the rest of the chain is skipped, so it returns `shorts`.",
          check: {
            kind: "value",
            expr: "next_line",
            expected: "3",
            at: { line: 2, when: "temp == 25", moment: "after" },
          },
        },
        {
          question:
            "Swap the tests so that `temp >= 15` comes first and `temp >= 25 and not raining` third. What does `advice(25, False)` return now?",
          answer: "`jumper`. The first true condition wins, so `shorts` can never be returned.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "ticket-price",
      type: "implement",
      title: "ticket_price(age, is_student)",
      subskills: ["one-branch", "boolean-logic"],
      prompt: [
        "A small cinema prices tickets with the rules below, read from the top. The first rule that fits decides the price.",
        "Under 5: 0. From 5 to 15: 6. 65 or over: 7. A student of any other age: 8. Everyone else: 12.",
        "Write the body of `ticket_price(age, is_student)`, where `age` is a whole number and `is_student` is True or False. The starter gives the first line; `return` hands the price back.",
      ],
      starter: py`
        def ticket_price(age, is_student):
            pass
      `,
      tests: [
        { call: "ticket_price(3, False)", expected: "0" },
        { call: "ticket_price(4, True)", expected: "0" },
        { call: "ticket_price(5, False)", expected: "6" },
        { call: "ticket_price(15, True)", expected: "6" },
        { call: "ticket_price(16, True)", expected: "8" },
        { call: "ticket_price(16, False)", expected: "12" },
        { call: "ticket_price(64, False)", expected: "12" },
        { call: "ticket_price(65, True)", expected: "7" },
      ],
      reference: py`
        def ticket_price(age, is_student):
            if age < 5:
                return 0
            elif age <= 15:
                return 6
            elif age >= 65:
                return 7
            elif is_student:
                return 8
            else:
                return 12
      `,
      alsoAccepted: [
        py`
          def ticket_price(age, is_student):
              if age < 5:
                  price = 0
              elif age < 16:
                  price = 6
              elif age >= 65:
                  price = 7
              elif is_student:
                  price = 8
              else:
                  price = 12
              return price
        `,
      ],
      wrong: [
        {
          why: "Uses separate `if` statements, so a later rule overwrites an earlier one: a 3-year-old pays 6.",
          code: py`
            def ticket_price(age, is_student):
                price = 12
                if age < 5:
                    price = 0
                if age <= 15:
                    price = 6
                if age >= 65:
                    price = 7
                if is_student:
                    price = 8
                return price
          `,
        },
        {
          why: "Writes `age < 15`, so a 15-year-old falls through to the adult rules.",
          code: py`
            def ticket_price(age, is_student):
                if age < 5:
                    return 0
                elif age < 15:
                    return 6
                elif age >= 65:
                    return 7
                elif is_student:
                    return 8
                else:
                    return 12
          `,
        },
        {
          why: "Tests the student rule before the age rules, so the order of the chain is wrong and a student of 65 pays 8.",
          code: py`
            def ticket_price(age, is_student):
                if is_student and age >= 16:
                    return 8
                elif age < 5:
                    return 0
                elif age <= 15:
                    return 6
                elif age >= 65:
                    return 7
                else:
                    return 12
          `,
        },
      ],
    },
    {
      id: "share-the-flour",
      type: "scenario",
      title: "Flour, sweets and a clock",
      subskills: ["floor-and-remainder", "types-and-values"],
      prompt: [
        "Write the three functions. Every argument is a whole number, and there is always at least one person or child.",
        "`flour_each(grams, people)`: a baker splits a bag of flour evenly between people. Return the grams each one gets, with any fraction of a gram kept.",
        "`sweets_each(sweets, children)`: sweets are shared equally and no sweet is cut up. Return how many sweets each child gets, as an int. Sweets that cannot be shared equally stay in the bag.",
        "`hour_later(hour, wait)`: a 24-hour clock shows the hours 0 to 23. It shows `hour` now. Return the hour it shows after `wait` more hours. `wait` is 0 or more, and may be longer than a day.",
      ],
      starter: py`
        def flour_each(grams, people):
            pass


        def sweets_each(sweets, children):
            pass


        def hour_later(hour, wait):
            pass
      `,
      tests: [
        { call: "flour_each(250, 4)", expected: "62.5" },
        { call: "flour_each(900, 3)", expected: "300" },
        { call: "sweets_each(29, 6)", expected: "4" },
        { call: "sweets_each(5, 8)", expected: "0" },
        { call: "type(sweets_each(24, 6)).__name__", expected: "'int'" },
        { call: "hour_later(10, 5)", expected: "15" },
        { call: "hour_later(22, 5)", expected: "3" },
        { call: "hour_later(23, 1)", expected: "0" },
        { call: "hour_later(20, 54)", expected: "2" },
      ],
      reference: py`
        def flour_each(grams, people):
            return grams / people


        def sweets_each(sweets, children):
            return sweets // children


        def hour_later(hour, wait):
            return (hour + wait) % 24
      `,
      alsoAccepted: [
        py`
          def flour_each(grams, people):
              share = grams / people
              return share


          def sweets_each(sweets, children):
              return int(sweets / children)


          def hour_later(hour, wait):
              total = hour + wait
              return total - total // 24 * 24
        `,
        py`
          def flour_each(grams, people):
              return grams / people


          def sweets_each(sweets, children):
              left = sweets % children
              return (sweets - left) // children


          def hour_later(hour, wait):
              while wait > 0:
                  hour = hour + 1
                  if hour == 24:
                      hour = 0
                  wait = wait - 1
              return hour
        `,
      ],
      wrong: [
        {
          why: "Shares the flour with `//`, which drops the half gram: 250 g between 4 gives 62, not 62.5.",
          code: py`
            def flour_each(grams, people):
                return grams // people


            def sweets_each(sweets, children):
                return sweets // children


            def hour_later(hour, wait):
                return (hour + wait) % 24
          `,
        },
        {
          why: "Shares the sweets with `/`, so 29 between 6 gives 4.83... sweets each.",
          code: py`
            def flour_each(grams, people):
                return grams / people


            def sweets_each(sweets, children):
                return sweets / children


            def hour_later(hour, wait):
                return (hour + wait) % 24
          `,
        },
        {
          why: "Takes 24 off once, so a wait of more than a day can still leave an hour above 23.",
          code: py`
            def flour_each(grams, people):
                return grams / people


            def sweets_each(sweets, children):
                return sweets // children


            def hour_later(hour, wait):
                later = hour + wait
                if later > 23:
                    later = later - 24
                return later
          `,
        },
        {
          why: "Gives back the sweets left in the bag, `sweets % children`, instead of the number each child gets.",
          code: py`
            def flour_each(grams, people):
                return grams / people


            def sweets_each(sweets, children):
                return sweets % children


            def hour_later(hour, wait):
                return (hour + wait) % 24
          `,
        },
      ],
    },
    {
      id: "postage-and-ride",
      type: "scenario",
      title: "Postage bands and a park ride",
      subskills: ["one-branch", "boolean-logic"],
      prompt: [
        "Write the two functions. `grams` and `height` are whole numbers, and `with_adult` is True or False.",
        '`band(grams)`: a parcel gets one postage band. Up to and including 100 g is `"small"`, above that up to and including 1000 g is `"medium"`, and anything heavier is `"large"`.',
        "`can_ride(height, with_adult)`: a ride lets someone on if they are at least 120 cm tall. It also lets on anyone who comes with an adult, whatever their height. Return True or False.",
      ],
      starter: py`
        def band(grams):
            pass


        def can_ride(height, with_adult):
            pass
      `,
      tests: [
        { call: "band(40)", expected: "'small'" },
        { call: "band(100)", expected: "'small'" },
        { call: "band(101)", expected: "'medium'" },
        { call: "band(1000)", expected: "'medium'" },
        { call: "band(1001)", expected: "'large'" },
        { call: "can_ride(120, False)", expected: "True" },
        { call: "can_ride(95, True)", expected: "True" },
        { call: "can_ride(150, True)", expected: "True" },
        { call: "can_ride(119, False)", expected: "False" },
      ],
      reference: py`
        def band(grams):
            if grams <= 100:
                return "small"
            elif grams <= 1000:
                return "medium"
            else:
                return "large"


        def can_ride(height, with_adult):
            return height >= 120 or with_adult
      `,
      alsoAccepted: [
        py`
          def band(grams):
              if grams > 1000:
                  return "large"
              if grams > 100:
                  return "medium"
              return "small"


          def can_ride(height, with_adult):
              if with_adult:
                  return True
              elif height >= 120:
                  return True
              else:
                  return False
        `,
        py`
          def band(grams):
              name = "large"
              if grams <= 1000:
                  name = "medium"
              if grams <= 100:
                  name = "small"
              return name


          def can_ride(height, with_adult):
              return not (height < 120 and not with_adult)
        `,
      ],
      wrong: [
        {
          why: "Tests the bands with separate `if` statements that all run, so a 40 g parcel is set to small and then to medium.",
          code: py`
            def band(grams):
                name = "large"
                if grams <= 100:
                    name = "small"
                if grams <= 1000:
                    name = "medium"
                return name


            def can_ride(height, with_adult):
                return height >= 120 or with_adult
          `,
        },
        {
          why: "Joins the ride's two tests with `and`, so a tall person on their own is turned away.",
          code: py`
            def band(grams):
                if grams <= 100:
                    return "small"
                elif grams <= 1000:
                    return "medium"
                else:
                    return "large"


            def can_ride(height, with_adult):
                return height >= 120 and with_adult
          `,
        },
        {
          why: "Writes `<` for both limits, so a parcel of exactly 100 g is medium.",
          code: py`
            def band(grams):
                if grams < 100:
                    return "small"
                elif grams < 1000:
                    return "medium"
                else:
                    return "large"


            def can_ride(height, with_adult):
                return height >= 120 or with_adult
          `,
        },
      ],
    },
    {
      id: "form-and-heater",
      type: "scenario",
      title: "A sign-up form and a heater",
      subskills: ["one-branch", "boolean-logic"],
      prompt: [
        "Write the two functions. `has_email` is True or False, and `password_length` and `temp` are whole numbers.",
        "`problems(has_email, password_length)`: a sign-up form tells people how many things they still have to fix. A missing email is one problem, and a password shorter than 8 is one problem. Return how many of them the form has: 0, 1 or 2. The starter sets up `count` and returns it.",
        '`heater(temp)`: the heater is `"on"` when the room is below 18 degrees, and `"off"` at 18 or more.',
      ],
      starter: py`
        def problems(has_email, password_length):
            count = 0

            return count


        def heater(temp):
            pass
      `,
      tests: [
        { call: "problems(True, 8)", expected: "0" },
        { call: "problems(False, 12)", expected: "1" },
        { call: "problems(True, 7)", expected: "1" },
        { call: "problems(False, 0)", expected: "2" },
        { call: "heater(17)", expected: "'on'" },
        { call: "heater(18)", expected: "'off'" },
        { call: "heater(30)", expected: "'off'" },
      ],
      reference: py`
        def problems(has_email, password_length):
            count = 0
            if not has_email:
                count = count + 1
            if password_length < 8:
                count = count + 1
            return count


        def heater(temp):
            if temp < 18:
                return "on"
            return "off"
      `,
      alsoAccepted: [
        py`
          def problems(has_email, password_length):
              if not has_email and password_length < 8:
                  return 2
              elif not has_email or password_length < 8:
                  return 1
              else:
                  return 0


          def heater(temp):
              if temp < 18:
                  return "on"
              else:
                  return "off"
        `,
        py`
          def problems(has_email, password_length):
              return (not has_email) + (password_length < 8)


          def heater(temp):
              state = "off"
              if temp < 18:
                  state = "on"
              return state
        `,
      ],
      wrong: [
        {
          why: "Joins the form's checks with `elif`, so only the first problem is counted: no email and a short password give 1, not 2.",
          code: py`
            def problems(has_email, password_length):
                count = 0
                if not has_email:
                    count = count + 1
                elif password_length < 8:
                    count = count + 1
                return count


            def heater(temp):
                if temp < 18:
                    return "on"
                else:
                    return "off"
          `,
        },
        {
          why: "Joins the form's checks with `or`, so a form with both problems adds 1, not 2.",
          code: py`
            def problems(has_email, password_length):
                count = 0
                if not has_email or password_length < 8:
                    count = count + 1
                return count


            def heater(temp):
                if temp < 18:
                    return "on"
                else:
                    return "off"
          `,
        },
        {
          why: "Says nothing about a warm room, so `heater(18)` gives `None`.",
          code: py`
            def problems(has_email, password_length):
                count = 0
                if not has_email:
                    count = count + 1
                if password_length < 8:
                    count = count + 1
                return count


            def heater(temp):
                if temp < 18:
                    return "on"
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "frame", type: "frames" }],
    programs: [
      {
        id: "parking",
        code: py`
          hours = minutes // 60
          extra = minutes % 60
          fee = hours * 1.25
          if extra == 0:
              note = "whole hours"
          elif extra <= 15:
              note = "grace period"
          else:
              fee = fee + 1.25
              note = "part hour charged"
        `,
        bind: [{ type: "frames" }],
      },
    ],
    presets: [
      {
        id: "A",
        label: "minutes = 140",
        program: "parking",
        setup: "minutes = 140",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "`140 // 60` is 2, so bind `hours` to 2.",
            ask: {
              kind: "value",
              prompt: "What is `hours`?",
              answer: "2",
              check: {
                expr: "hours",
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
                        name: "minutes",
                        value: 140,
                      },
                      {
                        name: "hours",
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
            caption: "`140 % 60` is the 20 minutes left over, so bind `extra` to 20.",
            ask: {
              kind: "value",
              prompt: "What is `extra`?",
              answer: "20",
              check: {
                expr: "extra",
                expected: "20",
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
                        name: "minutes",
                        value: 140,
                      },
                      {
                        name: "hours",
                        value: 2,
                      },
                      {
                        name: "extra",
                        value: 20,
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
            caption: "An int times a float is a float, so bind `fee` to 2.5.",
            ask: {
              kind: "choice",
              prompt: "Is `fee` an int or a float?",
              options: ["int", "float"],
              answer: "float",
              check: {
                expr: "type(fee).__name__",
                expected: "'float'",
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
                        name: "minutes",
                        value: 140,
                      },
                      {
                        name: "hours",
                        value: 2,
                      },
                      {
                        name: "extra",
                        value: 20,
                      },
                      {
                        name: "fee",
                        value: 2.5,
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
            caption: "`extra == 0` is False, so skip to the `elif`.",
            result: {
              expr: "extra == 0",
              value: false,
            },
            ask: {
              kind: "choice",
              prompt: "Is `extra == 0` True or False?",
              options: ["True", "False"],
              answer: "False",
              check: {
                expr: "extra == 0",
                expected: "False",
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
                        name: "minutes",
                        value: 140,
                      },
                      {
                        name: "hours",
                        value: 2,
                      },
                      {
                        name: "extra",
                        value: 20,
                      },
                      {
                        name: "fee",
                        value: 2.5,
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
            caption: "`extra <= 15` is False too, so the `else` branch runs.",
            result: {
              expr: "extra <= 15",
              value: false,
            },
            ask: {
              kind: "choice",
              prompt: "Which line runs next?",
              options: ["7", "9"],
              answer: "9",
              check: {
                expr: "next_line",
                expected: "9",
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
                        name: "minutes",
                        value: 140,
                      },
                      {
                        name: "hours",
                        value: 2,
                      },
                      {
                        name: "extra",
                        value: 20,
                      },
                      {
                        name: "fee",
                        value: 2.5,
                      },
                    ],
                  },
                ],
                objects: [],
              },
            ],
          },
          {
            line: 9,
            caption: "Read the old `fee`, add 1.25, and rebind `fee` to 3.75.",
            ask: {
              kind: "value",
              prompt: "What is `fee` now?",
              answer: "3.75",
              check: {
                expr: "fee",
                expected: "3.75",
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
                        name: "minutes",
                        value: 140,
                      },
                      {
                        name: "hours",
                        value: 2,
                      },
                      {
                        name: "extra",
                        value: 20,
                      },
                      {
                        name: "fee",
                        value: 3.75,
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
            caption: "Bind `note`. This is the last line of the chain.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "minutes",
                        value: 140,
                      },
                      {
                        name: "hours",
                        value: 2,
                      },
                      {
                        name: "extra",
                        value: 20,
                      },
                      {
                        name: "fee",
                        value: 3.75,
                      },
                      {
                        name: "note",
                        value: "part hour charged",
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
        label: "minutes = 190",
        program: "parking",
        setup: "minutes = 190",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "`190 // 60` is 3, so bind `hours` to 3.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "minutes",
                        value: 190,
                      },
                      {
                        name: "hours",
                        value: 3,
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
            caption: "`190 % 60` is 10, so bind `extra` to 10.",
            ask: {
              kind: "value",
              prompt: "What is `extra`?",
              answer: "10",
              check: {
                expr: "extra",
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
                        name: "minutes",
                        value: 190,
                      },
                      {
                        name: "hours",
                        value: 3,
                      },
                      {
                        name: "extra",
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
            line: 3,
            caption: "`3 * 1.25` is 3.75, so bind `fee` to 3.75.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "minutes",
                        value: 190,
                      },
                      {
                        name: "hours",
                        value: 3,
                      },
                      {
                        name: "extra",
                        value: 10,
                      },
                      {
                        name: "fee",
                        value: 3.75,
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
            caption: "`extra == 0` is False, so skip to the `elif`.",
            result: {
              expr: "extra == 0",
              value: false,
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "minutes",
                        value: 190,
                      },
                      {
                        name: "hours",
                        value: 3,
                      },
                      {
                        name: "extra",
                        value: 10,
                      },
                      {
                        name: "fee",
                        value: 3.75,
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
            caption: "`extra <= 15` is True, so this branch runs and the `else` is skipped.",
            result: {
              expr: "extra <= 15",
              value: true,
            },
            ask: {
              kind: "choice",
              prompt: "Which line runs next?",
              options: ["7", "9"],
              answer: "7",
              check: {
                expr: "next_line",
                expected: "7",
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
                        name: "minutes",
                        value: 190,
                      },
                      {
                        name: "hours",
                        value: 3,
                      },
                      {
                        name: "extra",
                        value: 10,
                      },
                      {
                        name: "fee",
                        value: 3.75,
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
            caption:
              "Bind `note`. The chain is done, so lines 8 to 10 never run, and the ten extra minutes cost nothing.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "minutes",
                        value: 190,
                      },
                      {
                        name: "hours",
                        value: 3,
                      },
                      {
                        name: "extra",
                        value: 10,
                      },
                      {
                        name: "fee",
                        value: 3.75,
                      },
                      {
                        name: "note",
                        value: "grace period",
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
        label: "minutes = 120",
        program: "parking",
        setup: "minutes = 120",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "`120 // 60` is 2, so bind `hours` to 2.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "minutes",
                        value: 120,
                      },
                      {
                        name: "hours",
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
            caption: "`120 % 60` is 0: no minutes are left over.",
            ask: {
              kind: "value",
              prompt: "What is `extra`?",
              answer: "0",
              check: {
                expr: "extra",
                expected: "0",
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
                        name: "minutes",
                        value: 120,
                      },
                      {
                        name: "hours",
                        value: 2,
                      },
                      {
                        name: "extra",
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
            line: 3,
            caption: "Bind `fee` to `2 * 1.25`, which is 2.5.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "minutes",
                        value: 120,
                      },
                      {
                        name: "hours",
                        value: 2,
                      },
                      {
                        name: "extra",
                        value: 0,
                      },
                      {
                        name: "fee",
                        value: 2.5,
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
            caption: "`extra == 0` is True, so the first branch runs.",
            result: {
              expr: "extra == 0",
              value: true,
            },
            ask: {
              kind: "choice",
              prompt: "Is `extra == 0` True or False?",
              options: ["True", "False"],
              answer: "True",
              check: {
                expr: "extra == 0",
                expected: "True",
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
                        name: "minutes",
                        value: 120,
                      },
                      {
                        name: "hours",
                        value: 2,
                      },
                      {
                        name: "extra",
                        value: 0,
                      },
                      {
                        name: "fee",
                        value: 2.5,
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
            caption: "Bind `note`. The `elif` condition is never tested.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "global",
                    vars: [
                      {
                        name: "minutes",
                        value: 120,
                      },
                      {
                        name: "hours",
                        value: 2,
                      },
                      {
                        name: "extra",
                        value: 0,
                      },
                      {
                        name: "fee",
                        value: 2.5,
                      },
                      {
                        name: "note",
                        value: "whole hours",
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
      id: "to-hms",
      kind: "code",
      title: "to_hms(seconds)",
      subskills: ["floor-and-remainder", "types-and-values"],
      statement: [
        "A race timer records each finish as a whole number of seconds since the start.",
        "Write the body of `to_hms(seconds)`, which returns hours, minutes and seconds as ints, with minutes and seconds each from 0 to 59. For example, 3725 seconds is 1 hour, 2 minutes and 5 seconds.",
        "To return three values, write them after `return` separated by commas, as in `return h, m, s`; Python hands them back together as a tuple, written `(1, 2, 5)`.",
      ],
      starter: py`
        def to_hms(seconds):
            pass
      `,
      tests: [
        { call: "to_hms(3725)", expected: "(1, 2, 5)" },
        { call: "to_hms(59)", expected: "(0, 0, 59)" },
        { call: "to_hms(3600)", expected: "(1, 0, 0)" },
        { call: "to_hms(0)", expected: "(0, 0, 0)" },
        { call: "to_hms(86399)", expected: "(23, 59, 59)" },
        { call: "[type(x).__name__ for x in to_hms(7384)]", expected: "['int', 'int', 'int']" },
      ],
      reference: py`
        def to_hms(seconds):
            hours = seconds // 3600
            minutes = seconds % 3600 // 60
            return hours, minutes, seconds % 60
      `,
      alsoAccepted: [
        py`
          def to_hms(seconds):
              minutes, secs = divmod(seconds, 60)
              hours, minutes = divmod(minutes, 60)
              return hours, minutes, secs
        `,
      ],
      wrong: [
        {
          why: "Uses `/`, so the parts are floats with fractions instead of whole numbers.",
          code: py`
            def to_hms(seconds):
                hours = seconds / 3600
                minutes = seconds % 3600 / 60
                return hours, minutes, seconds % 60
          `,
        },
        {
          why: "Counts every minute in `seconds`, so the minutes are not reduced below 60: 3725 gives 62 minutes.",
          code: py`
            def to_hms(seconds):
                hours = seconds // 3600
                minutes = seconds // 60
                return hours, minutes, seconds % 60
          `,
        },
      ],
    },
    {
      id: "is-leap",
      kind: "code",
      title: "is_leap(year)",
      subskills: ["boolean-logic", "floor-and-remainder"],
      statement: [
        "In the calendar most of the world uses, a year is a leap year when it divides exactly by 4. Years that divide by 100 are the exception: they are leap years only if they also divide by 400.",
        "Write `is_leap(year)`, which returns `True` or `False`. Use only arithmetic and the operators `and`, `or` and `not`: no `if`.",
      ],
      starter: py`
        def is_leap(year):
            pass
      `,
      forbidden: ["if"],
      tests: [
        { call: "is_leap(2024)", expected: "True" },
        { call: "is_leap(2023)", expected: "False" },
        { call: "is_leap(1900)", expected: "False" },
        { call: "is_leap(2000)", expected: "True" },
        { call: "is_leap(2100)", expected: "False" },
        { call: "is_leap(2400)", expected: "True" },
        { call: "type(is_leap(2024)).__name__", expected: "'bool'" },
      ],
      reference: py`
        def is_leap(year):
            return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
      `,
      alsoAccepted: [
        py`
          def is_leap(year):
              return year % 400 == 0 or (year % 4 == 0 and year % 100 != 0)
        `,
      ],
      wrong: [
        {
          why: "Leaves out the 400 rule, so 2000 is not a leap year.",
          code: py`
            def is_leap(year):
                return year % 4 == 0 and year % 100 != 0
          `,
        },
        {
          why: "Joins the rules with `or`, so 1900 counts as a leap year because it divides by 4.",
          code: py`
            def is_leap(year):
                return year % 4 == 0 or year % 400 == 0
          `,
        },
        {
          why: "Leans on truthiness: `year % 100 or ...` gives back the remainder itself, so 2024 returns the int 24 instead of `True`.",
          code: py`
            def is_leap(year):
                return year % 4 == 0 and (year % 100 or year % 400 == 0)
          `,
        },
      ],
    },
    {
      id: "grade",
      kind: "code",
      title: "grade(score)",
      subskills: ["one-branch"],
      statement: [
        "A quiz is marked out of 100 in whole marks.",
        'Write `grade(score)` with one `if` / `elif` / `else` chain. It returns `"A"` for 80 to 100, `"B"` for 65 to 79, `"C"` for 50 to 64 and `"F"` below 50. A score below 0 or above 100 is a typing mistake, and the function returns `"invalid"`.',
      ],
      starter: py`
        def grade(score):
            pass
      `,
      tests: [
        { call: "grade(100)", expected: "'A'" },
        { call: "grade(80)", expected: "'A'" },
        { call: "grade(79)", expected: "'B'" },
        { call: "grade(65)", expected: "'B'" },
        { call: "grade(64)", expected: "'C'" },
        { call: "grade(50)", expected: "'C'" },
        { call: "grade(49)", expected: "'F'" },
        { call: "grade(0)", expected: "'F'" },
        { call: "grade(-1)", expected: "'invalid'" },
        { call: "grade(101)", expected: "'invalid'" },
      ],
      reference: py`
        def grade(score):
            if score < 0 or score > 100:
                return "invalid"
            elif score >= 80:
                return "A"
            elif score >= 65:
                return "B"
            elif score >= 50:
                return "C"
            else:
                return "F"
      `,
      alsoAccepted: [
        py`
          def grade(score):
              if not 0 <= score <= 100:
                  letter = "invalid"
              elif score >= 80:
                  letter = "A"
              elif score >= 65:
                  letter = "B"
              elif score >= 50:
                  letter = "C"
              else:
                  letter = "F"
              return letter
        `,
      ],
      wrong: [
        {
          why: "Tests the lowest band first, so every score of 50 or more stops at `C`.",
          code: py`
            def grade(score):
                if score < 0 or score > 100:
                    return "invalid"
                elif score >= 50:
                    return "C"
                elif score >= 65:
                    return "B"
                elif score >= 80:
                    return "A"
                else:
                    return "F"
          `,
        },
        {
          why: "Writes `score > 80`, so a score of exactly 80 gets `B`.",
          code: py`
            def grade(score):
                if score < 0 or score > 100:
                    return "invalid"
                elif score > 80:
                    return "A"
                elif score >= 65:
                    return "B"
                elif score >= 50:
                    return "C"
                else:
                    return "F"
          `,
        },
        {
          why: "Joins the range check with `and`, which no score can pass, so 101 is graded `A`.",
          code: py`
            def grade(score):
                if score < 0 and score > 100:
                    return "invalid"
                elif score >= 80:
                    return "A"
                elif score >= 65:
                    return "B"
                elif score >= 50:
                    return "C"
                else:
                    return "F"
          `,
        },
      ],
    },
    {
      id: "fix-shipping",
      kind: "code",
      title: "Fix shipping(total)",
      subskills: ["one-branch"],
      statement: [
        "A shop charges postage by order total, in whole pounds: orders of 50 or more ship free, orders of 20 or more pay 2, and every other order pays 5.",
        "The function below gives the wrong price for some orders, because both of its `if` statements can run. Fix it so that exactly one price applies.",
      ],
      starter: py`
        def shipping(total):
            cost = 5
            if total >= 50:
                cost = 0
            if total >= 20:
                cost = 2
            return cost
      `,
      tests: [
        { call: "shipping(60)", expected: "0" },
        { call: "shipping(50)", expected: "0" },
        { call: "shipping(49)", expected: "2" },
        { call: "shipping(20)", expected: "2" },
        { call: "shipping(19)", expected: "5" },
        { call: "shipping(0)", expected: "5" },
      ],
      reference: py`
        def shipping(total):
            cost = 5
            if total >= 50:
                cost = 0
            elif total >= 20:
                cost = 2
            return cost
      `,
      alsoAccepted: [
        py`
          def shipping(total):
              if total >= 50:
                  return 0
              elif total >= 20:
                  return 2
              else:
                  return 5
        `,
      ],
      wrong: [
        {
          why: "Makes one chain but tests the lower band first, so the free band is never reached.",
          code: py`
            def shipping(total):
                cost = 5
                if total >= 20:
                    cost = 2
                elif total >= 50:
                    cost = 0
                return cost
          `,
        },
        {
          why: "Writes `total > 50`, so an order of exactly 50 still pays 2.",
          code: py`
            def shipping(total):
                cost = 5
                if total > 50:
                    cost = 0
                elif total >= 20:
                    cost = 2
                return cost
          `,
        },
      ],
    },
  ],

  defence: [
    '"Why `//` and not `/` here, and what would your function give for a negative input?"',
    '"Which branch runs for an input exactly on a boundary of the rules, and why that one?"',
    '"Would two separate `if` statements give the same answers? Show me an input where they would not."',
    '"Where does your code rely on truthiness, and which value of the input would break that?"',
  ],
} satisfies SubconceptInput;
