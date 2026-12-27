// DSA-D3.2 Monotonic Stack: a stack of indices still waiting for their answer.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.stacks.monotonic-stack",
  code: "DSA-D3.2",
  track: "dsa",
  tier: "diamond",
  subtier: 1,
  pattern: "Stacks",
  name: "Monotonic Stack",
  summary:
    'Answer "the nearest larger or smaller element to one side" for every element in one pass, by keeping a stack of the indices whose answer has not arrived yet.',
  buildsOn: [
    "dsa.stacks.stack-matching",
    "dsa.abstract-data-types.stack-and-queue-adts",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: [],

  triggers: ["next greater element", "days until a warmer day", "previous smaller", "span"],

  primer: {
    body: [
      {
        kind: "text",
        text: "Some questions ask, for every element, about the nearest element on one side that is larger or smaller: the next taller tree, the most recent cheaper price. Scanning ahead from each element is O(n squared). A monotonic stack answers all of them in one pass.",
      },
      {
        kind: "text",
        text: "Walk the list and keep a stack of the indices whose answer is not known yet. When a new element arrives, it may be the answer for the indices on top: pop each one it settles and write the answer at the popped index. Then push the new index. For the next larger value in `[5, 2, 4]`, the 4 settles index 1 and stops at the 5. Whatever is still on the stack at the end never gets an answer.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          while stack and settles(stack[-1], x):
              answer[stack.pop()] = x
          stack.append(i)
        `,
      },
      {
        kind: "text",
        text: "The values on the stack are always in order from bottom to top. Work out which order each kind of question keeps, and why.",
      },
      {
        kind: "text",
        text: "To look backwards instead, for the previous larger or smaller element, run the same pops; the answer for the new element is then whatever is left on top. When the list is circular and the search may wrap round to the start, walk it twice.",
      },
    ],
    links: [
      {
        title: "Monotonic Stack",
        url: "https://www.hellointerview.com/learn/code/stack/monotonic-stack",
      },
      {
        title: "Daily Temperatures",
        url: "https://www.hellointerview.com/learn/code/stack/daily-temperatures",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "waiting-indices",
        title: "Waiting indices",
        statement: "Keep a stack of indices whose answer is not known yet.",
        opening:
          '"For `[14, 6, 3, 11]`, find the next larger value for each. What is on your stack just before 11 arrives, and why does it hold indices rather than values?"',
        level4:
          '"Indices 0, 1 and 2, for 14, 6 and 3: none of them has met a larger value yet. 11 pops 2 and then 1 and writes 11 at both, then stops at 14, which stays waiting, so the answer is `[-1, 11, 11, -1]`. I store indices because the answer goes at a position, and two equal values at different positions need separate answers; the index also gives me the value. Each index is pushed once and popped at most once, so O(n) time and O(n) space for the stack. Scanning ahead from each element would be O(n squared)."',
        belowLevel4:
          "The player pushes values and cannot write the answer back at the right position, or cannot say what an entry on the stack means.",
      },
      {
        id: "pop-resolve",
        title: "Pop and record",
        statement:
          "Pop while the new element resolves the top, and record the answer at the popped index.",
        opening: '"Next smaller value for `[21, 25, 23, 19]`. Walk the pops when 19 arrives."',
        level4:
          '"Before 19 the stack holds index 0 and index 2: 25 was popped by 23, which wrote 23 at index 1. 19 is smaller than 23, so I pop index 2 and write 19 there; it is smaller than 21, so I pop index 0 and write 19; the stack is empty, so I stop and push index 3. The answer is `[19, 23, 19, -1]`. It has to be a `while`, because one new element can settle several waiting ones. The answer is written at the popped index, not at the current one. Each pop is O(1)."',
        belowLevel4:
          "The player pops once per element, or writes the answer at the current index instead of the popped one.",
        followUps: [
          {
            when: "The player pops only once when 19 arrives.",
            ask: '"After that one pop, what is on top, and is 19 smaller than it?"',
          },
        ],
      },
      {
        id: "stack-order",
        title: "Order of the stack",
        statement: "State the order the stack keeps, increasing or decreasing, and why.",
        opening:
          '"For the previous greater value, do the values on your stack go up or down from bottom to top, and why must they?"',
        level4:
          '"They go down. Before I push a value I pop everything not greater than it, so whatever is left underneath is greater. That is also why the top after the pops is the answer: it is the nearest earlier value that is greater. For a next or previous smaller question the order flips and the values go up. With equal values the comparison decides it: if I pop on equal, the stack is strictly decreasing; if not, equal values can sit next to each other. Each index is still pushed once, so it stays O(n)."',
        belowLevel4:
          "The player names an order but cannot connect it to the pop condition, or gets it the wrong way round for smaller.",
      },
      {
        id: "linear-time",
        title: "Why O(n)",
        statement: "Explain O(n): each index is pushed once and popped at most once.",
        opening:
          '"One element can pop many entries. On a list of 80,000 prices, what is the most pops in the whole scan, and why is it O(n)?"',
        level4:
          '"Each index is pushed exactly once, 80,000 pushes, and an index can only be popped after it was pushed, so at most 80,000 pops in total. One element can pop thousands, but then those indices are gone for good. So the inner loop runs at most n times across the whole scan and the total is O(n), with O(n) space when the list keeps rising or falling and nothing is popped. The scan-ahead version is O(n squared) on a list with no answers, about 3.2 billion comparisons here."',
        belowLevel4:
          "The player sees a `while` inside a `for` and says O(n squared), or says O(n) without counting pushes and pops.",
      },
      {
        id: "circular",
        title: "Circular input",
        statement: "Handle circular input by scanning twice.",
        opening:
          '"The list `[4, 1, 3]` is circular: after the last element the search goes on from the first. Give the next larger value for each, and say how your loop wraps round."',
        level4:
          '"`[-1, 3, 4]`. 1 is settled by 3; 3 has nothing larger after it, but wrapping round it meets 4. 4 is the largest, so it never gets an answer. I loop `k` from 0 to 2n minus 1 and use `k % n` as the index, so the second lap gives every waiting index a chance to meet the elements before it. I push only on the first lap, so each index is still pushed once and the work stays O(n). Copying the list twice also works but takes O(n) more space."',
        belowLevel4:
          "The player scans once and leaves wrap-round answers at -1, or pushes on both laps.",
      },
    ],
  },

  drills: [
    {
      id: "next-cheaper",
      type: "trace",
      title: "next_cheaper over a week of prices",
      subskills: ["waiting-indices", "pop-resolve"],
      prompt: [
        "A price tracker shows, for each day, the price on the next day that is strictly cheaper, or -1 if no later day is cheaper. `waiting` holds the days whose cheaper day has not come yet.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def next_cheaper(prices):
            answer = [-1] * len(prices)
            waiting = []
            for i, p in enumerate(prices):
                while waiting and prices[waiting[-1]] > p:
                    answer[waiting.pop()] = p
                waiting.append(i)
            return answer

        print(next_cheaper([8, 11, 9, 13, 7, 10, 10]))
      `,
      checkpoints: [
        {
          question: "What is `waiting` after each push?",
          answer: "`[0]`, `[0, 1]`, `[0, 2]`, `[0, 2, 3]`, `[4]`, `[4, 5]`, `[4, 5, 6]`.",
          check: {
            kind: "value",
            expr: "waiting[:]",
            expected: "[[0], [0, 1], [0, 2], [0, 2, 3], [4], [4, 5], [4, 5, 6]]",
            at: { line: 7, moment: "after", hit: "all" },
          },
        },
        {
          question: "How many indices does the price 7 pop?",
          answer: "3: index 3, then 2, then 0.",
          check: { kind: "runs", line: 6, when: "i == 4", expected: 3 },
        },
        {
          question: "What is `answer` just after 7 has been pushed?",
          answer: "`[7, 9, 7, 7, -1, -1, -1]`",
          check: {
            kind: "value",
            expr: "answer",
            expected: "[7, 9, 7, 7, -1, -1, -1]",
            at: { line: 7, when: "i == 4", moment: "after" },
          },
        },
        {
          question:
            "When the second 10 arrives, what does the test `prices[waiting[-1]] > p` give?",
          answer:
            "`False`: the question asks for a strictly cheaper day, and `10 > 10` is false, so the pop stops and the first 10 keeps waiting.",
          check: {
            kind: "value",
            expr: "prices[waiting[-1]] > p",
            expected: "False",
            at: { line: 5, when: "i == 6", hit: 1 },
          },
        },
        {
          question: "What is printed?",
          answer: "`[7, 9, 7, 7, -1, -1, -1]`",
          check: { kind: "stdout", expected: "[7, 9, 7, 7, -1, -1, -1]\n" },
        },
        {
          question:
            "Read the prices at the indices in `waiting` at any moment. What order are they in, and why?",
          answer:
            "Never decreasing from bottom to top: before an index is pushed, every waiting price above it that is greater has been popped.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "queue-span",
      type: "trace",
      title: "spans over a queue length log",
      subskills: ["stack-order", "pop-resolve"],
      prompt: [
        "A post office logs its queue length each day. The span of a day is how many days in a row, ending with that day, had a queue no longer than that day's. `spans(queue)` returns the span of every day.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def spans(queue):
            result = []
            stack = []
            for i, q in enumerate(queue):
                while stack and queue[stack[-1]] <= q:
                    stack.pop()
                if stack:
                    result.append(i - stack[-1])
                else:
                    result.append(i + 1)
                stack.append(i)
            return result

        print(spans([30, 12, 18, 12, 25, 40, 7]))
      `,
      checkpoints: [
        {
          question: "What is `stack` after each push?",
          answer: "`[0]`, `[0, 1]`, `[0, 2]`, `[0, 2, 3]`, `[0, 4]`, `[5]`, `[5, 6]`.",
          check: {
            kind: "value",
            expr: "stack[:]",
            expected: "[[0], [0, 1], [0, 2], [0, 2, 3], [0, 4], [5], [5, 6]]",
            at: { line: 11, moment: "after", hit: "all" },
          },
        },
        {
          question: "On day 4, which index is on top once the pops stop, and what is the span?",
          answer: "Index 0, the queue of 30, so the span is 4 - 0 = 4.",
          check: {
            kind: "value",
            expr: "(stack[-1], i - stack[-1])",
            expected: "(0, 4)",
            at: { line: 8, when: "i == 4" },
          },
        },
        {
          question: "How many times does line 10 run?",
          answer:
            "2, on day 0 and day 5. The stack is empty, so no earlier day had a longer queue and the span reaches back to day 0.",
          check: { kind: "runs", line: 10, expected: 2 },
        },
        {
          question: "What is printed?",
          answer: "`[1, 1, 2, 1, 4, 6, 1]`",
          check: { kind: "stdout", expected: "[1, 1, 2, 1, 4, 6, 1]\n" },
        },
        {
          question:
            "Do the queue lengths on the stack go up or down from bottom to top? Why is that the order this question needs?",
          answer:
            "Strictly down. Each day pops every earlier day that is not longer, so what is left below is longer, and the nearest longer day is the top after the pops.",
          check: { kind: "judged" },
        },
        {
          question:
            "Where is each day's answer written in `spans`, and why there rather than at a popped index?",
          answer:
            "At the current day, after the pops. A popped day is not settled by today: its span was already known when it was pushed. What today needs is the nearest earlier day that survives the pops.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "left-waiting",
      type: "predict",
      title: "Who is still waiting at the end",
      subskills: ["waiting-indices"],
      prompt: [
        "A row of towers runs from west to east. `next_taller(heights)` gives, for each tower, the height of the next taller tower to its east, or -1. It also returns the indices still on the stack when the scan ends.",
        "Give the output without running the code.",
      ],
      program: py`
        def next_taller(heights):
            answer = [-1] * len(heights)
            waiting = []
            for i, h in enumerate(heights):
                while waiting and heights[waiting[-1]] < h:
                    answer[waiting.pop()] = h
                waiting.append(i)
            return answer, waiting

        print(next_taller([6, 3, 8, 2, 5, 1, 4]))
      `,
      expected: { kind: "prints", stdout: "([8, 8, -1, 5, -1, 4, -1], [2, 4, 6])\n" },
      explanation: [
        "Indices 2, 4 and 6, heights 8, 5 and 4, are never popped. Each is taller than every tower to its east, so nothing ever settles it.",
        "They are exactly the towers whose answer stays -1, which is why the answer list can start full of -1 and only popped indices are written.",
      ],
      followUps: [
        {
          question:
            "Look at the changed program, which returns the heights still waiting instead of their indices. What is printed now?",
          line: 8,
          replacement: "return answer, [heights[j] for j in waiting]",
          expected: { kind: "prints", stdout: "([8, 8, -1, 5, -1, 4, -1], [8, 5, 4])\n" },
        },
      ],
    },
    {
      id: "one-pop",
      type: "predict",
      title: "The pop loop with an if",
      subskills: ["pop-resolve"],
      prompt: [
        "`next_taller(heights)` should give, for each tower, the height of the next taller tower to its east, or -1. The pop step uses `if` where the pattern has `while`.",
        "Give the output without running the code.",
      ],
      program: py`
        def next_taller(heights):
            answer = [-1] * len(heights)
            waiting = []
            for i, h in enumerate(heights):
                if waiting and heights[waiting[-1]] < h:
                    answer[waiting.pop()] = h
                waiting.append(i)
            return answer

        print(next_taller([2, 7, 1, 8]))
        print(next_taller([9, 4, 3, 6, 1, 7]))
      `,
      expected: { kind: "prints", stdout: "[7, -1, 8, -1]\n[-1, -1, 6, -1, 7, -1]\n" },
      explanation: [
        "In the first list, 8 should settle both 1 and 7 but pops only 1, so 7 keeps -1.",
        "In the second, 6 should settle 3 and 4 and pops only 3; 7 should settle 1, 6 and 4 and pops only 1. The right answer is `[-1, 6, 6, 7, 7, -1]`.",
      ],
      followUps: [
        {
          question:
            "Change one line so that the program prints `[7, 8, 8, -1]` and `[-1, 6, 6, 7, 7, -1]`.",
          line: 5,
          replacement: "while waiting and heights[waiting[-1]] < h:",
          expected: { kind: "prints", stdout: "[7, 8, 8, -1]\n[-1, 6, 6, 7, 7, -1]\n" },
        },
      ],
    },
    {
      id: "values-not-indices",
      type: "predict",
      title: "A stack of values and a dictionary",
      subskills: ["waiting-indices"],
      prompt: [
        "A weather station wants, for each reading, the next higher reading. This version keeps the readings themselves on the stack and stores each answer in a dictionary keyed by the reading.",
        "Give the output without running the code.",
      ],
      program: py`
        def next_higher(readings):
            answer = {}
            waiting = []
            for r in readings:
                while waiting and waiting[-1] < r:
                    answer[waiting.pop()] = r
                waiting.append(r)
            return [answer.get(r, -1) for r in readings]

        print(next_higher([4, 7, 4, 2, 9]))
      `,
      expected: { kind: "prints", stdout: "[9, 9, 9, 9, -1]\n" },
      explanation: [
        "The first 4 is settled by 7, so `answer[4]` is 7. The second 4 is settled by 9, which overwrites `answer[4]` with 9.",
        "Both 4s then read 9, but the first should read 7. A value does not say which position it came from; an index does, and it still gives the value.",
      ],
    },
    {
      id: "strict-or-not",
      type: "predict",
      title: "Popping on equal values",
      subskills: ["stack-order", "pop-resolve"],
      prompt: [
        "Two versions find the next reading for each position: `above` wants a strictly higher one, `at_least` a higher or equal one. Each also returns the readings left on its stack, bottom first.",
        "Give the output without running the code.",
      ],
      program: py`
        def above(readings):
            answer = [-1] * len(readings)
            waiting = []
            for i, r in enumerate(readings):
                while waiting and readings[waiting[-1]] < r:
                    answer[waiting.pop()] = r
                waiting.append(i)
            return answer, [readings[j] for j in waiting]


        def at_least(readings):
            answer = [-1] * len(readings)
            waiting = []
            for i, r in enumerate(readings):
                while waiting and readings[waiting[-1]] <= r:
                    answer[waiting.pop()] = r
                waiting.append(i)
            return answer, [readings[j] for j in waiting]


        print(above([5, 3, 5, 6, 3, 3]))
        print(at_least([5, 3, 5, 6, 3, 3]))
      `,
      expected: {
        kind: "prints",
        stdout: "([6, 5, 6, -1, -1, -1], [6, 3, 3])\n([5, 5, 6, -1, 3, -1], [6, 3])\n",
      },
      explanation: [
        "`above` does not pop on an equal value, so the first 5 waits for the 6, and the two final 3s sit side by side: its stack never increases from bottom to top.",
        "`at_least` pops on an equal value, so the second 5 settles the first, and the last 3 settles the 3 before it: its stack is strictly decreasing.",
      ],
    },
    {
      id: "count-the-work",
      type: "trace",
      title: "Pushes, pops and a brute force, counted",
      subskills: ["linear-time"],
      prompt: [
        "Both functions give, for each element, the next smaller value to its right, or -1. `next_smaller` uses a stack; `next_smaller_brute` scans ahead from each element.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def next_smaller(xs):
            answer = [-1] * len(xs)
            waiting = []
            for i, x in enumerate(xs):
                while waiting and xs[waiting[-1]] > x:
                    answer[waiting.pop()] = x
                waiting.append(i)
            return answer


        def next_smaller_brute(xs):
            answer = [-1] * len(xs)
            for i in range(len(xs)):
                for j in range(i + 1, len(xs)):
                    if xs[j] < xs[i]:
                        answer[i] = xs[j]
                        break
            return answer


        rising = [1, 2, 3, 4, 5, 6, 7, 8]
        mixed = [5, 8, 6, 9, 2, 7, 1, 4]
        print(next_smaller(mixed))
        print(next_smaller_brute(mixed))
        print(next_smaller(rising) == next_smaller_brute(rising))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[2, 6, 2, 2, 1, 1, -1, -1]` twice, then `True`.",
          check: {
            kind: "stdout",
            expected: "[2, 6, 2, 2, 1, 1, -1, -1]\n[2, 6, 2, 2, 1, 1, -1, -1]\nTrue\n",
          },
        },
        {
          question: "In `next_smaller(mixed)`, how many times does line 6 pop?",
          answer: "6: every index except the last two, which never meet a smaller value.",
          check: { kind: "runs", line: 6, when: "xs[0] == 5", expected: 6 },
        },
        {
          question: "In `next_smaller(rising)`, how many times does line 6 pop?",
          answer:
            "0: every value is larger than the one before, so all 8 indices are still waiting at the end.",
          check: { kind: "runs", line: 6, when: "xs[0] == 1", expected: 0 },
        },
        {
          question:
            "In `next_smaller_brute(rising)`, how many times does the comparison on line 15 run?",
          answer: "28: 7 + 6 + ... + 1 + 0, because no scan ever finds a smaller value.",
          check: { kind: "runs", line: 15, when: "xs[0] == 1", expected: 28 },
        },
        {
          question:
            "For any list of n values, why can line 6 run at most n times in one call of `next_smaller`, however the values fall?",
          answer:
            "Line 7 pushes each index exactly once, and an index can be popped only once after it was pushed, so there are never more pops than pushes. In fact the last index is pushed after the final pops, so it is never popped and the most is n - 1.",
          check: { kind: "judged" },
        },
        {
          question:
            "Give the cost of each function in Big-O, and the input that is worst for the brute force.",
          answer:
            "`next_smaller` is O(n): n pushes and at most n pops. The brute force is O(n squared): on a rising list it makes n(n - 1) / 2 comparisons.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "round-table",
      type: "trace",
      title: "next_stronger_round at a round table",
      subskills: ["circular"],
      prompt: [
        "Players sit round a table. For each player, the next stronger player is the first one met going clockwise, wrapping round past the last seat. `next_stronger_round(strength)` gives that player's strength, or -1.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def next_stronger_round(strength):
            n = len(strength)
            answer = [-1] * n
            waiting = []
            for k in range(2 * n):
                i = k % n
                while waiting and strength[waiting[-1]] < strength[i]:
                    answer[waiting.pop()] = strength[i]
                if k < n:
                    waiting.append(i)
            return answer

        print(next_stronger_round([5, 9, 3, 6, 2]))
      `,
      checkpoints: [
        {
          question: "What are `waiting` and `answer` when the first lap ends?",
          answer: "`waiting` is `[1, 3, 4]` and `answer` is `[9, -1, 6, -1, -1]`.",
          check: {
            kind: "value",
            expr: "(waiting, answer)",
            expected: "([1, 3, 4], [9, -1, 6, -1, -1])",
            at: { line: 6, when: "k == 5" },
          },
        },
        {
          question: "How many answers are filled on the second lap?",
          answer: "2: the 2 at seat 4 by the 5 at seat 0, and the 6 at seat 3 by the 9 at seat 1.",
          check: { kind: "runs", line: 8, when: "k >= n", expected: 2 },
        },
        {
          question: "What is printed?",
          answer: "`[9, -1, 6, 9, 5]`",
          check: { kind: "stdout", expected: "[9, -1, 6, 9, 5]\n" },
        },
        {
          question: "Which index is still waiting at the end?",
          answer: "Index 1, the 9. It is the strongest player, so no lap can find anyone stronger.",
          check: {
            kind: "value",
            expr: "waiting",
            expected: "[1]",
            accept: ["1"],
            at: { line: 11 },
          },
        },
        {
          question: "Why does line 9 push only on the first lap?",
          answer:
            "The second lap is only there to settle indices still waiting. Pushing again would add each index a second time, so the stack could hold an index twice and the work would grow with no new answers.",
          check: { kind: "judged" },
        },
        {
          question: "How many turns does the `for` loop make for n players, and what is the cost?",
          answer:
            "2n turns, with each index pushed once and popped at most once, so O(n) time and O(n) space.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "louder-pop",
      type: "implement",
      title: "The pop loop of next_louder",
      subskills: ["pop-resolve", "waiting-indices"],
      prompt: [
        "A sound meter logs one level per second. `next_louder(levels)` returns, for each second, the level of the next strictly louder second, or `None` if there is none.",
        "The rest is written: add the loop that pops every waiting second the new level settles and records its answer.",
      ],
      starter: py`
        def next_louder(levels):
            answer = [None] * len(levels)
            waiting = []
            for i, level in enumerate(levels):
                # pop here
                waiting.append(i)
            return answer
      `,
      tests: [
        { call: "next_louder([3, 8, 5, 8, 9])", expected: "[8, 9, 8, 9, None]" },
        { call: "next_louder([5, 5, 6])", expected: "[6, 6, None]" },
        { call: "next_louder([9, 7, 4, 2, 10])", expected: "[10, 10, 10, 10, None]" },
        { call: "next_louder([4])", expected: "[None]" },
        { call: "next_louder([])", expected: "[]" },
        { call: "next_louder([2, 1, 3, 1])", expected: "[3, 3, None, None]" },
      ],
      reference: py`
        def next_louder(levels):
            answer = [None] * len(levels)
            waiting = []
            for i, level in enumerate(levels):
                while waiting and levels[waiting[-1]] < level:
                    answer[waiting.pop()] = level
                waiting.append(i)
            return answer
      `,
      wrong: [
        {
          why: "Pops at most once per second, so a loud second settles only the nearest waiting one.",
          code: py`
            def next_louder(levels):
                answer = [None] * len(levels)
                waiting = []
                for i, level in enumerate(levels):
                    if waiting and levels[waiting[-1]] < level:
                        answer[waiting.pop()] = level
                    waiting.append(i)
                return answer
          `,
        },
        {
          why: "Pops on `<=`, so an equal level is wrongly counted as louder.",
          code: py`
            def next_louder(levels):
                answer = [None] * len(levels)
                waiting = []
                for i, level in enumerate(levels):
                    while waiting and levels[waiting[-1]] <= level:
                        answer[waiting.pop()] = level
                    waiting.append(i)
                return answer
          `,
        },
        {
          why: "Records the index of the louder second instead of its level.",
          code: py`
            def next_louder(levels):
                answer = [None] * len(levels)
                waiting = []
                for i, level in enumerate(levels):
                    while waiting and levels[waiting[-1]] < level:
                        answer[waiting.pop()] = i
                    waiting.append(i)
                return answer
          `,
        },
        {
          why: "Writes the answer at the current second instead of the popped one.",
          code: py`
            def next_louder(levels):
                answer = [None] * len(levels)
                waiting = []
                for i, level in enumerate(levels):
                    while waiting and levels[waiting[-1]] < level:
                        waiting.pop()
                        answer[i] = level
                    waiting.append(i)
                return answer
          `,
        },
      ],
    },
    {
      id: "next-or-previous",
      type: "trigger",
      title: "Eight statements, some next, some previous",
      subskills: ["stack-order", "circular"],
      prompt: [
        "Each statement is shown without a label.",
        'Say whether it is a "next" or a "previous" monotonic stack question, or name the pattern it needs instead, and give the words that decided it.',
      ],
      statements: [
        {
          text: "For each house on a street, report the height of the next taller house to its east, or -1 if there is none.",
          answer: "Monotonic stack, next",
          subconcept: "dsa.stacks.monotonic-stack",
          why: "It asks for the next greater element: pop the waiting houses the new one settles and record at the popped index.",
        },
        {
          text: "For each day's fuel price, find the previous smaller price: the most recent earlier day when fuel was cheaper.",
          answer: "Monotonic stack, previous",
          subconcept: "dsa.stacks.monotonic-stack",
          why: '"Previous smaller": pop what is not smaller, and the top that is left is the answer for today.',
        },
        {
          text: "A dashboard shows each day's span: how many days in a row, ending today, the website had no more visitors than today.",
          answer: "Monotonic stack, previous",
          subconcept: "dsa.stacks.monotonic-stack",
          why: '"Span" reaches back to the nearest earlier day that was larger, a previous greater element.',
        },
        {
          text: "Players sit round a table. For each one, find the next greater element going clockwise, wrapping round past the last seat.",
          answer: "Monotonic stack, next, circular",
          subconcept: "dsa.stacks.monotonic-stack",
          why: '"Next greater element" with wrap-round: scan twice and push only on the first lap.',
        },
        {
          text: "For each day, show the largest price so far, including today.",
          answer: "Single-pass greedy",
          subconcept: "dsa.array-patterns.single-pass-greedy",
          why: '"So far" needs only one running maximum, not a stack, DSA-P3.3.',
        },
        {
          text: "A code editor checks that every opening bracket on a line has a matching bracket, nested correctly.",
          answer: "Stack matching",
          subconcept: "dsa.stacks.stack-matching",
          why: 'A "matching bracket" for every opener: push openers and pop on closers, DSA-G5.1.',
        },
        {
          text: "After a day of readings, report the top k highest values.",
          answer: "Heap",
          subconcept: "dsa.array-patterns.heap-basics",
          why: '"Top k" keeps a min-heap of size k, DSA-P3.4. No element needs its nearest neighbour.',
        },
        {
          text: "A print server takes jobs in arrival order and handles them first come, first served.",
          answer: "Queue",
          subconcept: "dsa.abstract-data-types.stack-and-queue-adts",
          why: '"First come, first served" is a queue, DSA-S3.1: the oldest item leaves first.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "scan", type: "sequence" }],
    programs: [
      {
        id: "next-cheaper",
        code: py`
          def next_cheaper(prices):
              answer = [-1] * len(prices)
              waiting = []
              for i, p in enumerate(prices):
                  while waiting and prices[waiting[-1]] > p:
                      answer[waiting.pop()] = p
                  waiting.append(i)
              return answer
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              { expr: "prices", pointers: [{ name: "i", expr: "i" }] },
              { expr: "waiting" },
              { expr: "answer" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "prices = [12, 15, 14, 18, 11, 16]",
        program: "next-cheaper",
        call: "next_cheaper([12, 15, 14, 18, 11, 16])",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Every day starts with no answer, -1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [12, 15, 14, 18, 11, 16],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "answer",
                    cells: [-1, -1, -1, -1, -1, -1],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Push day 0; it waits for a cheaper day.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [12, 15, 14, 18, 11, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [0],
                    pointers: [],
                    highlight: [0],
                  },
                  {
                    name: "answer",
                    cells: [-1, -1, -1, -1, -1, -1],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "12 on top is cheaper than 15, so nothing pops: push day 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [12, 15, 14, 18, 11, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [0, 1],
                    pointers: [],
                    highlight: [1],
                  },
                  {
                    name: "answer",
                    cells: [-1, -1, -1, -1, -1, -1],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "14 is cheaper than 15 on day 1: pop day 1 and write 14 as its answer.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [12, 15, 14, 18, 11, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [0],
                    pointers: [],
                  },
                  {
                    name: "answer",
                    cells: [-1, 14, -1, -1, -1, -1],
                    pointers: [],
                    highlight: [1],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "12 on top is not dearer than 14, so the pops stop: push day 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [12, 15, 14, 18, 11, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [0, 2],
                    pointers: [],
                    highlight: [1],
                  },
                  {
                    name: "answer",
                    cells: [-1, 14, -1, -1, -1, -1],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "14 on top is cheaper than 18, so nothing pops: push day 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [12, 15, 14, 18, 11, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [0, 2, 3],
                    pointers: [],
                    highlight: [2],
                  },
                  {
                    name: "answer",
                    cells: [-1, 14, -1, -1, -1, -1],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "11 is cheaper than 18 on day 3: pop day 3 and write 11 as its answer.",
            ask: {
              kind: "value",
              prompt: "Which day does 11 pop first?",
              answer: "3",
              check: {
                expr: "answer[3]",
                expected: "11",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [12, 15, 14, 18, 11, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [0, 2],
                    pointers: [],
                  },
                  {
                    name: "answer",
                    cells: [-1, 14, -1, 11, -1, -1],
                    pointers: [],
                    highlight: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "11 is cheaper than 14 on day 2: pop day 2 and write 11 as its answer.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [12, 15, 14, 18, 11, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [0],
                    pointers: [],
                  },
                  {
                    name: "answer",
                    cells: [-1, 14, 11, 11, -1, -1],
                    pointers: [],
                    highlight: [2],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "11 is cheaper than 12 on day 0: pop day 0 and write 11 as its answer.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [12, 15, 14, 18, 11, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "answer",
                    cells: [11, 14, 11, 11, -1, -1],
                    pointers: [],
                    highlight: [0],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Nothing is left waiting: push day 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [12, 15, 14, 18, 11, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [4],
                    pointers: [],
                    highlight: [0],
                  },
                  {
                    name: "answer",
                    cells: [11, 14, 11, 11, -1, -1],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "11 on top is cheaper than 16, so nothing pops: push day 5.",
            ask: {
              kind: "choice",
              prompt: "Does 16 pop anything?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "waiting",
                expected: "[4, 5]",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [12, 15, 14, 18, 11, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 5,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [4, 5],
                    pointers: [],
                    highlight: [1],
                  },
                  {
                    name: "answer",
                    cells: [11, 14, 11, 11, -1, -1],
                    pointers: [],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "prices = [20, 17, 17, 19, 16]",
        program: "next-cheaper",
        call: "next_cheaper([20, 17, 17, 19, 16])",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Every day starts with no answer, -1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [20, 17, 17, 19, 16],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "answer",
                    cells: [-1, -1, -1, -1, -1],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Push day 0; it waits for a cheaper day.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [20, 17, 17, 19, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [0],
                    pointers: [],
                    highlight: [0],
                  },
                  {
                    name: "answer",
                    cells: [-1, -1, -1, -1, -1],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "17 is cheaper than 20 on day 0: pop day 0 and write 17 as its answer.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [20, 17, 17, 19, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "answer",
                    cells: [17, -1, -1, -1, -1],
                    pointers: [],
                    highlight: [0],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Nothing is left waiting: push day 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [20, 17, 17, 19, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [1],
                    pointers: [],
                    highlight: [0],
                  },
                  {
                    name: "answer",
                    cells: [17, -1, -1, -1, -1],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "17 on top is not dearer than 17, so nothing pops: push day 2.",
            ask: {
              kind: "choice",
              prompt: "Does the second 17 pop the first?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "waiting",
                expected: "[1, 2]",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [20, 17, 17, 19, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [1, 2],
                    pointers: [],
                    highlight: [1],
                  },
                  {
                    name: "answer",
                    cells: [17, -1, -1, -1, -1],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "17 on top is cheaper than 19, so nothing pops: push day 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [20, 17, 17, 19, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [1, 2, 3],
                    pointers: [],
                    highlight: [2],
                  },
                  {
                    name: "answer",
                    cells: [17, -1, -1, -1, -1],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "16 is cheaper than 19 on day 3: pop day 3 and write 16 as its answer.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [20, 17, 17, 19, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [1, 2],
                    pointers: [],
                  },
                  {
                    name: "answer",
                    cells: [17, -1, -1, 16, -1],
                    pointers: [],
                    highlight: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "16 is cheaper than 17 on day 2: pop day 2 and write 16 as its answer.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [20, 17, 17, 19, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [1],
                    pointers: [],
                  },
                  {
                    name: "answer",
                    cells: [17, -1, 16, 16, -1],
                    pointers: [],
                    highlight: [2],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "16 is cheaper than 17 on day 1: pop day 1 and write 16 as its answer.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [20, 17, 17, 19, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "answer",
                    cells: [17, 16, 16, 16, -1],
                    pointers: [],
                    highlight: [1],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Nothing is left waiting: push day 4.",
            ask: {
              kind: "value",
              prompt: "How many days are still waiting at the end?",
              answer: "1",
              check: {
                expr: "len(waiting)",
                expected: "1",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "prices",
                    cells: [20, 17, 17, 19, 16],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "waiting",
                    cells: [4],
                    pointers: [],
                    highlight: [0],
                  },
                  {
                    name: "answer",
                    cells: [17, 16, 16, 16, -1],
                    pointers: [],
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
      number: 739,
      title: "Daily Temperatures",
      url: "https://leetcode.com/problems/daily-temperatures/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "A stack of indices that are still waiting for a larger value.",
    },
  ],

  defence: [
    '"What does each entry on your stack stand for, and why an index and not a value?"',
    '"There is a `while` inside a `for`. Why is this O(n)?"',
    '"Which order do the values on your stack keep, and what in your code enforces it?"',
    '"What changes if the question asks for the previous element instead of the next, or if the list wraps round?"',
  ],
} satisfies SubconceptInput;
