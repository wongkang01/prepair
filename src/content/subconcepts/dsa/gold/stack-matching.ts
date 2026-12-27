// DSA-G5.1 Stack Matching and Evaluation: a stack of things still waiting to be resolved.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.stacks.stack-matching",
  code: "DSA-G5.1",
  track: "dsa",
  tier: "gold",
  subtier: 3,
  pattern: "Stacks",
  name: "Stack Matching and Evaluation",
  summary:
    "Scan input once and keep on a stack whatever is still waiting to be resolved: openers waiting for closers, values waiting for an operation, or the outer context waiting for a bracket to end.",
  buildsOn: [
    "dsa.abstract-data-types.stack-and-queue-adts",
    "dsa.lookup-structures.dictionaries-and-sets",
    "dsa.abstract-data-types.exceptions",
  ],
  followedBy: ["dsa.stacks.monotonic-stack"],

  triggers: [
    "matching brackets",
    "nested",
    "cancel the previous",
    "evaluate the expression",
    "repeat the part in brackets",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Some input can only be checked or computed once something later arrives: an opening bracket needs its closer, a value needs the operation that uses it. A stack holds exactly those waiting items, and the newest one is always the first to be settled. That is why the top of the stack is the only place you ever look.",
      },
      {
        kind: "text",
        text: "For brackets: push each opener, and on each closer pop the top and check that the two belong together. A dictionary from closer to opener keeps the check to one line. Decide in advance what your code does when a closer finds nothing to pop, and what it means if anything is still waiting when the input ends.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          PARTNER = {">": "<", ")": "("}
          # on a closer ch, the pair is good when
          # waiting.pop() == PARTNER[ch]
        `,
      },
      {
        kind: "text",
        text: "A stack can also be the memory of a small machine. Read tokens left to right; a value is pushed, and an operation pops what it needs and pushes its result. With two operands, the first pop is the right-hand one.",
      },
      {
        kind: "text",
        text: "When brackets change how their contents are built, the opener has to put the unfinished outer work aside. Push it, including anything that says what to do with the bracket, start fresh inside, and on the closer pop it and combine.",
      },
    ],
    links: [
      {
        title: "Stack Overview",
        url: "https://www.hellointerview.com/learn/code/stack/overview",
      },
      {
        title: "Valid Parentheses",
        url: "https://www.hellointerview.com/learn/code/stack/valid-parentheses",
      },
      {
        title: "Decode String",
        url: "https://www.hellointerview.com/learn/code/stack/decode-string",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "push-pop-match",
        title: "Push, pop, compare",
        statement: "Push openers and pop on closers, checking that the popped item matches.",
        opening:
          '"Check `[{}(]` by hand. What is on the stack just before it fails, and which two characters are compared?"',
        level4:
          '"`[` and `{` go on, the `}` pops the `{` and matches, the `(` goes on, so the stack is `[`, `(` when the `]` arrives. It pops the `(`, and `(` with `]` is not a pair, so it fails at index 4. A dictionary from closer to opener makes the comparison one lookup. The scan is O(n) time and O(n) space at worst, for input that is all openers. Counting each kind of bracket would also reject this string, but only because the `(` is never closed: on `([)]` every count balances, and only the stack sees that the pairs cross."',
        belowLevel4:
          "The player pushes closers as well, or compares with the bottom of the stack rather than the top.",
      },
      {
        id: "two-failures",
        title: "The two failures",
        statement:
          "Handle the two failure cases: a closer with an empty stack, and a non-empty stack at the end.",
        opening: '"How do `])` and `{{(` each fail, and at which moment does your code notice?"',
        level4:
          '"`])` fails on its first character: a closer arrives with nothing on the stack to pop, so I check for an empty stack before popping, or Python raises `IndexError`. `{{(` never meets a closer at all; every character is pushed and the loop ends with three openers waiting, so the check after the loop, that the stack is empty, is what catches it. A mismatched pair is the third way to fail, inside the loop. Missing the end check is the usual bug: the scan says yes to anything that only opens."',
        belowLevel4:
          "The player names one failure only, usually forgetting the check after the loop.",
        followUps: [
          {
            when: "The player's code returns success as soon as the loop ends.",
            ask: '"What does your code say about `{{(`, and which line would have to change?"',
          },
        ],
      },
      {
        id: "still-waiting",
        title: "Still waiting",
        statement: 'Use the stack as "the things still waiting to be resolved".',
        opening:
          '"Halfway through `{[(`, what does each entry on the stack stand for, and why is the top the only one that can be resolved next?"',
        level4:
          '"Each entry is an opener whose closer has not arrived yet. Brackets close in the reverse of the order they opened, so the next closer can only legally close the most recent opener still open, the `(` on top. Anything below it has to wait until everything above is settled. A queue would hand me the `{` first, the oldest, which is the wrong one. If I push indices instead of characters, the same stack also tells me where each waiting opener is."',
        belowLevel4:
          'The player describes the stack as "a list of brackets" without saying that every entry is unfinished business, newest first.',
      },
      {
        id: "token-stream",
        title: "Token stream",
        statement: "Process a token stream with a stack and say what each entry means.",
        opening:
          '"A machine runs `push 41`, `push 17`, `sub`, `dup`, `add`. Give the stack after each instruction, and say what an entry on it means."',
        level4:
          '"It goes [41], [41, 17], [24], [24, 24], [48]. For `sub` I pop 17 first, which is the right-hand side, then 41, and push 41 minus 17. Every entry is a value that has been produced but not yet used by an operation. Each instruction does O(1) work, so the run is O(n), and the stack never holds more than the values still waiting. If an operation finds fewer values than it needs, the program is malformed, so I raise an error rather than let `pop` fail."',
        belowLevel4:
          "The player pops the operands in the wrong order for `sub`, or cannot say what an entry means.",
      },
      {
        id: "save-context",
        title: "Save the outer context",
        statement: "Push the unfinished outer context on an opener and restore it on a closer.",
        opening:
          '"A calculator with only `+`, `-` and brackets reads `9 - (4 - (6 + 2)) + 1` one character at a time, keeping a running total and the sign of the next number. What is on the stack just after the second `(`, and what happens at each `)`?"',
        level4:
          "\"Two entries, oldest first: `(9, -1)` and `(4, -1)`. Each is the total built so far outside a bracket, plus the sign the bracket's result will be added with. Inside a bracket I start again from a total of 0 and a plus sign. At the inner `)` the bracket's total is 8, so I pop `(4, -1)` and get 4 minus 8, which is -4; at the outer `)` I pop `(9, -1)` and get 9 minus -4, which is 13, and the last `+ 1` makes 14. Each character is handled once, so it is O(n) time and O(depth) space. Recursion on each bracket would do the same job with the call stack.\"",
        belowLevel4:
          "The player keeps one running total and cannot say what has to be put aside when a bracket opens, or pushes the sign without the outer total.",
      },
    ],
  },

  drills: [
    {
      id: "bracket-stack",
      type: "trace",
      title: "first_problem on four scripts",
      subskills: ["push-pop-match", "still-waiting", "two-failures"],
      prompt: [
        "A script checker reads a small shell-like language one word at a time. `if` opens a block that `fi` closes, `do` one that `done` closes, and `case` one that `esac` closes, and blocks can nest. `first_problem(words)` returns the index of the first closing word that does not match, or of the earliest opener left waiting at the end, or -1 if the blocks are fine. The stack holds indices, not words.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        CLOSES = {"fi": "if", "done": "do", "esac": "case"}

        def first_problem(words):
            stack = []
            for i, w in enumerate(words):
                if w in ("if", "do", "case"):
                    stack.append(i)
                elif w in CLOSES:
                    if not stack or words[stack[-1]] != CLOSES[w]:
                        return i
                    stack.pop()
            if stack:
                return stack[0]
            return -1

        print(first_problem("if ok do step done case v esac fi".split()))
        print(first_problem("if ok do step fi done".split()))
        print(first_problem("do a done do b".split()))
        print(first_problem("x fi".split()))
      `,
      checkpoints: [
        {
          question: "In the first call, what is `stack` each time line 9 checks a closing word?",
          answer: "`[0, 2]` at the `done`, `[0, 5]` at the `esac` and `[0]` at the `fi`.",
          check: {
            kind: "value",
            expr: "stack",
            expected: "[[0, 2], [0, 5], [0]]",
            at: { line: 9, hit: "all", when: "len(words) == 9" },
          },
        },
        {
          question: "What does each number on the stack stand for?",
          answer:
            "The index of an opener whose closing word has not arrived yet. The top is the most recent one, so it is the only one the next closing word may close.",
          check: { kind: "judged" },
        },
        {
          question: "What is printed?",
          answer: "`-1`, `4`, `3` and `1`.",
          check: { kind: "stdout", expected: "-1\n4\n3\n1\n" },
        },
        {
          question: "In the second call, what are `stack` and `w` when line 10 returns?",
          answer:
            "`[0, 2]` and `fi`: the top opener is the `do` at index 2, which a `fi` cannot close.",
          check: {
            kind: "value",
            expr: "(stack, w)",
            expected: "([0, 2], 'fi')",
            at: { line: 10, when: "len(words) == 6" },
          },
        },
        {
          question: "How many times does line 11 pop across the four calls?",
          answer:
            "4: three in the first call, none in the second, one in the third and none in the fourth.",
          check: { kind: "runs", line: 11, expected: 4 },
        },
        {
          question:
            "The third and fourth scripts fail in different ways. Name each failure and the line whose test catches it.",
          answer:
            "`do a done do b` ends with the `do` at index 3 still waiting, caught after the loop on line 12. `x fi` meets a closing word with an empty stack, caught by `not stack` on line 9. Naming the `return` under it, line 13 or line 10, is right too.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "ends-open",
      type: "predict",
      title: "A checker with no end test",
      subskills: ["two-failures"],
      prompt: [
        '`problem_at(text)` returns the index of the first closer that cannot be matched, or -1. The editor treats -1 as "brackets fine".',
        "Give the output without running the code.",
      ],
      program: py`
        def problem_at(text):
            stack = []
            for i, ch in enumerate(text):
                if ch in "([":
                    stack.append(ch)
                elif ch in ")]":
                    if not stack:
                        return i
                    if stack.pop() + ch not in ("()", "[]"):
                        return i
            return -1

        print(problem_at("f(x[1])"))
        print(problem_at("g(y[2]"))
        print(problem_at("h)"))
        print(problem_at("[(k])"))
      `,
      expected: { kind: "prints", stdout: "-1\n-1\n1\n3\n" },
      explanation: [
        "`g(y[2]` closes the `[` but never the `(`. The loop ends with `(` still on the stack, and nothing after the loop looks, so the editor calls the line fine.",
        "`h)` fails on the empty-stack check, and `[(k])` fails at index 3, where `]` pops a `(`.",
      ],
      followUps: [
        {
          question:
            "Change one line so that a line that ends with openers waiting reports `len(text)`, and the program prints `-1`, `6`, `1` and `3`.",
          line: 11,
          replacement: "return len(text) if stack else -1",
          expected: { kind: "prints", stdout: "-1\n6\n1\n3\n" },
        },
      ],
    },
    {
      id: "queue-instead",
      type: "predict",
      title: "Matching against the oldest opener",
      subskills: ["still-waiting"],
      prompt: [
        "`matched_pairs(text)` counts how many closers match before the first one that does not. It keeps the waiting openers in a `deque` and takes them from the left.",
        "Give the output without running the code.",
      ],
      program: py`
        from collections import deque

        def matched_pairs(text):
            waiting = deque()
            count = 0
            for ch in text:
                if ch in "([":
                    waiting.append(ch)
                elif ch in ")]":
                    if not waiting:
                        break
                    if waiting.popleft() + ch not in ("()", "[]"):
                        break
                    count += 1
            return count

        print(matched_pairs("()[]"))
        print(matched_pairs("([])"))
        print(matched_pairs("[()]"))
        print(matched_pairs("((]"))
      `,
      expected: { kind: "prints", stdout: "2\n0\n0\n0\n" },
      explanation: [
        "`popleft` hands back the oldest waiting opener. When brackets sit side by side the oldest is also the newest, so `()[]` works.",
        "As soon as brackets nest, the closer belongs to the newest opener, and the queue offers the outermost one: `(` against `]` in `([])`, `[` against `)` in `[()]`.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints `2`, `2`, `2` and `0`.",
          line: 12,
          replacement: 'if waiting.pop() + ch not in ("()", "[]"):',
          expected: { kind: "prints", stdout: "2\n2\n2\n0\n" },
        },
      ],
    },
    {
      id: "closer-branch",
      type: "implement",
      title: "The closer branch of check_tags",
      subskills: ["push-pop-match", "two-failures"],
      prompt: [
        "A text editor stores a document as a list of tokens. An opening tag looks like `<b>`, a closing tag like `</b>`, and any other token is plain text. Tags can be nested, and a closing tag must close the most recently opened tag that is still open.",
        "`check_tags(tokens)` returns the list of tag names still open at the end, oldest first, so `[]` means everything was closed. The opener branch and the return are written. Write the closer branch: if the closing tag has nothing open to close, or does not close the most recent open tag, raise `ValueError` with the tag name; otherwise close it.",
      ],
      starter: py`
        def check_tags(tokens):
            open_tags = []
            for token in tokens:
                if token.startswith("</"):
                    name = token[2:-1]
                elif token.startswith("<"):
                    open_tags.append(token[1:-1])
            return open_tags
      `,
      tests: [
        { call: 'check_tags(["<p>", "hi", "<b>", "x", "</b>", "</p>"])', expected: "[]" },
        { call: 'check_tags(["<p>", "<i>", "a"])', expected: "['p', 'i']" },
        { call: 'check_tags(["<p>", "<i>", "</i>", "<b>"])', expected: "['p', 'b']" },
        { call: 'check_tags(["<b>", "<i>", "</b>", "</i>"])', raises: "ValueError" },
        { call: 'check_tags(["</p>"])', raises: "ValueError" },
        { call: 'check_tags(["<p>", "</p>", "</p>"])', raises: "ValueError" },
        { call: "check_tags([])", expected: "[]" },
        { call: 'check_tags(["<a>", "<a>", "</a>"])', expected: "['a']" },
      ],
      reference: py`
        def check_tags(tokens):
            open_tags = []
            for token in tokens:
                if token.startswith("</"):
                    name = token[2:-1]
                    if not open_tags or open_tags[-1] != name:
                        raise ValueError(name)
                    open_tags.pop()
                elif token.startswith("<"):
                    open_tags.append(token[1:-1])
            return open_tags
      `,
      wrong: [
        {
          why: "Pops without comparing, so a closing tag that crosses another one is accepted.",
          code: py`
            def check_tags(tokens):
                open_tags = []
                for token in tokens:
                    if token.startswith("</"):
                        name = token[2:-1]
                        if not open_tags:
                            raise ValueError(name)
                        open_tags.pop()
                    elif token.startswith("<"):
                        open_tags.append(token[1:-1])
                return open_tags
          `,
        },
        {
          why: "Accepts the closing tag if that name is open anywhere and removes it from the middle, so crossed tags pass.",
          code: py`
            def check_tags(tokens):
                open_tags = []
                for token in tokens:
                    if token.startswith("</"):
                        name = token[2:-1]
                        if name not in open_tags:
                            raise ValueError(name)
                        open_tags.remove(name)
                    elif token.startswith("<"):
                        open_tags.append(token[1:-1])
                return open_tags
          `,
        },
        {
          why: "Compares before checking for an empty list, so a closing tag with nothing open raises `IndexError` instead of `ValueError`.",
          code: py`
            def check_tags(tokens):
                open_tags = []
                for token in tokens:
                    if token.startswith("</"):
                        name = token[2:-1]
                        if open_tags[-1] != name:
                            raise ValueError(name)
                        open_tags.pop()
                    elif token.startswith("<"):
                        open_tags.append(token[1:-1])
                return open_tags
          `,
        },
        {
          why: "Compares with the oldest open tag, `open_tags[0]`, which is only right when nothing is nested.",
          code: py`
            def check_tags(tokens):
                open_tags = []
                for token in tokens:
                    if token.startswith("</"):
                        name = token[2:-1]
                        if not open_tags or open_tags[0] != name:
                            raise ValueError(name)
                        open_tags.pop(0)
                    elif token.startswith("<"):
                        open_tags.append(token[1:-1])
                return open_tags
          `,
        },
      ],
    },
    {
      id: "machine",
      type: "trace",
      title: "A stack machine with eight instructions",
      subskills: ["token-stream", "still-waiting"],
      prompt: [
        "A toy controller runs instructions one per string. `push n` puts a number on the stack, `dup` copies the top, `swap` exchanges the top two, and `add`, `sub` and `mul` replace the top two with their result.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def run(program):
            stack = []
            for line in program:
                parts = line.split()
                op = parts[0]
                if op == "push":
                    stack.append(int(parts[1]))
                elif op == "dup":
                    stack.append(stack[-1])
                elif op == "swap":
                    stack[-1], stack[-2] = stack[-2], stack[-1]
                else:
                    b = stack.pop()
                    a = stack.pop()
                    if op == "add":
                        stack.append(a + b)
                    elif op == "sub":
                        stack.append(a - b)
                    elif op == "mul":
                        stack.append(a * b)
            return stack

        print(run(["push 6", "push 2", "dup", "mul", "sub", "push 5", "swap", "sub"]))
        print(run(["push 9", "add"]))
      `,
      checkpoints: [
        {
          question: "In the first call, what is `stack` after each instruction?",
          answer: "`[6]`, `[6, 2]`, `[6, 2, 2]`, `[6, 4]`, `[2]`, `[2, 5]`, `[5, 2]`, `[3]`.",
          check: {
            kind: "value",
            expr: "stack",
            expected: "[[6], [6, 2], [6, 2, 2], [6, 4], [2], [2, 5], [5, 2], [3]]",
            at: { line: 3, hit: "all", when: "loop_index(3) >= 1 and len(program) == 8" },
          },
        },
        {
          question: "For the first `sub`, what are `a` and `b`?",
          answer:
            "`a` is 6 and `b` is 4: `b` is popped first, so it is the right-hand side, and the result is 2.",
          check: {
            kind: "value",
            expr: "(a, b)",
            expected: "(6, 4)",
            at: { line: 18, hit: 1 },
          },
        },
        {
          question: "What is printed before the second call fails?",
          answer: "`[3]`.",
          check: { kind: "stdout", expected: "[3]\n" },
        },
        {
          question: "What does the second call raise, and on which line?",
          answer:
            "`IndexError` on line 14: `add` pops the 9 into `b`, then finds nothing left for `a`.",
          check: { kind: "raises", exception: "IndexError", line: 14 },
        },
        {
          question: "At any moment, what does an entry on the stack mean?",
          answer:
            "A value that has been produced, by `push` or by an operation, and that no later operation has used yet.",
          check: { kind: "judged" },
        },
        {
          question:
            "How would you make a short program fail with a clear message instead of `IndexError`?",
          answer:
            "Before popping for an operation, check `len(stack) < 2` and raise `ValueError` naming the instruction.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "operand-order",
      type: "predict",
      title: "Two pops in one expression",
      subskills: ["token-stream"],
      prompt: [
        "A shorter version of the controller pops both operands in one expression.",
        "Give the output without running the code.",
      ],
      program: py`
        def run(program):
            stack = []
            for line in program:
                parts = line.split()
                if parts[0] == "push":
                    stack.append(int(parts[1]))
                elif parts[0] == "sub":
                    stack.append(stack.pop() - stack.pop())
                elif parts[0] == "add":
                    stack.append(stack.pop() + stack.pop())
            return stack

        print(run(["push 10", "push 3", "sub"]))
        print(run(["push 10", "push 3", "add", "push 1", "sub"]))
      `,
      expected: { kind: "prints", stdout: "[-7]\n[-12]\n" },
      explanation: [
        "Python evaluates the left operand of `-` first, so the first `pop` takes the top, 3, and the second takes 10: 3 - 10 is -7.",
        "`add` does not care about the order, giving 13. The `sub` that follows computes 1 - 13. Pop into named variables, right-hand side first, to fix it.",
      ],
    },
    {
      id: "cancel-previous",
      type: "trace",
      title: "A keypad where < cancels",
      subskills: ["still-waiting", "token-stream"],
      prompt: [
        "A keypad logs every key pressed. The key `<` cancels the previous key that is still standing, and does nothing if there is none.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def typed(keys):
            kept = []
            for k in keys:
                if k == "<":
                    if kept:
                        kept.pop()
                else:
                    kept.append(k)
            return "".join(kept)

        print(typed("cat<<ow"))
        print(typed("<<hi<"))
        print(typed("ab<c<<d"))
      `,
      checkpoints: [
        {
          question: "In the first call, what is `kept` after each key?",
          answer:
            "`['c']`, `['c', 'a']`, `['c', 'a', 't']`, `['c', 'a']`, `['c']`, `['c', 'o']`, `['c', 'o', 'w']`.",
          check: {
            kind: "value",
            expr: "kept",
            expected:
              "[['c'], ['c', 'a'], ['c', 'a', 't'], ['c', 'a'], ['c'], ['c', 'o'], ['c', 'o', 'w']]",
            at: { line: 3, hit: "all", when: 'loop_index(3) >= 1 and keys == "cat<<ow"' },
          },
        },
        {
          question: "What is printed?",
          answer: "`cow`, `h` and `d`.",
          check: { kind: "stdout", expected: "cow\nh\nd\n" },
        },
        {
          question: "How many times does line 6 pop, across all three calls?",
          answer: "6: two, one and three.",
          check: { kind: "runs", line: 6, expected: 6 },
        },
        {
          question: "How many `<` keys find nothing to cancel?",
          answer: "2: the two at the start of `<<hi<`.",
          check: { kind: "runs", line: 5, when: "not kept", expected: 2 },
        },
        {
          question: "In the third call, which key does each `<` cancel?",
          answer:
            "The first cancels `b`. The second cancels `c`, and the third cancels `a`: each takes the most recent key still standing, so cancels work backwards through what is left.",
          check: { kind: "judged" },
        },
        {
          question: "Why is a counter of `<` keys not enough to rebuild the text?",
          answer:
            "A counter knows how many keys to drop but not which ones; a cancel can reach back past keys that were already cancelled. The stack holds exactly the keys still standing, newest on top.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "render",
      type: "trace",
      title: "render with an operation per bracket",
      subskills: ["save-context"],
      prompt: [
        'A label maker takes text where `^(...)` means "print this part in upper case" and `~(...)` means "print this part reversed". Brackets can sit inside brackets. `render(text)` builds the printed label.',
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def render(text):
            stack = []
            current = ""
            mark = ""
            for ch in text:
                if ch in "^~":
                    mark = ch
                elif ch == "(":
                    stack.append((current, mark))
                    current = ""
                    mark = ""
                elif ch == ")":
                    outer, op = stack.pop()
                    if op == "^":
                        current = outer + current.upper()
                    else:
                        current = outer + current[::-1]
                else:
                    current += ch
            return current

        print(render("ab^(c~(de)f)g"))
        print(render("~(x^(yz))"))
      `,
      checkpoints: [
        {
          question: "In the first call, what is `stack` after each run of line 9?",
          answer: "`[('ab', '^')]`, then `[('ab', '^'), ('c', '~')]`.",
          check: {
            kind: "value",
            expr: "stack",
            expected: "[[('ab', '^')], [('ab', '^'), ('c', '~')]]",
            at: { line: 9, moment: "after", hit: "all", when: 'text == "ab^(c~(de)f)g"' },
          },
        },
        {
          question: "What is `current` once line 17 has run in the first call?",
          answer: "`ced`: the outer `c` plus `de` reversed.",
          check: {
            kind: "value",
            expr: "current",
            expected: "'ced'",
            at: { line: 17, moment: "after", when: 'text == "ab^(c~(de)f)g"' },
          },
        },
        {
          question: "What is printed?",
          answer: "`abCEDFg`, then `ZYx`.",
          check: { kind: "stdout", expected: "abCEDFg\nZYx\n" },
        },
        {
          question: "What does each entry on the stack hold, and why both parts?",
          answer:
            "The text built so far outside the bracket, and the operation the bracket asked for. The outer text is unfinished work that resumes after the `)`, and the operation is only applied once the bracket's own text is complete.",
          check: { kind: "judged" },
        },
        {
          question: "Why does line 10 set `current` to an empty string?",
          answer:
            "The operation applies only to the bracket's own contents. Starting fresh keeps the outer text out of it; the outer text waits on the stack and is put back in front on the `)`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "doubly-nested",
      type: "predict",
      title: "unwrap on doubly nested brackets",
      subskills: ["save-context"],
      prompt: [
        "`unwrap(text)` reverses the part inside each pair of round brackets and drops the brackets. Inner brackets are handled first.",
        "Give the output without running the code.",
      ],
      program: py`
        def unwrap(text):
            stack = []
            current = ""
            for ch in text:
                if ch == "(":
                    stack.append(current)
                    current = ""
                elif ch == ")":
                    current = stack.pop() + current[::-1]
                else:
                    current += ch
            return current

        print(unwrap("ab(cd)e"))
        print(unwrap("x(ab(cd)e)y"))
        print(unwrap("((pq))"))
      `,
      expected: { kind: "prints", stdout: "abdce\nxecdbay\npq\n" },
      explanation: [
        "In `x(ab(cd)e)y` the inner bracket turns `cd` into `dc`, giving `abdc`, and the `e` makes `abdce`. The outer `)` reverses all of that to `ecdba` and puts the saved `x` in front.",
        "A part inside two brackets is reversed twice, so `((pq))` comes out as `pq`.",
      ],
    },
    {
      id: "waiting-or-queue",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["still-waiting", "push-pop-match", "token-stream", "save-context"],
      prompt: [
        "Each statement is shown without a label.",
        "Say whether the work is settled most recent first, which calls for a stack, or in arrival order, which calls for a queue, and name the pattern.",
      ],
      statements: [
        {
          text: "A code editor checks matching brackets as you type, with round, square and curly brackets nested freely, and underlines the first one that breaks the rule.",
          answer: "Stack matching",
          subconcept: "dsa.stacks.stack-matching",
          why: '"Matching brackets": each closer settles the most recent opener still waiting.',
        },
        {
          text: "A settings file has sections nested inside sections, each with a begin line and an end line, and an end line must close the section begun most recently. Point to the first end line that breaks the rule.",
          answer: "Stack matching",
          subconcept: "dsa.stacks.stack-matching",
          why: '"Nested" with "begun most recently": the open sections are a stack, newest on top.',
        },
        {
          text: "A spreadsheet's change log can hold a void entry, which will cancel the previous change still in effect, and voids can come several in a row. List the changes left at the end.",
          answer: "Stack matching",
          subconcept: "dsa.stacks.stack-matching",
          why: '"Cancel the previous" removes the newest change still standing: pop.',
        },
        {
          text: "A plant controller receives readings and operations as a stream, and each operation applies to the two most recent results not yet used. Evaluate the expression the stream describes.",
          answer: "Stack evaluation",
          subconcept: "dsa.stacks.stack-matching",
          why: '"Evaluate the expression" where each operation takes the most recent unused values: a stack of values.',
        },
        {
          text: "A drum score writes a count before brackets to mean repeat the part in brackets that many times, and repeats can sit inside repeats. Say how many beats are played in total.",
          answer: "Stack with saved context",
          subconcept: "dsa.stacks.stack-matching",
          why: '"Repeat the part in brackets" with brackets inside brackets: push the outer count and total on each opener, restore them on each closer.',
        },
        {
          text: "A shared office printer must print the jobs sent to it first come, first served.",
          answer: "Queue",
          subconcept: "dsa.abstract-data-types.stack-and-queue-adts",
          why: '"First come, first served" settles the oldest item first: a queue, DSA-S3.1.',
        },
        {
          text: "Messages reach a logging service out of a busy network, and they must be written to disk in arrival order.",
          answer: "Queue",
          subconcept: "dsa.abstract-data-types.stack-and-queue-adts",
          why: '"In arrival order" is a queue, DSA-S3.1. Nothing waits for a later partner.',
        },
        {
          text: "Shelves stand in a row, each with a height. For every shelf, find the previous smaller shelf: the nearest one to its left that is lower.",
          answer: "Monotonic stack",
          subconcept: "dsa.stacks.monotonic-stack",
          why: '"Previous smaller" keeps a stack of shelves that could still be the answer for a later one, kept in height order, DSA-D3.2. It needs the ordering argument that plain matching does not.',
        },
        {
          text: "A comment holds replies, and replies to those replies, nested to any depth. Count every reply under one comment.",
          answer: "Recursion",
          subconcept: "dsa.recursion.recursion-fundamentals",
          why: '"Nested to any depth" over a structure that is already a tree: recurse on each reply, DSA-P1.1. There is no flat stream of openers and closers to match.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "scan", type: "sequence" }],
    programs: [
      {
        id: "first-problem",
        code: py`
          def first_problem(words):
              stack = []
              for i, w in enumerate(words):
                  if w in ("if", "do", "case"):
                      stack.append(i)
                  elif w in ("fi", "done", "esac"):
                      top = words[stack[-1]] if stack else None
                      if top is None or top + " " + w not in ("if fi", "do done", "case esac"):
                          return i
                      stack.pop()
              if stack:
                  return stack[0]
              return -1
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              { expr: "words", pointers: [{ name: "i", expr: "loop_index(3)" }] },
              { expr: "stack" },
            ],
            vars: [{ name: "top", expr: "top" }],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "words = run do if ok fi done case v esac",
        program: "first-problem",
        call: 'first_problem("run do if ok fi done case v esac".split())',
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Start with an empty stack.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `run` at index 0: it neither opens nor closes, so nothing changes.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `do` at index 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "An opener: push its index, 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `if` at index 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Push 2. The `if` is now the newest opener waiting.",
            ask: {
              kind: "choice",
              prompt: "Which index is on top of the stack?",
              options: ["1", "2"],
              answer: "2",
              check: {
                expr: "stack[-1]",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [1, 2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `ok`: neither an opener nor a closer.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [1, 2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `fi` at index 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [1, 2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The top of the stack is index 2, an `if`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [1, 2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "if",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`if` and `fi` are a pair, so there is no problem here.",
            result: {
              expr: "top is None or top + ' ' + w not in ('if fi', 'do done', 'case esac')",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                    highlight: [2, 4],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [1, 2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "if",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop index 2: that opener is settled.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "if",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `done` at index 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 5,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "if",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The top is index 1, a `do`.",
            ask: {
              kind: "choice",
              prompt: "Which opener is on top now?",
              options: ["if", "do", "case"],
              answer: "do",
              check: {
                expr: "top",
                expected: "'do'",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 5,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`do` and `done` are a pair.",
            result: {
              expr: "top is None or top + ' ' + w not in ('if fi', 'do done', 'case esac')",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 5,
                      },
                    ],
                    highlight: [1, 5],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop index 1. Nothing is waiting now.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 5,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `case` at index 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 6,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Push 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 6,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `v`: neither an opener nor a closer.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 7,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `esac` at index 8.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 8,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The top is index 6, a `case`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 8,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "case",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`case` and `esac` are a pair.",
            result: {
              expr: "top is None or top + ' ' + w not in ('if fi', 'do done', 'case esac')",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 8,
                      },
                    ],
                    highlight: [6, 8],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "case",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop index 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 8,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "case",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "The words are used up.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "case",
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Nothing is left waiting.",
            result: {
              expr: "bool(stack)",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "case",
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Return -1: every block was closed.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["run", "do", "if", "ok", "fi", "done", "case", "v", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "case",
                  },
                ],
              },
            ],
            returns: -1,
          },
        ],
      },
      {
        id: "B",
        label: "words = case if go done esac",
        program: "first-problem",
        call: 'first_problem("case if go done esac".split())',
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Start with an empty stack.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["case", "if", "go", "done", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `case` at index 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["case", "if", "go", "done", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "An opener: push 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["case", "if", "go", "done", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `if` at index 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["case", "if", "go", "done", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Push 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["case", "if", "go", "done", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `go`: neither an opener nor a closer.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["case", "if", "go", "done", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `done` at index 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["case", "if", "go", "done", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The top is index 1, an `if`.",
            ask: {
              kind: "choice",
              prompt: "Can this `done` close the opener on top?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "top + ' ' + w in ('if fi', 'do done', 'case esac')",
                expected: "False",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["case", "if", "go", "done", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "if",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`if` and `done` are not a pair.",
            result: {
              expr: "top is None or top + ' ' + w not in ('if fi', 'do done', 'case esac')",
              value: true,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["case", "if", "go", "done", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    highlight: [1, 3],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "if",
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption:
              "Return 3, the closing word that broke the rule. The `esac` at index 4 is never read.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["case", "if", "go", "done", "esac"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "if",
                  },
                ],
              },
            ],
            returns: 3,
          },
        ],
      },
      {
        id: "C",
        label: "words = if do stop done",
        program: "first-problem",
        call: 'first_problem("if do stop done".split())',
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Start with an empty stack.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `if` at index 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "An opener: push 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `do` at index 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Push 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `stop`: neither an opener nor a closer.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Read `done` at index 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The top is index 1, a `do`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`do` and `done` are a pair.",
            result: {
              expr: "top is None or top + ' ' + w not in ('if fi', 'do done', 'case esac')",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    highlight: [1, 3],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop index 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "The words are used up.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Index 0 is still waiting: its `if` never closed.",
            result: {
              expr: "bool(stack)",
              value: true,
            },
            ask: {
              kind: "choice",
              prompt: "Is any opener still waiting?",
              options: ["Yes", "No"],
              answer: "Yes",
              check: {
                expr: "bool(stack)",
                expected: "True",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Return 0, the earliest opener left open.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "words",
                    cells: ["if", "do", "stop", "done"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                    locked: true,
                  },
                  {
                    name: "stack",
                    cells: [0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "top",
                    value: "do",
                  },
                ],
              },
            ],
            returns: 0,
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 20,
      title: "Valid Parentheses",
      url: "https://leetcode.com/problems/valid-parentheses/",
      difficulty: "easy",
      lists: ["NC", "TI"],
      reason: "Push openers and pop on closers.",
    },
    {
      order: 2,
      number: 150,
      title: "Evaluate Reverse Polish Notation",
      url: "https://leetcode.com/problems/evaluate-reverse-polish-notation/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "The stack as the memory of a small machine.",
    },
    {
      order: 3,
      number: 394,
      title: "Decode String",
      url: "https://leetcode.com/problems/decode-string/",
      difficulty: "medium",
      lists: [],
      reason: "Saving the outer context on an opener and restoring it on a closer.",
    },
  ],

  defence: [
    '"What does each entry on your stack mean at the moment the loop ends?"',
    '"Show me the line that handles a closer with nothing to close, and the one that handles openers left over."',
    '"Why a stack and not a queue or a counter here?"',
    '"What is the worst-case size of your stack, and for what input?"',
  ],
} satisfies SubconceptInput;
