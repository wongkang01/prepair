// DSA-B3.2 Reading Errors: the second Bronze 3 subconcept.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.functions.reading-errors",
  code: "DSA-B3.2",
  track: "dsa",
  tier: "bronze",
  subtier: 3,
  pattern: "Functions",
  name: "Reading Errors",
  summary:
    "Tell a syntax, runtime and logic error apart, read a traceback from the bottom up to the line and the exception, know which common exception a line raises, and find an off-by-one by tracing the first and last turn.",
  buildsOn: [
    "dsa.functions.functions-and-scope",
    "dsa.values-and-control-flow.loops-and-accumulators",
  ],
  followedBy: ["dsa.abstract-data-types.exceptions"],

  triggers: ["crashes with", "wrong answer but no error", "works for some inputs", "off by one"],

  primer: {
    body: [
      {
        kind: "text",
        text: "A failure is one of three kinds. A syntax error means Python cannot read the file, so no line runs at all. A runtime error happens when a line asks for something impossible: Python stops on that line and raises an exception. A logic error gives no message; the program finishes with a wrong answer.",
      },
      {
        kind: "text",
        text: "An exception nobody handles prints a traceback. It lists the calls that were active, outermost first, each with its file, line number and source line. The last line names the exception and gives a message. Read it from the bottom up: the bottom entry is where it failed, and each entry above is the call that led there.",
      },
      {
        kind: "text",
        text: '`IndexError`: a position outside a sequence, as in `"abc"[3]`. `KeyError`: a key the dictionary does not hold. `TypeError`: an operation the type does not allow, as in `len(5)`. `ValueError`: the right type with an unusable value, as in `int("4.0")`. `NameError`: a name with no value yet. `ZeroDivisionError`: `/`, `//` or `%` by zero.',
      },
      {
        kind: "text",
        text: "An off-by-one error makes a loop run one turn too many or too few, or read one position too far. Trace only the first and the last turn by hand, and write down the exact index each one reads.",
      },
    ],
    links: [
      {
        title: "Python tutorial: Errors and Exceptions",
        url: "https://docs.python.org/3/tutorial/errors.html",
        note: "the sections on syntax errors and on exceptions",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "classify",
        title: "Syntax, runtime, logic",
        statement: "Classify a failure as a syntax error, a runtime error or a logic error.",
        opening:
          '"Three programs fail. One is meant to print a weekly total, prints 0 and ends normally. One prints four lines, then stops at line 6 with TypeError. One prints nothing at all, because its last line is missing a colon. Classify each, and say how you know."',
        level4:
          '"The first is a logic error: it ran to the end and gave a wrong answer, and nothing told me, so I only know by comparing with the answer I expected. The second is a runtime error: lines 1 to 5 ran, and line 6 asked for something its values could not do. The third is a syntax error: Python reads the whole file before running any of it, so even the first line never printed. A runtime error can hide in a branch that only some inputs reach, so a program that works for some inputs is not proved correct. The logic error is the costly one, because I need a test with a known answer to catch it."',
        belowLevel4:
          "The player calls every failure a bug, or says the syntax error must have printed the lines before the colon.",
        followUps: [
          {
            when: "The player thinks the lines before the missing colon still run.",
            ask: '"When does Python check the shape of the code: as each line runs, or before the first one does?"',
          },
        ],
      },
      {
        id: "read-traceback",
        title: "Read a traceback",
        statement: "Read a traceback bottom-up and name the line and the exception type.",
        opening:
          '"A traceback lists `<module>` at line 31, then `load` at line 12, then `parse` at line 7, and ends with `ValueError: invalid literal for int()`. Where did it fail, and where do you start looking for the bug?"',
        level4:
          '"I read from the bottom. The last line is the exception, ValueError, and the entry just above it is where it was raised: line 7, inside `parse`. Each entry above is the call that led there, so `load` called `parse` from line 12, and the module called `load` from line 31. ValueError from `int` means `parse` got text that is not a whole number, so I look at the value on line 7 first. If `parse` is right for good input, the bad text came from its caller, so I go up one entry to line 12 and ask where that value was made. The failing line and the faulty line are not always the same."',
        belowLevel4:
          "The player starts at the top entry, or assumes the bug must be on the bottom line.",
        followUps: [
          {
            when: "The player starts reading at the top.",
            ask: '"Which entry names the line that was running when Python stopped: the first or the last?"',
          },
        ],
      },
      {
        id: "which-exception",
        title: "Which exception",
        statement:
          "Predict which of `IndexError`, `KeyError`, `TypeError`, `ValueError`, `NameError` or `ZeroDivisionError` a snippet raises.",
        opening:
          '"Name the exception each line raises: `[1, 2][2]`, `{"a": 1}["b"]`, `"3" * "3"`, `int("3.5")`, `7 % 0`, and `prnt(1)` where `prnt` was never defined."',
        level4:
          '"`[1, 2][2]` is IndexError: a two-item list has positions 0 and 1. The dictionary lookup is KeyError, because it holds no key "b"; `get` would give None instead. Multiplying two strings is TypeError: a string can be repeated by an int, not by a string. `int("3.5")` is ValueError: it is a string, the right type, but not text of a whole number. `7 % 0` is ZeroDivisionError, like `/` and `//`. `prnt(1)` is NameError, and only when that line runs. The type tells me what to look at: a position, a key, a type, a value, a name or a divisor."',
        belowLevel4: "The player mixes up TypeError and ValueError, or IndexError and KeyError.",
        followUps: [
          {
            when: 'The player says `int("3.5")` raises TypeError.',
            ask: '"Is the argument the wrong type, or the right type holding a value `int` cannot use?"',
          },
        ],
      },
      {
        id: "off-by-one",
        title: "Off by one",
        statement: "Find an off-by-one error by tracing the first and last iteration.",
        opening:
          '"`for i in range(1, len(bins)):` should visit every bin in a list. Which bin does it miss, and how do you find that without running it?"',
        level4:
          '"I trace only the ends. The first turn has `i` equal to 1, so it reads the second bin. The last turn has `i` equal to `len(bins) - 1`, the last bin, because the stop is never produced. So it runs one turn too few and misses bin 0. `range(len(bins))` fixes it, n turns for n bins. The opposite mistake, `range(len(bins) + 1)`, runs one turn too many and crashes with IndexError on the last turn. A one-item list is the edge case that shows it fastest: this loop runs zero turns on it and visits nothing."',
        belowLevel4:
          "The player runs the code on a long input and stares at the output instead of checking the two ends.",
        followUps: [
          {
            when: "The player says the loop misses the last bin.",
            ask: '"What is the last value `range(1, 5)` produces? Which position is that in a list of 5?"',
          },
        ],
      },
    ],
  },

  drills: [
    {
      id: "fails-on-last-turn",
      type: "trace",
      title: "rises on [3, 5, 4, 8]",
      subskills: ["off-by-one", "which-exception"],
      prompt: [
        "`rises` should count how many readings are higher than the one before.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def rises(temps):
            count = 0
            for i in range(len(temps)):
                if temps[i + 1] > temps[i]:
                    count += 1
            return count

        print("checking")
        print(rises([3, 5, 4, 8]))
      `,
      checkpoints: [
        {
          question: "Which two values does the first turn compare?",
          answer: "`temps[1]`, which is 5, with `temps[0]`, which is 3.",
          check: {
            kind: "value",
            expr: "(temps[i + 1], temps[i])",
            expected: "(5, 3)",
            accept: ["(3, 5)"],
            at: { line: 4, hit: 1 },
          },
        },
        {
          question: "What are `i` and `count` when line 4 is reached on the last turn?",
          answer: "`i` is 3 and `count` is 2: 5 beat 3 and 8 beat 4.",
          check: {
            kind: "value",
            expr: "(i, count)",
            expected: "(3, 2)",
            at: { line: 4, hit: "last" },
          },
        },
        {
          question: "Which exception ends the run, and on which line?",
          answer:
            "`IndexError` on line 4: the last turn reads `temps[4]`, and the list has positions 0 to 3.",
          check: { kind: "raises", exception: "IndexError", line: 4 },
        },
        {
          question: "How many times is line 4 reached?",
          answer: "Four times, once per turn. The fourth one raises.",
          check: { kind: "runs", line: 4, expected: 4 },
        },
        {
          question: "What is printed before the error?",
          answer: "`checking`. The second `print` never gets a value to show.",
          check: { kind: "stdout", expected: "checking\n" },
        },
        {
          question: "Change line 3 so the loop stops one turn earlier. What is printed then?",
          answer:
            "`for i in range(len(temps) - 1):`. The last turn then compares positions 3 and 2, and the program prints `checking`, then `2`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "four-deep",
      type: "trace",
      title: "A traceback four entries deep",
      subskills: ["read-traceback"],
      prompt: [
        "`min(row)` gives the smallest number in `row`.",
        "The program stops with an exception. Answer each question as if you were reading its traceback.",
      ],
      tag: "trace:single-function",
      program: py`
        def mean(values):
            total = 0
            for v in values:
                total += v
            return total / len(values)

        def spread(rows):
            out = []
            for row in rows:
                out.append(mean(row) - min(row))
            return out

        def report(rows):
            gaps = spread(rows)
            return gaps[0]

        print(report([[4, 8], [], [5]]))
      `,
      checkpoints: [
        {
          question:
            "Which exception does the last line of the traceback name, and which line of the program raised it?",
          answer: "`ZeroDivisionError`, raised on line 5, inside `mean`.",
          check: { kind: "raises", exception: "ZeroDivisionError", line: 5 },
        },
        {
          question:
            "Which frames are active when the program fails, from the top of the traceback to the bottom? Give the function names, separated by commas, starting with `module`.",
          answer: "The module, `report`, `spread` and `mean`: one entry each.",
          check: {
            kind: "value",
            expr: "call_stack()",
            expected: "['<module>', 'report', 'spread', 'mean']",
            at: { line: 5, when: "len(values) == 0" },
          },
        },
        {
          question: "Which line of `spread` appears in the traceback?",
          answer:
            "Line 10, `out.append(mean(row) - min(row))`: the call to `mean` that never returned.",
          check: { kind: "judged" },
        },
        {
          question: "What is `out` in `spread` when the failing call to `mean` starts?",
          answer: "`[2.0]`: the first row gave a mean of 6.0, minus 4.",
          check: {
            kind: "value",
            expr: "out",
            expected: "[2.0]",
            at: { line: 10, when: "row == []" },
          },
        },
        {
          question: "What is printed?",
          answer:
            "Nothing. The `print` on line 17 is waiting for `report` to return, and it never does.",
          check: { kind: "stdout", expected: "" },
        },
        {
          question: "The failure is in `mean`. Is that where the bug is? Why?",
          answer:
            "Not necessarily. `mean` is right for any list with a number in it. The empty row came from the caller's data, so the fix belongs where an empty row should be skipped or reported: in `spread`, or wherever the rows were built.",
          check: { kind: "judged" },
        },
        {
          question:
            "If line 10 were `out.append(max(row) - mean(row))`, which exception would end the run, and on which line?",
          answer:
            "`ValueError` on line 10. The left side runs first, and `max` of an empty list raises before `mean` is ever called.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "one-past-the-end",
      type: "predict",
      title: "A while loop with <=",
      subskills: ["which-exception", "off-by-one"],
      prompt: [
        "Give the output without running the code. If it raises, say which exception and what was printed first.",
      ],
      program: py`
        names = ["Ana", "Ben", "Cy"]
        scores = [70, 85, 90]
        i = 0
        while i <= len(scores):
            print(names[i], scores[i])
            i += 1
      `,
      expected: { kind: "raises", exception: "IndexError", stdout: "Ana 70\nBen 85\nCy 90\n" },
      explanation: [
        "`<=` lets `i` reach 3, one past the last position, so the fourth turn reads `names[3]` and raises `IndexError` after three good lines.",
      ],
      followUps: [
        {
          question: "Line 4 becomes `while i < len(scores):`. What happens now?",
          line: 4,
          replacement: "while i < len(scores):",
          expected: { kind: "prints", stdout: "Ana 70\nBen 85\nCy 90\n" },
        },
        {
          question: "Line 5 becomes `print(names[i] + scores[i])`. What happens now?",
          line: 5,
          replacement: "print(names[i] + scores[i])",
          expected: { kind: "raises", exception: "TypeError", stdout: "" },
        },
      ],
    },
    {
      id: "first-error-wins",
      type: "predict",
      title: "int of every part",
      subskills: ["which-exception", "classify"],
      prompt: [
        "Give the output without running the code. If it raises, say which exception and what was printed first.",
      ],
      program: py`
        raw = "12, 7, x, 30"
        parts = raw.split(", ")
        total = 0
        for p in parts:
            total = total + int(p)
            print(total)
        print(totl)
      `,
      expected: { kind: "raises", exception: "ValueError", stdout: "12\n19\n" },
      explanation: [
        '`int("x")` gets a string, the right type, holding text that is not a number, so it raises `ValueError` on the third turn.',
        "The misspelt `totl` on line 7 never runs, so it causes nothing yet.",
      ],
      followUps: [
        {
          question: 'Line 1 becomes `raw = "12, 7, 30"`. What happens now?',
          line: 1,
          replacement: 'raw = "12, 7, 30"',
          expected: { kind: "raises", exception: "NameError", stdout: "12\n19\n49\n" },
        },
      ],
    },
    {
      id: "zero-then-missing",
      type: "predict",
      title: "Seats per team",
      subskills: ["which-exception"],
      prompt: [
        "`seats` and `booked` are dictionaries: `seats[team]` is the number stored under the key `team`.",
        "Give the output without running the code. If it raises, say which exception and what was printed first.",
      ],
      program: py`
        seats = {"red": 40, "blue": 0, "green": 25}
        booked = {"red": 30, "blue": 0, "green": 25}
        for team in ["red", "green", "blue", "gold"]:
            print(team, booked[team] * 100 // seats[team])
      `,
      expected: {
        kind: "raises",
        exception: "ZeroDivisionError",
        stdout: "red 75\ngreen 100\n",
      },
      explanation: [
        "Red is 3000 // 40 and green is 2500 // 25. Blue divides by its 0 seats, so the third turn raises `ZeroDivisionError` before `gold` is reached.",
      ],
      followUps: [
        {
          question:
            'Line 1 becomes `seats = {"red": 40, "blue": 10, "green": 25}`. What happens now?',
          line: 1,
          replacement: 'seats = {"red": 40, "blue": 10, "green": 25}',
          expected: {
            kind: "raises",
            exception: "KeyError",
            stdout: "red 75\ngreen 100\nblue 0\n",
          },
        },
      ],
    },
    {
      id: "no-message",
      type: "predict",
      title: "to_celsius with no error",
      subskills: ["classify"],
      prompt: [
        "`to_celsius` should turn a Fahrenheit temperature into Celsius, rounded down: subtract 32, then multiply by 5 and floor-divide by 9.",
        "Give the output without running the code.",
      ],
      program: py`
        def to_celsius(f):
            return f - 32 * 5 // 9

        print(to_celsius(212))
        print(to_celsius(32))
      `,
      expected: { kind: "prints", stdout: "195\n15\n" },
      explanation: [
        "`*` and `//` bind tighter than `-`, so the line computes `32 * 5 // 9`, which is 17, and subtracts that from `f`.",
        "Nothing crashes and nothing warns: it is a logic error, caught only by knowing that 212 should give 100.",
      ],
      followUps: [
        {
          question: "Line 2 becomes `return (f - 32) * 5 // 9`. What is printed now?",
          line: 2,
          replacement: "return (f - 32) * 5 // 9",
          expected: { kind: "prints", stdout: "100\n0\n" },
        },
        {
          question: 'Line 5 becomes `print(to_celsius("32"))`. What happens now?',
          line: 5,
          replacement: 'print(to_celsius("32"))',
          expected: { kind: "raises", exception: "TypeError", stdout: "195\n" },
        },
      ],
    },
    {
      id: "pair-window",
      type: "trace",
      title: "best_pair misses a pair",
      subskills: ["off-by-one", "classify"],
      prompt: [
        "`best_pair` should return the largest total of two neighbouring days' sales.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def best_pair(sales):
            best = 0
            for start in range(len(sales) - 2):
                total = sales[start] + sales[start + 1]
                if total > best:
                    best = total
            return best

        print(best_pair([2, 1, 4, 6]))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`5`. The right answer is 10, from the last two days.",
          check: { kind: "stdout", expected: "5\n" },
        },
        {
          question: "Which values does `start` take?",
          answer: "0 and 1: `range(4 - 2)` stops before 2.",
          check: {
            kind: "value",
            expr: "start",
            expected: "[0, 1]",
            at: { line: 4, hit: "all" },
          },
        },
        {
          question: "Which two positions does the last turn add? Give the two indices.",
          answer: "1 and 2, the sales 1 and 4.",
          check: {
            kind: "value",
            expr: "(start, start + 1)",
            expected: "(1, 2)",
            at: { line: 4, hit: "last" },
          },
        },
        {
          question: "How many pairs of neighbours does the loop add?",
          answer: "Three pairs, and the loop adds two.",
          check: { kind: "runs", line: 4, expected: 2 },
        },
        {
          question: "Is this a syntax, runtime or logic error?",
          answer:
            "A logic error: the program runs to the end and gives a wrong answer with no message.",
          check: { kind: "judged" },
        },
        {
          question: "What should line 3 be, and what does the last turn read then?",
          answer:
            "`for start in range(len(sales) - 1):`. The last `start` is 2, so the last turn reads positions 2 and 3.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "fix-check-letters",
      type: "implement",
      title: "Fix check_letters from its traceback",
      subskills: ["read-traceback", "which-exception"],
      prompt: [
        'A warehouse scanner reads parcel codes, and the last character of each code is its check letter. A failed scan is stored as an empty string. `check_letters(["17A", "", "40Q"])` should return `"AQ"`, skipping failed scans, but it crashes.',
        'The bottom of its traceback reads: `File "solution.py", line 4, in check_letters`, then `out = out + code[-1]`, then `IndexError: string index out of range`.',
        "Fix the function so that it skips failed scans.",
      ],
      starter: py`
        def check_letters(codes):
            out = ""
            for code in codes:
                out = out + code[-1]
            return out
      `,
      tests: [
        { call: 'check_letters(["17A", "", "40Q"])', expected: "'AQ'" },
        { call: 'check_letters(["9K", "4P", "1Z"])', expected: "'KPZ'" },
        { call: "check_letters([])", expected: "''" },
        { call: 'check_letters(["", ""])', expected: "''" },
        { call: 'check_letters(["", "3M"])', expected: "'M'" },
      ],
      reference: py`
        def check_letters(codes):
            out = ""
            for code in codes:
                out = out + code[-1:]
            return out
      `,
      alsoAccepted: [
        py`
          def check_letters(codes):
              out = ""
              for code in codes:
                  if code != "":
                      out = out + code[-1]
              return out
        `,
      ],
      wrong: [
        {
          why: 'Tests for a space instead of an empty string, so `""` still reaches `code[-1]` and raises `IndexError`.',
          code: py`
            def check_letters(codes):
                out = ""
                for code in codes:
                    if code != " ":
                        out = out + code[-1]
                return out
          `,
        },
        {
          why: 'Slices up to the last character instead of from it, so `"17A"` gives `"17"`.',
          code: py`
            def check_letters(codes):
                out = ""
                for code in codes:
                    out = out + code[:-1]
                return out
          `,
        },
        {
          why: "Takes the first character with a safe slice, so the crash is gone but the answer is wrong.",
          code: py`
            def check_letters(codes):
                out = ""
                for code in codes:
                    out = out + code[:1]
                return out
          `,
        },
      ],
    },
    {
      id: "fix-the-caller",
      type: "implement",
      title: "Fix share from its traceback",
      subskills: ["read-traceback"],
      prompt: [
        '`share(total, names)` splits a bill in whole pounds between the people named, rounding down. `share(90, ["Ana", "Bo", "Cy"])` should return 30, but it crashes.',
        "Its traceback, from the bottom up, reads: `TypeError: unsupported operand type(s) for //: 'int' and 'list'`; above that, `File \"solution.py\", line 2, in per_person` with `return total // people`; above that, `File \"solution.py\", line 5, in share` with `each = per_person(total, names)`.",
        "Other code calls `per_person` with a number of people, and it is correct. Fix the one line that is wrong.",
      ],
      starter: py`
        def per_person(total, people):
            return total // people

        def share(total, names):
            each = per_person(total, names)
            return each
      `,
      tests: [
        { call: 'share(90, ["Ana", "Bo", "Cy"])', expected: "30" },
        { call: 'share(10, ["Di"])', expected: "10" },
        { call: 'share(7, ["Ed", "Flo"])', expected: "3" },
        { call: 'type(share(50, ["Gus", "Hal"])).__name__', expected: "'int'" },
        { call: "per_person(90, 3)", expected: "30" },
      ],
      reference: py`
        def per_person(total, people):
            return total // people

        def share(total, names):
            each = per_person(total, len(names))
            return each
      `,
      wrong: [
        {
          why: "Changes `per_person` to take a list, so the other callers, which pass a number, now crash.",
          code: py`
            def per_person(total, people):
                return total // len(people)

            def share(total, names):
                each = per_person(total, names)
                return each
          `,
        },
        {
          why: "Passes the two arguments in the wrong order, so it divides the number of people by the total.",
          code: py`
            def per_person(total, people):
                return total // people

            def share(total, names):
                each = per_person(len(names), total)
                return each
          `,
        },
        {
          why: "Skips `per_person` and uses `/`, so the share is a float such as 30.0, not whole pounds.",
          code: py`
            def per_person(total, people):
                return total // people

            def share(total, names):
                each = total / len(names)
                return each
          `,
        },
      ],
    },
    {
      id: "name-the-exception",
      type: "trigger",
      title: "Nine symptoms",
      subskills: ["which-exception", "classify"],
      prompt: [
        "Each statement describes what a user saw.",
        "Name the exception that was raised, or what is needed instead, and the words that decided it.",
      ],
      statements: [
        {
          text: "A quiz app crashes with an error when it reaches question 11 of a list of 10 questions.",
          answer: "`IndexError`",
          subconcept: "dsa.functions.reading-errors",
          why: '"Crashes with" while reading a position past the end of a list.',
        },
        {
          text: "A stock report crashes with an error when it looks up, in its dictionary of stock, a product code that was never added.",
          answer: "`KeyError`",
          subconcept: "dsa.functions.reading-errors",
          why: "Looking up a key the dictionary does not hold.",
        },
        {
          text: "An age form crashes with an error when someone types `twelve` instead of a number, and the code passes the text to `int`.",
          answer: "`ValueError`",
          subconcept: "dsa.functions.reading-errors",
          why: "`int` gets a string, the right type, but text it cannot turn into a number.",
        },
        {
          text: "A label printer crashes with an error the first time it joins a name and a house number with `+`.",
          answer: "`TypeError`",
          subconcept: "dsa.functions.reading-errors",
          why: "`+` between a string and an int is an operation those types do not allow together.",
        },
        {
          text: "A script crashes with an error on the line that prints `totl`, though the line above it assigns `total`.",
          answer: "`NameError`",
          subconcept: "dsa.functions.reading-errors",
          why: "The misspelt name was never given a value, and Python finds out only when that line runs.",
        },
        {
          text: "A page that shows fuel used per mile works for some inputs, but crashes with an error when a trip of 0 miles is entered.",
          answer: "`ZeroDivisionError`",
          subconcept: "dsa.functions.reading-errors",
          why: '"Works for some inputs": only a trip of 0 miles reaches a division by zero.',
        },
        {
          text: "A grade report gives a wrong answer but no error: every student's average comes out a little too high.",
          answer: "No exception: a logic error",
          subconcept: "dsa.functions.reading-errors",
          why: '"Wrong answer but no error" has no traceback to read; compare with a worked answer instead.',
        },
        {
          text: "A helper prints the correct shipping cost, yet the checkout page shows `None` where the cost it returns should be.",
          answer: "No exception yet: the helper prints instead of returning (DSA-B3.1)",
          subconcept: "dsa.functions.functions-and-scope",
          why: '"Prints" but does not return, DSA-B3.1: the call gives back `None`.',
        },
        {
          text: "A withdraw function should fail with a clear message when the amount is more than the balance.",
          answer: "Not reading an error: needs raising one (DSA-S3.2)",
          subconcept: "dsa.abstract-data-types.exceptions",
          why: '"Should fail with" asks the code to raise its own exception, DSA-S3.2.',
        },
      ],
    },
    {
      id: "which-kind",
      type: "trigger",
      title: "Syntax, runtime or logic",
      subskills: ["classify", "off-by-one"],
      prompt: [
        "Each statement describes a failure, or something that is not one.",
        "Say whether it is a syntax, runtime or logic error, or what is needed instead, and the words that decided it.",
      ],
      statements: [
        {
          text: "The program crashes with a `SyntaxError` pointing at a missing bracket on line 9, and nothing is printed, not even the greeting on line 1.",
          answer: "Syntax error",
          subconcept: "dsa.functions.reading-errors",
          why: "Nothing ran at all: Python could not read the file, so the error came before line 1.",
        },
        {
          text: "A booklet of 40 pages is reported as 39 pages. The count is off by one, and nothing crashes.",
          answer: "Logic error",
          subconcept: "dsa.functions.reading-errors",
          why: '"Off by one" with no crash: trace the first and the last turn of the counting loop.',
        },
        {
          text: "A loop that prints every seat number works for some inputs but crashes with `IndexError` on the final seat.",
          answer: "Runtime error",
          subconcept: "dsa.functions.reading-errors",
          why: '"Crashes with" "on the final seat" only is an off-by-one: the loop reads one position past the end.',
        },
        {
          text: "Wrong answer but no error: a week's average temperature comes out as 0 every time.",
          answer: "Logic error",
          subconcept: "dsa.functions.reading-errors",
          why: '"Wrong answer but no error" is the definition of a logic error.',
        },
        {
          text: "The program prints its first two lines, then crashes with `NameError` on line 3.",
          answer: "Runtime error",
          subconcept: "dsa.functions.reading-errors",
          why: "Lines 1 and 2 ran, so Python could read the file; a name is looked up only when its line runs.",
        },
        {
          text: "Keep halving a number until it drops below 1, and count the halvings.",
          answer: "Not an error: a `while` loop (DSA-B1.3)",
          subconcept: "dsa.values-and-control-flow.loops-and-accumulators",
          why: '"Until" repeats an unknown number of times, DSA-B1.3. Nothing has failed.',
        },
        {
          text: "A function gives the right answer, but is too slow for large input: a list of a million items takes minutes.",
          answer: "Not this: needs the cost of the code (DSA-S4.1)",
          subconcept: "dsa.efficiency.big-o-from-code-structure",
          why: '"Too slow for large input" is about how the work grows, DSA-S4.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "frames", type: "frames" }],
    programs: [
      {
        id: "pace",
        code: py`
          def pace(distances, minutes):
              out = []
              for i in range(len(distances)):
                  per_km = minutes[i] // distances[i]
                  out.append(per_km)
              return out
        `,
        bind: [{ type: "frames" }],
      },
    ],
    presets: [
      {
        id: "A",
        label: "Three good legs",
        program: "pace",
        call: "pace([5, 10, 2], [30, 55, 12])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption:
              "Start `out` as an empty list. `distances` and `minutes` are the caller's lists.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 10, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 55, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 0.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 10, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 55, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`30 // 5` is 6 minutes per km.",
            ask: {
              kind: "value",
              prompt: "What is `per_km`?",
              answer: "6",
              check: {
                expr: "per_km",
                expected: "6",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 0,
                      },
                      {
                        name: "per_km",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 10, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 55, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Append 6 to `out`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 0,
                      },
                      {
                        name: "per_km",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 10, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 55, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [6],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 1.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 1,
                      },
                      {
                        name: "per_km",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 10, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 55, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [6],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`55 // 10` is 5.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 1,
                      },
                      {
                        name: "per_km",
                        value: 5,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 10, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 55, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [6],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Append 5.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 1,
                      },
                      {
                        name: "per_km",
                        value: 5,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 10, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 55, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [6, 5],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 2, the last position of both lists.",
            ask: {
              kind: "choice",
              prompt: "Will the next line raise?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "i < len(minutes) and distances[i] != 0",
                expected: "True",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 2,
                      },
                      {
                        name: "per_km",
                        value: 5,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 10, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 55, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [6, 5],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`12 // 2` is 6.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 2,
                      },
                      {
                        name: "per_km",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 10, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 55, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [6, 5],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Append 6.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 2,
                      },
                      {
                        name: "per_km",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 10, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 55, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [6, 5, 6],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`range(3)` is used up, so the loop ends.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 2,
                      },
                      {
                        name: "per_km",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 10, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 55, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [6, 5, 6],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption:
              "Return `[6, 5, 6]`. Every leg had a distance above 0 and a time, so nothing failed.",
            returns: [6, 5, 6],
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 2,
                      },
                      {
                        name: "per_km",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 10, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 55, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [6, 5, 6],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "A leg of 0 km",
        program: "pace",
        call: "pace([5, 0, 2], [30, 4, 12])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start `out` as an empty list.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 0, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 4, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 0.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 0, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 4, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`30 // 5` is 6.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 0,
                      },
                      {
                        name: "per_km",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 0, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 4, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Append 6.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 0,
                      },
                      {
                        name: "per_km",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 0, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 4, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [6],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 1.",
            ask: {
              kind: "choice",
              prompt: "What will line 4 do on this turn?",
              options: ["Bind per_km to 0", "Raise ZeroDivisionError", "Raise IndexError"],
              answer: "Raise ZeroDivisionError",
              check: {
                expr: "distances[i]",
                expected: "0",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 1,
                      },
                      {
                        name: "per_km",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 0, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 4, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [6],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption:
              "Line 4 raises `ZeroDivisionError`. The frame shows why: `i` is 1 and `distances[1]` is 0. `per_km` still holds 6 from the turn before.",
            raises: "ZeroDivisionError",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 1,
                      },
                      {
                        name: "per_km",
                        value: 6,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [5, 0, 2],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [30, 4, 12],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [6],
                  },
                ],
                highlight: ["o1"],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "One time missing",
        program: "pace",
        call: "pace([3, 4, 6], [21, 36])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption:
              "Start `out` as an empty list. `minutes` is one item shorter than `distances`.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [3, 4, 6],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [21, 36],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 0.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 0,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [3, 4, 6],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [21, 36],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`21 // 3` is 7.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 0,
                      },
                      {
                        name: "per_km",
                        value: 7,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [3, 4, 6],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [21, 36],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Append 7.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 0,
                      },
                      {
                        name: "per_km",
                        value: 7,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [3, 4, 6],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [21, 36],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [7],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 1.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 1,
                      },
                      {
                        name: "per_km",
                        value: 7,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [3, 4, 6],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [21, 36],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [7],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`36 // 4` is 9.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 1,
                      },
                      {
                        name: "per_km",
                        value: 9,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [3, 4, 6],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [21, 36],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [7],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Append 9.",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 1,
                      },
                      {
                        name: "per_km",
                        value: 9,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [3, 4, 6],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [21, 36],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [7, 9],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`i` is 2. `range` follows the length of `distances`, which is 3.",
            ask: {
              kind: "value",
              prompt: "How many items does `minutes` hold?",
              answer: "2",
              check: {
                expr: "len(minutes)",
                expected: "2",
              },
            },
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 2,
                      },
                      {
                        name: "per_km",
                        value: 9,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [3, 4, 6],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [21, 36],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [7, 9],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption:
              "Line 4 raises `IndexError`: `i` is 2, and `minutes` has only positions 0 and 1.",
            raises: "IndexError",
            views: [
              {
                type: "frames",
                frames: [
                  {
                    name: "pace",
                    vars: [
                      {
                        name: "distances",
                        value: {
                          ref: "o1",
                        },
                      },
                      {
                        name: "minutes",
                        value: {
                          ref: "o2",
                        },
                      },
                      {
                        name: "out",
                        value: {
                          ref: "o3",
                        },
                      },
                      {
                        name: "i",
                        value: 2,
                      },
                      {
                        name: "per_km",
                        value: 9,
                      },
                    ],
                  },
                ],
                objects: [
                  {
                    id: "o1",
                    kind: "list",
                    items: [3, 4, 6],
                  },
                  {
                    id: "o2",
                    kind: "list",
                    items: [21, 36],
                  },
                  {
                    id: "o3",
                    kind: "list",
                    items: [7, 9],
                  },
                ],
                highlight: ["o2"],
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
      id: "fix-three",
      kind: "code",
      title: "Fix three functions",
      subskills: ["read-traceback", "which-exception"],
      statement: [
        "Each function below crashes on the call shown. Fix all three.",
        '`last_word("red sky")` should return `"sky"`. The bottom of its traceback reads `line 3, in last_word`, `return words[len(words)]`, `IndexError: list index out of range`.',
        "`percent(3, 0)` should return 0, as should any call whose `whole` is 0; otherwise it returns `part` as a whole percentage of `whole`, rounded down. The bottom of its traceback reads `line 6, in percent`, `return part * 100 // whole`, `ZeroDivisionError: division by zero`.",
        '`tag("Lia", 9)` should return `"Lia is 9"`. The bottom of its traceback reads `line 9, in tag`, `return name + " is " + age`, `TypeError: can only concatenate str (not "int") to str`.',
      ],
      starter: py`
        def last_word(sentence):
            words = sentence.split(" ")
            return words[len(words)]

        def percent(part, whole):
            return part * 100 // whole

        def tag(name, age):
            return name + " is " + age
      `,
      tests: [
        { call: 'last_word("red sky")', expected: "'sky'" },
        { call: 'last_word("one")', expected: "'one'" },
        { call: 'last_word("a b c d")', expected: "'d'" },
        { call: "percent(3, 0)", expected: "0" },
        { call: "percent(3, 12)", expected: "25" },
        { call: "percent(2, 3)", expected: "66" },
        { call: 'tag("Lia", 9)', expected: "'Lia is 9'" },
        { call: 'tag("Bo", 40)', expected: "'Bo is 40'" },
      ],
      reference: py`
        def last_word(sentence):
            words = sentence.split(" ")
            return words[len(words) - 1]

        def percent(part, whole):
            if whole == 0:
                return 0
            return part * 100 // whole

        def tag(name, age):
            return name + " is " + str(age)
      `,
      alsoAccepted: [
        py`
          def last_word(sentence):
              words = sentence.split(" ")
              return words[-1]

          def percent(part, whole):
              if whole == 0:
                  return 0
              else:
                  return part * 100 // whole

          def tag(name, age):
              return name + " is " + str(age)
        `,
      ],
      wrong: [
        {
          why: "Reads position 1 in `last_word`, which is the last word only when there are exactly two.",
          code: py`
            def last_word(sentence):
                words = sentence.split(" ")
                return words[1]

            def percent(part, whole):
                if whole == 0:
                    return 0
                return part * 100 // whole

            def tag(name, age):
                return name + " is " + str(age)
          `,
        },
        {
          why: "Returns `None` from `percent` when `whole` is 0, instead of 0.",
          code: py`
            def last_word(sentence):
                words = sentence.split(" ")
                return words[len(words) - 1]

            def percent(part, whole):
                if whole != 0:
                    return part * 100 // whole

            def tag(name, age):
                return name + " is " + str(age)
          `,
        },
        {
          why: "Wraps the whole sum in `str`, but the `+` inside still joins a string and an int, so `tag` still raises `TypeError`.",
          code: py`
            def last_word(sentence):
                words = sentence.split(" ")
                return words[len(words) - 1]

            def percent(part, whole):
                if whole == 0:
                    return 0
                return part * 100 // whole

            def tag(name, age):
                return str(name + " is " + age)
          `,
        },
      ],
    },
    {
      id: "empty-list",
      kind: "code",
      title: "Fix cheapest for an empty list",
      subskills: ["classify"],
      statement: [
        "`cheapest(prices)` should return the lowest price in a list of whole-pound prices, or `None` when the list is empty.",
        "It never crashes, but `cheapest([])` returns 10000, which is a logic error. Fix it so that it is right for every list, including one whose prices are all above 10000.",
      ],
      starter: py`
        def cheapest(prices):
            low = 10000
            for p in prices:
                if p < low:
                    low = p
            return low
      `,
      tests: [
        { call: "cheapest([]) is None", expected: "True" },
        { call: "cheapest([4, 2, 9])", expected: "2" },
        { call: "cheapest([7])", expected: "7" },
        { call: "cheapest([20000, 15000])", expected: "15000" },
        { call: "cheapest([3, 3])", expected: "3" },
      ],
      reference: py`
        def cheapest(prices):
            if len(prices) == 0:
                return None
            low = prices[0]
            for p in prices:
                if p < low:
                    low = p
            return low
      `,
      alsoAccepted: [
        py`
          def cheapest(prices):
              low = None
              for p in prices:
                  if low is None or p < low:
                      low = p
              return low
        `,
      ],
      wrong: [
        {
          why: "Handles the empty list but keeps the starting value of 10000, so a list of dearer prices still gives 10000.",
          code: py`
            def cheapest(prices):
                if len(prices) == 0:
                    return None
                low = 10000
                for p in prices:
                    if p < low:
                        low = p
                return low
          `,
        },
        {
          why: "Starts from `prices[0]` without checking for an empty list, so `cheapest([])` now crashes with `IndexError`.",
          code: py`
            def cheapest(prices):
                low = prices[0]
                for p in prices:
                    if p < low:
                        low = p
                return low
          `,
        },
        {
          why: "Returns 0 for an empty list, which looks like a real price.",
          code: py`
            def cheapest(prices):
                if len(prices) == 0:
                    return 0
                low = prices[0]
                for p in prices:
                    if p < low:
                        low = p
                return low
          `,
        },
      ],
    },
    {
      id: "two-ways-to-fail",
      kind: "code",
      title: "Two inputs that break per_lap",
      subskills: ["which-exception"],
      statement: [
        "`per_lap(times, laps)` divides the last time in a list by a number of laps.",
        "Write `breaking_inputs()`, which returns two `(times, laps)` pairs. Each pair, passed to `per_lap`, must make it crash, and the two crashes must raise different exceptions. Do not change `per_lap`.",
        "The starter's pairs both work, so they are not yet what is asked for.",
      ],
      starter: py`
        def per_lap(times, laps):
            return times[-1] // laps

        def breaking_inputs():
            return ([40, 85], 2), ([90], 3)
      `,
      tests: [
        {
          setup:
            "def kind(args):\n    try:\n        per_lap(args[0], args[1])\n    except Exception as e:\n        return type(e).__name__\n    return None\nfirst, second = breaking_inputs()",
          call: "kind(first) is not None and kind(second) is not None",
          expected: "True",
        },
        {
          setup:
            "def kind(args):\n    try:\n        per_lap(args[0], args[1])\n    except Exception as e:\n        return type(e).__name__\n    return None\nfirst, second = breaking_inputs()",
          call: "kind(first) != kind(second)",
          expected: "True",
        },
        { call: "per_lap([40, 85], 5)", expected: "17" },
      ],
      reference: py`
        def per_lap(times, laps):
            return times[-1] // laps

        def breaking_inputs():
            return ([], 2), ([90], 0)
      `,
      alsoAccepted: [
        py`
          def per_lap(times, laps):
              return times[-1] // laps

          def breaking_inputs():
              return (["fast"], 2), ([90], 0)
        `,
      ],
      wrong: [
        {
          why: "Both pairs fail the same way, with `IndexError`.",
          code: py`
            def per_lap(times, laps):
                return times[-1] // laps

            def breaking_inputs():
                return ([], 2), ([], 3)
          `,
        },
        {
          why: "The second pair works: 90 // 3 is 30, so only one input crashes.",
          code: py`
            def per_lap(times, laps):
                return times[-1] // laps

            def breaking_inputs():
                return ([90], 0), ([90], 3)
          `,
        },
      ],
    },
  ],

  defence: [
    '"Which input makes your function crash, and which exception would it raise?"',
    '"Trace the first and the last turn of your loop out loud. Which positions does each one read?"',
    '"If this failed with a traceback three calls deep, which line would you look at first, and why that one?"',
    '"Is there an input where your function gives a wrong answer without any error? How would you find it?"',
  ],
} satisfies SubconceptInput;
