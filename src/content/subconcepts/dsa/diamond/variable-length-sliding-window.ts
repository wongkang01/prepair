// DSA-D1.2 Variable-Length Sliding Window: grow on the right, shrink on the left while invalid.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.two-pointers-and-windows.variable-length-sliding-window",
  code: "DSA-D1.2",
  track: "dsa",
  tier: "diamond",
  subtier: 1,
  pattern: "Two Pointers and Windows",
  name: "Variable-Length Sliding Window",
  summary:
    "Find the longest or shortest contiguous stretch that meets a condition by moving two edges forward: the right edge takes one element per step and the left edge catches up while the window breaks the rule.",
  buildsOn: [
    "dsa.array-patterns.fixed-length-sliding-window",
    "dsa.arrays.frequency-counting",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: [],

  triggers: [
    "longest substring with",
    "shortest subarray with",
    "at most k",
    '"contiguous" with a condition',
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A fixed window has one width. A variable window has two edges that move on their own: `end` takes one new element every turn, and `start` moves forward only when the rule is broken. Neither edge ever moves back.",
      },
      {
        kind: "code",
        language: "text",
        code: py`
          start = 0
          for end in range(len(items)):
              add items[end] to the state
              while the window breaks the rule:
                  remove items[start] from the state
                  start += 1
              the window is valid again here
        `,
      },
      {
        kind: "text",
        text: 'The state is whatever answers "is the window valid?" in O(1): a running total, a count dictionary, or the number of keys in it. Adding on the right and removing on the left must undo each other exactly. For "at most 2 vowels" over `"beautiful"`, the state is one number, the vowels inside the window. When `end` reaches the `u`, that number is 3, so `start` steps past the `b` and the `e` before the window is valid again.',
      },
      {
        kind: "text",
        text: "Where the answer is read depends on the question. A longest window is read after the shrink loop. A shortest window is read inside it, before each move of `start`. Work out why each place is the only safe one.",
      },
      {
        kind: "text",
        text: "Count how far each edge can travel in total, not per turn, when you give the cost. The method rests on one promise: dropping an element from the left of a broken window can only help it. Before you use the pattern, check that the promise holds for your data. Negative numbers are where it usually fails.",
      },
    ],
    links: [
      {
        title: "Variable Length Sliding Window",
        url: "https://www.hellointerview.com/learn/code/sliding-window/variable-length",
      },
      {
        title: "Longest Substring Without Repeating Characters",
        url: "https://www.hellointerview.com/learn/code/sliding-window/longest-substring-without-repeating-characters",
      },
      {
        title: "Longest Repeating Character Replacement",
        url: "https://www.hellointerview.com/learn/code/sliding-window/longest-repeating-character-replacement",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "grow-shrink",
        title: "Grow and shrink",
        statement: "Grow the window on the right and shrink it on the left while it is invalid.",
        opening:
          '"A window may hold letters of at most two kinds. Walk `kkwppkw` and give `start` after each letter, then the answer."',
        level4:
          '"`start` stays at 0 for `k`, `k` and `w`. The `p` makes three kinds, so I drop both `k`s and `start` is 2. The next `p` fits. The `k` at index 5 makes three kinds again, I drop the `w` and `start` is 3. The last `w` brings back three kinds, and I have to drop both `p`s, so `start` is 5. The lengths after each step are 1, 2, 3, 2, 3, 3 and 2, so the answer is 3. It has to be a `while`: one removal is not always enough, as the last step shows. Each edge moves at most n times, so it is O(n) time and O(k) space for the counts. Checking every stretch instead would be O(n squared)."',
        belowLevel4:
          "The player moves `start` once per step, or restarts the window at `end` when it breaks, instead of shrinking until it is valid.",
        followUps: [
          {
            when: "The player moves `start` by one and carries on.",
            ask: '"After that one move, how many kinds are in the window at index 6? Is it valid?"',
          },
        ],
      },
      {
        id: "invariant",
        title: "Invariant and state",
        statement: "State the window invariant and the state that tracks it.",
        opening:
          '"Words arrive in a list. You want the longest run of consecutive words whose letters total at most 37 and which holds at most one word longer than 9 letters. What state do you keep, what is true of it after every step, and how do you add and remove a word?"',
        level4:
          '"Two numbers: the letters in the window and how many long words it holds. The invariant is that both describe exactly `words[start..end]`, and once the shrink loop ends both limits hold. Adding a word adds its length and adds one if it is long; removing does the reverse, always for `words[start]` before `start` moves. A single word of more than 37 letters empties the window, so `start` passes `end` and the length is 0. It is O(n) time and O(1) space. Recomputing the total from a slice each step would be correct but O(n) per step."',
        belowLevel4:
          "The player keeps the state but cannot say what it describes, or updates it with the wrong element when shrinking.",
      },
      {
        id: "answer-moment",
        title: "When to read the answer",
        statement:
          'Update the answer at the right moment: after shrinking for "longest", while shrinking for "shortest".',
        opening:
          '"A smoke sensor logs alarms. Find the shortest stretch with at least 13 alarms, and then the longest with at most 13. Where does each version update its answer, and why there?"',
        level4:
          '"For the longest, the shrink loop runs while there are more than 13 alarms, and I read the length after it, because only then is the window valid; it is the longest valid window that ends at `end`. For the shortest, the loop runs while there are at least 13, so the window is valid on entry and I read the length inside the loop before I move `start`. After that loop the window has 12 alarms and is invalid, so reading there would never see a valid window. If no stretch qualifies, the shortest answer stays `None`. Both are O(n). On ties I use a strict comparison to keep the earliest window."',
        belowLevel4:
          "The player updates the answer in the same place for both questions, or before the shrink loop for a longest window.",
      },
      {
        id: "linear-time",
        title: "Why O(n)",
        statement: "Explain O(n) by noting that each pointer moves forward at most n times.",
        opening:
          '"Your loop has a `while` inside a `for`. On 50,000 readings, how many times can the `while` body run in total, and why is the cost not 50,000 squared?"',
        level4:
          '"Each run of the body moves `start` forward by one, and `start` never moves back or passes `end` plus one, so it runs at most 50,000 times in the whole scan, not per turn. `end` also moves 50,000 times. Each move does O(1) work on the state, so the total is O(n), about 100,000 moves here. One turn can shrink a lot, but then later turns shrink less. Checking every stretch would test 50,000 times 50,001 over 2, about 1.25 billion stretches."',
        belowLevel4:
          "The player multiplies the two loops and says O(n squared), or says O(n) without the argument about total moves.",
      },
      {
        id: "negatives",
        title: "Negative numbers",
        statement: "Recognise when negative numbers break the shrink rule.",
        opening:
          '"Daily profits are `[7, -12, 5, 3]`. You want the longest stretch with a total of at most 3. Does the shrink rule give the right answer?"',
        level4:
          '"No. On the first day 7 is over 3, so the window drops the 7 for good. The whole list totals 3, so the answer is 4, but the window reports 3. With negative values, adding on the right can make the total smaller and removing on the left can make it larger, so a broken window is not always fixed by shrinking and a valid one can become invalid. For an exact target I would switch to prefix sums with a dictionary. Otherwise I fall back to checking every start, which is O(n squared), unless I know a better structure."',
        belowLevel4:
          "The player applies the window to any sum question without checking the signs, or cannot give an input where it fails.",
      },
    ],
  },

  drills: [
    {
      id: "playlist",
      type: "trace",
      title: "longest_mix over a radio log",
      subskills: ["grow-shrink", "invariant"],
      prompt: [
        "A radio station logs the artist of each song in the order played. `longest_mix(artists, k)` returns the length of the longest stretch of consecutive songs by at most `k` different artists. `counts` holds how many songs each artist has inside the window.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def longest_mix(artists, k):
            counts = {}
            start = 0
            best = 0
            for end, name in enumerate(artists):
                counts[name] = counts.get(name, 0) + 1
                while len(counts) > k:
                    gone = artists[start]
                    counts[gone] -= 1
                    if counts[gone] == 0:
                        del counts[gone]
                    start += 1
                best = max(best, end - start + 1)
            return best

        print(longest_mix(["ash", "bo", "ash", "cy", "cy", "bo", "cy"], 2))
      `,
      checkpoints: [
        {
          question:
            "What is `counts` when `end` is 3, the first time the `while` condition is tested?",
          answer: "`{'ash': 2, 'bo': 1, 'cy': 1}`: three artists, one too many.",
          check: {
            kind: "value",
            expr: "counts",
            expected: "{'ash': 2, 'bo': 1, 'cy': 1}",
            at: { line: 7, when: "end == 3", hit: 1 },
          },
        },
        {
          question:
            "When `end` is 3, what are `start` and `counts` once the window is valid again?",
          answer:
            "`start` is 2 and `counts` is `{'ash': 1, 'cy': 1}`. Dropping the first `ash` left three artists, so `bo` had to go too.",
          check: {
            kind: "value",
            expr: "(start, counts)",
            expected: "(2, {'ash': 1, 'cy': 1})",
            at: { line: 13, when: "end == 3" },
          },
        },
        {
          question: "What is `best` after each song?",
          answer: "1, 2, 3, 3, 3, 3 and 4.",
          check: {
            kind: "value",
            expr: "best",
            expected: "[1, 2, 3, 3, 3, 3, 4]",
            at: { line: 13, moment: "after", hit: "all" },
          },
        },
        {
          question: "How many times does `start += 1` run in the whole call?",
          answer: "3: twice at `end` 3 and once at `end` 5.",
          check: { kind: "runs", line: 12, expected: 3 },
        },
        {
          question: "What are `start` and `counts` when the function returns?",
          answer:
            "`start` is 3 and `counts` is `{'cy': 3, 'bo': 1}`: the window is `cy, cy, bo, cy`.",
          check: {
            kind: "value",
            expr: "(start, counts)",
            expected: "(3, {'cy': 3, 'bo': 1})",
            at: { line: 14 },
          },
        },
        {
          question: "What is printed?",
          answer: "`4`",
          check: { kind: "stdout", expected: "4\n" },
        },
      ],
    },
    {
      id: "dice",
      type: "trace",
      title: "shortest_triple over dice rolls",
      subskills: ["answer-moment", "invariant"],
      prompt: [
        "A board game asks for the shortest run of consecutive dice rolls in which some face comes up `k` times. `full` counts the faces that have reached `k` inside the window, so the window is valid while `full` is above 0. The function returns the first and last index of the shortest such run, the earliest on a tie, or `None`.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def shortest_triple(rolls, k):
            counts = {}
            full = 0
            start = 0
            best = None
            for end, face in enumerate(rolls):
                counts[face] = counts.get(face, 0) + 1
                if counts[face] == k:
                    full += 1
                while full > 0:
                    if best is None or end - start < best[1] - best[0]:
                        best = (start, end)
                    left = rolls[start]
                    if counts[left] == k:
                        full -= 1
                    counts[left] -= 1
                    start += 1
            return best

        print(shortest_triple([2, 5, 2, 4, 2, 5, 5, 1, 5], 3))
      `,
      checkpoints: [
        {
          question: "What are `end` and `best` just after `best` is first set?",
          answer: "4 and `(0, 4)`: the third 2 has arrived.",
          check: {
            kind: "value",
            expr: "(end, best)",
            expected: "(4, (0, 4))",
            at: { line: 12, moment: "after", hit: 1 },
          },
        },
        {
          question: "At `end` 4, what are `start` and `full` when the `while` loop stops?",
          answer: "`start` is 1 and `full` is 0: dropping the first 2 leaves two of them.",
          check: {
            kind: "value",
            expr: "(start, full)",
            expected: "(1, 0)",
            at: { line: 10, when: "end == 4", hit: "last" },
          },
        },
        {
          question: "How many times does line 12 run in the whole call?",
          answer:
            "2. At `end` 6 the window from 1 to 6 is valid but has 6 rolls, longer than the 5 already found, so only the window `(5, 8)` at the end replaces it.",
          check: { kind: "runs", line: 12, expected: 2 },
        },
        {
          question: "What is `counts` when the function returns?",
          answer:
            "`{2: 0, 5: 2, 4: 0, 1: 1}`. Counts that reach 0 are kept, which is harmless here because only `full` decides validity.",
          check: {
            kind: "value",
            expr: "counts",
            expected: "{2: 0, 5: 2, 4: 0, 1: 1}",
            at: { line: 18 },
          },
        },
        {
          question: "What is printed?",
          answer: "`(5, 8)`",
          check: { kind: "stdout", expected: "(5, 8)\n" },
        },
        {
          question: "Why is `best` updated inside the `while` loop and not after it?",
          answer:
            "The loop runs only while the window is valid and stops as soon as it is not. After the loop `full` is 0, so the window there never qualifies; the valid windows are only seen before each move of `start`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "if-not-while",
      type: "predict",
      title: "fewest_stalls with an if",
      subskills: ["grow-shrink"],
      prompt: [
        "A food market is a row of stalls, each selling one food. `fewest_stalls(stalls, need)` should return the length of the shortest stretch of neighbouring stalls that sells at least `need` different foods. The shrink step uses `if` where the pattern has `while`.",
        "Give the output without running the code.",
      ],
      program: py`
        def fewest_stalls(stalls, need):
            counts = {}
            start = 0
            best = None
            for end, food in enumerate(stalls):
                counts[food] = counts.get(food, 0) + 1
                if len(counts) >= need:
                    if best is None or end - start + 1 < best:
                        best = end - start + 1
                    gone = stalls[start]
                    counts[gone] -= 1
                    if counts[gone] == 0:
                        del counts[gone]
                    start += 1
            return best

        print(fewest_stalls(["fig", "nut", "jam", "fig"], 3))
        print(fewest_stalls(["tea", "tea", "pie", "tea", "pie", "soup", "pie", "bun"], 3))
      `,
      expected: { kind: "prints", stdout: "3\n6\n" },
      explanation: [
        "In the first call one removal per step is enough, because every food is different, so the `if` happens to give the right answer.",
        "In the second call the first valid window, at `soup`, runs from index 0 to 5. The `if` removes one `tea` and moves on, so the window only ever slides by one and never gets shorter than 6. The shortest stretch is 3 long, such as `tea, pie, soup` from index 3 to 5.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints `3` and `3`.",
          line: 7,
          replacement: "while len(counts) >= need:",
          expected: { kind: "prints", stdout: "3\n3\n" },
        },
      ],
    },
    {
      id: "read-too-soon",
      type: "predict",
      title: "Two answers read at the wrong moment",
      subskills: ["answer-moment"],
      prompt: [
        "`longest_cheap(prices, budget)` should return the length of the longest run of consecutive prices whose total is at most `budget`. `fewest_kinds(trees, need)` should return the length of the shortest stretch of a row of trees with at least `need` different kinds. Each reads its answer in the wrong place.",
        "Give the output without running the code.",
      ],
      program: py`
        def longest_cheap(prices, budget):
            start = 0
            total = 0
            best = 0
            for end, p in enumerate(prices):
                total += p
                best = max(best, end - start + 1)
                while total > budget:
                    total -= prices[start]
                    start += 1
            return best

        def fewest_kinds(trees, need):
            counts = {}
            start = 0
            best = None
            for end, tree in enumerate(trees):
                counts[tree] = counts.get(tree, 0) + 1
                while len(counts) >= need:
                    gone = trees[start]
                    counts[gone] -= 1
                    if counts[gone] == 0:
                        del counts[gone]
                    start += 1
                if len(counts) >= need:
                    if best is None or end - start + 1 < best:
                        best = end - start + 1
            return best

        print(longest_cheap([3, 1, 4, 1, 5, 9, 2], 6))
        print(fewest_kinds(["oak", "elm", "oak", "fir", "elm", "ash"], 3))
      `,
      expected: { kind: "prints", stdout: "4\nNone\n" },
      explanation: [
        "`longest_cheap` reads the length before the shrink loop, while the window may still be over budget. At index 4 the window `[1, 4, 1, 5]` totals 11, over the budget, and its length 4 is recorded before the shrink. The right answer is 3, for `[1, 4, 1]`.",
        "`fewest_kinds` shrinks until fewer than `need` kinds are left and only then checks for `need` kinds, which can never be true at that point. It returns `None`; the right answer is 3, for `elm, oak, fir`.",
      ],
    },
    {
      id: "slide-not-shrink",
      type: "predict",
      title: "longest_slide: right length, wrong window",
      subskills: ["grow-shrink", "invariant"],
      prompt: [
        "A crane lifts a run of consecutive crates from a row, up to `cap` tonnes in total. `longest_slide(loads, cap)` returns the length of the longest run it can lift, and the total of the window it ends with. The shrink step uses `if`.",
        "Give the output without running the code.",
      ],
      program: py`
        def longest_slide(loads, cap):
            start = 0
            total = 0
            best = 0
            for end, w in enumerate(loads):
                total += w
                if total > cap:
                    total -= loads[start]
                    start += 1
                best = max(best, end - start + 1)
            return best, total

        print(longest_slide([2, 3, 1, 8, 1, 2], 6))
      `,
      expected: { kind: "prints", stdout: "(3, 11)\n" },
      explanation: [
        "The length 3 is right: `[2, 3, 1]` totals 6. With `if`, a broken window loses one element as it gains one, so its length never drops. The length only grows on a step with no removal, and then the window is valid, so `best` is never set from a broken window.",
        "The window itself breaks the invariant. After the 8 arrives it is never valid again: it ends as `[8, 1, 2]`, totalling 11, over the cap of 6. Any answer that needs the window, its total or its position, is wrong.",
      ],
      followUps: [
        {
          question:
            "Change one line so that the window ends valid and the program prints `(3, 3)`.",
          line: 7,
          replacement: "while total > cap:",
          expected: { kind: "prints", stdout: "(3, 3)\n" },
        },
      ],
    },
    {
      id: "drifting-total",
      type: "trace",
      title: "Find the wrong line in longest_light",
      subskills: ["invariant"],
      prompt: [
        "A lift carries parcels from a conveyor, at most `cap` kilograms at a time. `longest_light(loads, cap)` should return the length of the longest run of consecutive parcels the lift can take. `total` is meant to hold the weight of the parcels from `start` to `end`. One line is wrong.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def longest_light(loads, cap):
            start = 0
            total = 0
            best = 0
            for end, w in enumerate(loads):
                total += w
                while total > cap:
                    total -= loads[end]
                    start += 1
                best = max(best, end - start + 1)
            return best

        print(longest_light([4, 1, 2, 7, 3, 1], 8))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`4`",
          check: { kind: "stdout", expected: "4\n" },
        },
        {
          question: "When `end` is 3, what are `start` and `total` once line 10 has run?",
          answer: "`start` is 1 and `total` is 7.",
          check: {
            kind: "value",
            expr: "(start, total)",
            expected: "(1, 7)",
            at: { line: 10, when: "end == 3", moment: "after" },
          },
        },
        {
          question:
            "When `end` is 3, once line 10 has run, what do the parcels from `start` to `end` really weigh?",
          answer: "10: `1 + 2 + 7`.",
          check: {
            kind: "value",
            expr: "sum(loads[start:end + 1])",
            expected: "10",
            at: { line: 10, when: "end == 3", moment: "after" },
          },
        },
        {
          question: "At which `end` does `total` first stop matching the window?",
          answer: "3, the first time the shrink loop runs.",
          check: {
            kind: "value",
            expr: "end",
            expected: "3",
            at: { line: 10, when: "total != sum(loads[start:end + 1])", hit: 1 },
          },
        },
        {
          question: "Which line is wrong, and what should it say?",
          answer:
            "Line 8. It takes away the parcel that just arrived, but the parcel leaving the window is the one at `start`: `total -= loads[start]`.",
          check: { kind: "judged" },
        },
        {
          question: "With line 8 fixed to subtract `loads[start]`, what does the call print?",
          answer: "`3`, for `[4, 1, 2]`, which weighs 7 kilograms. No run of four fits.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "count-the-moves",
      type: "trace",
      title: "A window and a brute force, counted",
      subskills: ["linear-time"],
      prompt: [
        "A hiker wants the longest run of consecutive days with at most `k` rainy days. `rain` holds the millimetres for each day, and a day is rainy when it is above 0. `window` uses the pattern; `brute` tries every first day.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def window(rain, k):
            start = 0
            wet = 0
            best = 0
            for end in range(len(rain)):
                if rain[end] > 0:
                    wet += 1
                while wet > k:
                    if rain[start] > 0:
                        wet -= 1
                    start += 1
                best = max(best, end - start + 1)
            return best


        def brute(rain, k):
            best = 0
            for i in range(len(rain)):
                wet = 0
                for j in range(i, len(rain)):
                    if rain[j] > 0:
                        wet += 1
                    if wet > k:
                        break
                    best = max(best, j - i + 1)
            return best


        june = [0, 3, 0, 0, 5, 1, 0, 2, 0, 0]
        dry = [0, 0, 0, 0, 0, 0, 0, 0]
        print(window(june, 1), brute(june, 1))
        print(window(dry, 1), brute(dry, 1))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`4 4`, then `8 8`.",
          check: { kind: "stdout", expected: "4 4\n8 8\n" },
        },
        {
          question: "In `window(june, 1)`, how many times does `start += 1` run?",
          answer: "6: `start` ends at index 6, just after the rainy day at 5.",
          check: { kind: "runs", line: 11, when: "len(rain) == 10", expected: 6 },
        },
        {
          question:
            "In one call of `window` on n days, what is the most times `start += 1` can run in total, and why?",
          answer:
            "n. Each run moves `start` forward by one and it never moves back. It can pass `end` by at most one, when `k` is 0 and the day at `end` is rainy, because an empty window always has at most `k` rainy days. So `start` ends at n or before.",
          check: { kind: "judged" },
        },
        {
          question: "In `brute(dry, 1)`, how many times does line 21 run?",
          answer: "36: 8 + 7 + ... + 1, because no day is rainy and the inner loop never breaks.",
          check: { kind: "runs", line: 21, when: "len(rain) == 8", expected: 36 },
        },
        {
          question: "In `brute(june, 1)`, how many times does line 21 run?",
          answer:
            "31. The `break` cuts some inner loops short, but each first day still rescans its days.",
          check: { kind: "runs", line: 21, when: "len(rain) == 10", expected: 31 },
        },
        {
          question:
            "Give the cost of each function in Big-O for n days, and the input that is worst for `brute`.",
          answer:
            "`window` is O(n): `end` and `start` each move at most n times, with O(1) work per move. `brute` is O(n squared): with no rain it runs its inner line n(n + 1) / 2 times.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "negative-readings",
      type: "predict",
      title: "A window over charge and drain",
      subskills: ["negatives"],
      prompt: [
        "A home battery logs its net drain each hour. A negative number means the solar panel charged it that hour. Both functions should return the length of the longest run of consecutive hours with a total drain of at most `cap`.",
        "Give the output without running the code.",
      ],
      program: py`
        def longest_window(changes, cap):
            start = 0
            total = 0
            best = 0
            for end, c in enumerate(changes):
                total += c
                while total > cap:
                    total -= changes[start]
                    start += 1
                best = max(best, end - start + 1)
            return best


        def longest_brute(changes, cap):
            best = 0
            for i in range(len(changes)):
                total = 0
                for j in range(i, len(changes)):
                    total += changes[j]
                    if total <= cap:
                        best = max(best, j - i + 1)
            return best


        hours = [5, -4, 3, 6, -7, 2]
        print(longest_window(hours, 4))
        print(longest_brute(hours, 4))
      `,
      expected: { kind: "prints", stdout: "2\n5\n" },
      explanation: [
        "The window drops the 5 at once and, when the 6 arrives, shrinks past the -4 that was holding the total down. It never sees a long stretch again and reports 2.",
        "Checking every start finds `[5, -4, 3, 6, -7]`, which totals 3, so 5 hours. With negative values a window can be fixed by growing it, and removing from the left can make it worse, so shrinking while broken is no longer safe.",
      ],
    },
    {
      id: "fuel-shrink",
      type: "implement",
      title: "The shrink loop of longest_route",
      subskills: ["grow-shrink", "invariant"],
      prompt: [
        "A courier drives a fixed route of legs in order, and `costs[i]` is the fuel for leg `i`, always above 0. With one tank of `fuel`, the courier can drive any run of consecutive legs whose costs total at most `fuel`.",
        "`longest_route(costs, fuel)` returns the most legs in such a run, or 0 if no single leg fits. The rest is written: add the shrink loop so that `used` is at most `fuel` when `best` is updated.",
      ],
      starter: py`
        def longest_route(costs, fuel):
            start = 0
            used = 0
            best = 0
            for end, c in enumerate(costs):
                used += c
                # shrink here
                best = max(best, end - start + 1)
            return best
      `,
      tests: [
        { call: "longest_route([3, 1, 2, 4, 1], 6)", expected: "3" },
        { call: "longest_route([2, 2, 2], 6)", expected: "3" },
        { call: "longest_route([4, 1, 1, 3, 1], 6)", expected: "4" },
        { call: "longest_route([9, 1, 1], 5)", expected: "2" },
        { call: "longest_route([9], 5)", expected: "0" },
        { call: "longest_route([], 5)", expected: "0" },
        { call: "longest_route([5, 1, 1, 1, 6, 1], 4)", expected: "3" },
      ],
      reference: py`
        def longest_route(costs, fuel):
            start = 0
            used = 0
            best = 0
            for end, c in enumerate(costs):
                used += c
                while used > fuel:
                    used -= costs[start]
                    start += 1
                best = max(best, end - start + 1)
            return best
      `,
      wrong: [
        {
          why: "Shrinks while `used >= fuel`, so a run that uses exactly the whole tank is thrown away.",
          code: py`
            def longest_route(costs, fuel):
                start = 0
                used = 0
                best = 0
                for end, c in enumerate(costs):
                    used += c
                    while used >= fuel:
                        used -= costs[start]
                        start += 1
                    best = max(best, end - start + 1)
                return best
          `,
        },
        {
          why: "Restarts the window at `end` when it breaks, so it loses the legs that would still fit after dropping only the first few.",
          code: py`
            def longest_route(costs, fuel):
                start = 0
                used = 0
                best = 0
                for end, c in enumerate(costs):
                    used += c
                    if used > fuel:
                        used = c
                        start = end
                    best = max(best, end - start + 1)
                return best
          `,
        },
        {
          why: "Takes away the leg that just arrived instead of the leg at `start`, so `used` stops matching the window.",
          code: py`
            def longest_route(costs, fuel):
                start = 0
                used = 0
                best = 0
                for end, c in enumerate(costs):
                    used += c
                    while used > fuel:
                        used -= costs[end]
                        start += 1
                    best = max(best, end - start + 1)
                return best
          `,
        },
      ],
    },
    {
      id: "loud-shrink",
      type: "implement",
      title: "The shrink loop of shortest_loud",
      subskills: ["answer-moment", "grow-shrink"],
      prompt: [
        "A noise monitor logs one sound level per minute. `shortest_loud(levels, limit, k)` returns `(first, last)`, the indices of the shortest run of consecutive minutes with at least `k` readings above `limit`, the earliest such run on a tie, or `None` if there is none. `k` is at least 1.",
        "The rest is written: add the loop that shrinks the window and keeps `best` up to date.",
      ],
      starter: py`
        def shortest_loud(levels, limit, k):
            start = 0
            loud = 0
            best = None
            for end, level in enumerate(levels):
                if level > limit:
                    loud += 1
                # shrink here, and record best
            return best
      `,
      tests: [
        { call: "shortest_loud([50, 80, 40, 90, 85, 30], 70, 2)", expected: "(3, 4)" },
        { call: "shortest_loud([75, 10, 72, 10, 71], 70, 2)", expected: "(0, 2)" },
        { call: "shortest_loud([10, 20], 70, 1)", expected: "None" },
        { call: "shortest_loud([10, 99, 20], 50, 1)", expected: "(1, 1)" },
        { call: "shortest_loud([90, 10, 10, 10, 95, 96], 50, 2)", expected: "(4, 5)" },
        { call: "shortest_loud([80, 10, 80, 80, 10, 80], 50, 3)", expected: "(0, 3)" },
        { call: "shortest_loud([], 50, 1)", expected: "None" },
      ],
      reference: py`
        def shortest_loud(levels, limit, k):
            start = 0
            loud = 0
            best = None
            for end, level in enumerate(levels):
                if level > limit:
                    loud += 1
                while loud >= k:
                    if best is None or end - start < best[1] - best[0]:
                        best = (start, end)
                    if levels[start] > limit:
                        loud -= 1
                    start += 1
            return best
      `,
      wrong: [
        {
          why: "Uses `if` instead of `while`, so the window slides by one and never gets shorter than the first valid one.",
          code: py`
            def shortest_loud(levels, limit, k):
                start = 0
                loud = 0
                best = None
                for end, level in enumerate(levels):
                    if level > limit:
                        loud += 1
                    if loud >= k:
                        if best is None or end - start < best[1] - best[0]:
                            best = (start, end)
                        if levels[start] > limit:
                            loud -= 1
                        start += 1
                return best
          `,
        },
        {
          why: "Records the answer after the shrink loop, when the window has just stopped being valid, so `best` is never set.",
          code: py`
            def shortest_loud(levels, limit, k):
                start = 0
                loud = 0
                best = None
                for end, level in enumerate(levels):
                    if level > limit:
                        loud += 1
                    while loud >= k:
                        if levels[start] > limit:
                            loud -= 1
                        start += 1
                    if loud >= k:
                        if best is None or end - start < best[1] - best[0]:
                            best = (start, end)
                return best
          `,
        },
        {
          why: "Compares with `<=`, so a later run of the same length replaces the earliest one.",
          code: py`
            def shortest_loud(levels, limit, k):
                start = 0
                loud = 0
                best = None
                for end, level in enumerate(levels):
                    if level > limit:
                        loud += 1
                    while loud >= k:
                        if best is None or end - start <= best[1] - best[0]:
                            best = (start, end)
                        if levels[start] > limit:
                            loud -= 1
                        start += 1
                return best
          `,
        },
        {
          why: "Takes one off `loud` for every minute that leaves, loud or not, so the window stops counting as valid too early.",
          code: py`
            def shortest_loud(levels, limit, k):
                start = 0
                loud = 0
                best = None
                for end, level in enumerate(levels):
                    if level > limit:
                        loud += 1
                    while loud >= k:
                        if best is None or end - start < best[1] - best[0]:
                            best = (start, end)
                        loud -= 1
                        start += 1
                return best
          `,
        },
      ],
    },
    {
      id: "name-the-window",
      type: "trigger",
      title: "Eight contiguous statements",
      subskills: ["grow-shrink", "negatives"],
      prompt: [
        "Each statement is shown without a label. Every one is about a contiguous stretch.",
        "Say whether it needs a variable-length window, a fixed-length window or prefix sums, and give the words that decided it.",
      ],
      statements: [
        {
          text: "A genetics lab wants the longest substring with no more than two kinds of base in a DNA read.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"Longest substring with" a limit on what the stretch holds: grow on the right, and shrink on the left while it holds three kinds.',
        },
        {
          text: "A support team wants the shortest subarray with at least three different error codes in a day's log.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"Shortest subarray with" a condition that stays true as the stretch grows: record the answer while shrinking.',
        },
        {
          text: "A cyclist will push the bike up at most k hills on a ride. Find the longest run of consecutive road segments that needs no more pushing than that.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"At most k" of something in a contiguous run is a budget the window spends as it grows and gets back as it shrinks.',
        },
        {
          text: "Parcels with positive weights pass on a belt, and a van takes a contiguous run of them, up to 900 kg. Find the longest run that fits.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"Contiguous" with a condition on the total, and every weight is positive, so dropping a parcel from the left always helps.',
        },
        {
          text: "For every 7 consecutive days of step counts, a fitness app works out the total and shows the highest one.",
          answer: "Fixed-length sliding window",
          subconcept: "dsa.array-patterns.fixed-length-sliding-window",
          why: '"Every 7 consecutive" fixes the width, so the window slides one step at a time and never shrinks, DSA-P3.2.',
        },
        {
          text: "Check whether any substring of length 6 in a password uses six different characters.",
          answer: "Fixed-length sliding window",
          subconcept: "dsa.array-patterns.fixed-length-sliding-window",
          why: '"Substring of length 6" is a fixed width; the state is a count of characters in the window, DSA-P3.2.',
        },
        {
          text: "A shop's daily balance changes can be negative. List the first and last day of every contiguous run of days whose changes add up to exactly 250.",
          answer: "Prefix sum with a hash map",
          subconcept: "dsa.prefix-sums.prefix-sum-with-a-hash-map",
          why: '"Contiguous" with negative numbers, and an exact total: shrinking from the left is no longer safe, so keep where each earlier prefix sum occurred in a dictionary, DSA-D9.1.',
        },
        {
          text: "A sales report is asked, thousands of times a day, for the sum of the elements between day i and day j of the year.",
          answer: "Prefix sums",
          subconcept: "dsa.array-patterns.prefix-sums",
          why: '"Sum of the elements between day i and day j", asked many times: build the prefix array once and answer each by subtraction, DSA-P3.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "input", type: "sequence" },
      { id: "state", type: "mapping" },
    ],
    programs: [
      {
        id: "longest-mix",
        code: py`
          def longest_mix(artists, k):
              counts = {}
              start = 0
              best = 0
              for end, name in enumerate(artists):
                  counts[name] = counts.get(name, 0) + 1
                  while len(counts) > k:
                      gone = artists[start]
                      counts[gone] -= 1
                      if counts[gone] == 0:
                          del counts[gone]
                      start += 1
                  best = max(best, end - start + 1)
              return best
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "artists",
                pointers: [
                  { name: "start", expr: "start" },
                  { name: "end", expr: "end" },
                ],
                range: { from: "start", to: "end" },
              },
            ],
            vars: [{ name: "best", expr: "best" }],
          },
          { type: "mapping", tables: [{ kind: "dict", expr: "counts" }] },
        ],
      },
      {
        id: "fewest-stalls",
        code: py`
          def fewest_stalls(stalls, need):
              counts = {}
              start = 0
              best = None
              for end, food in enumerate(stalls):
                  counts[food] = counts.get(food, 0) + 1
                  while len(counts) >= need:
                      if best is None or end - start + 1 < best:
                          best = end - start + 1
                      gone = stalls[start]
                      counts[gone] -= 1
                      if counts[gone] == 0:
                          del counts[gone]
                      start += 1
              return best
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "stalls",
                pointers: [
                  { name: "start", expr: "start" },
                  { name: "end", expr: "end" },
                ],
                range: { from: "start", to: "end" },
              },
            ],
            vars: [{ name: "best", expr: "best" }],
          },
          { type: "mapping", tables: [{ kind: "dict", expr: "counts" }] },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'Longest with at most 2: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"]',
        program: "longest-mix",
        call: 'longest_mix(["kim", "kim", "jo", "rae", "jo", "jo", "kim"], 2)',
        lines: "selected",
        steps: [
          {
            line: 6,
            caption: "Take `kim` at index 0: its count is 1, and the window holds 1 artist.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 0,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 0,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [["kim", 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "The window from 0 to 0 is valid, 1 long; `best` is 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 0,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 0,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [["kim", 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take `kim` at index 1: its count is 2, and the window still holds 1 artist.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 1,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 1,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [["kim", 2]],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "The window from 0 to 1 is valid, 2 long; `best` is 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 1,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 1,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [["kim", 2]],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take `jo` at index 2: its count is 1, and the window holds 2 artists.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 2,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["kim", 2],
                      ["jo", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "The window from 0 to 2 is valid, 3 long; `best` is 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 2,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["kim", 2],
                      ["jo", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take `rae` at index 3: the window now holds 3 artists, one too many.",
            ask: {
              kind: "choice",
              prompt: "Is the window still valid?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "len(counts) <= k",
                expected: "False",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 3,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["kim", 2],
                      ["jo", 1],
                      ["rae", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "`kim` at index 0 is leaving: its count drops to 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 3,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["kim", 1],
                      ["jo", 1],
                      ["rae", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption:
              "`start` moves to 1, but one `kim` is still inside, so the window still holds 3 artists.",
            ask: {
              kind: "choice",
              prompt: "Is one removal enough to make the window valid?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "len(counts) <= k",
                expected: "False",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 3,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["kim", 1],
                      ["jo", 1],
                      ["rae", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "`kim` at index 1 is leaving: its count drops to 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 3,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["kim", 0],
                      ["jo", 1],
                      ["rae", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "`kim` has no songs left in the window, so its key goes.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 3,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 1],
                      ["rae", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "`start` moves to 2, and the window is valid again.",
            ask: {
              kind: "value",
              prompt: "Where is `start` now?",
              answer: "2",
              check: {
                expr: "start",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 3,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 1],
                      ["rae", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "The window from 2 to 3 is valid, 2 long; `best` stays 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 3,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 1],
                      ["rae", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take `jo` at index 4: its count is 2, and the window holds 2 artists.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 2],
                      ["rae", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "The window from 2 to 4 is valid, 3 long; `best` stays 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 2],
                      ["rae", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take `jo` at index 5: its count is 3, and the window still holds 2 artists.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 5,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 3],
                      ["rae", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "The window from 2 to 5 is valid, 4 long; `best` becomes 4.",
            ask: {
              kind: "value",
              prompt: "What is `best` now?",
              answer: "4",
              check: {
                expr: "best",
                expected: "4",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 5,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 3],
                      ["rae", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take `kim` at index 6: the window now holds 3 artists, one too many.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 3],
                      ["rae", 1],
                      ["kim", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "`jo` at index 2 is leaving: its count drops to 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 2],
                      ["rae", 1],
                      ["kim", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "`start` moves to 3, but the window still holds 3 artists.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 3,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 2],
                      ["rae", 1],
                      ["kim", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "`rae` at index 3 is leaving: its count drops to 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 3,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 2],
                      ["rae", 0],
                      ["kim", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "`rae` has no songs left in the window, so its key goes.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 3,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 2],
                      ["kim", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "`start` moves to 4, and the window is valid again.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 4,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 4,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 2],
                      ["kim", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "The window from 4 to 6 is valid, 3 long; `best` stays 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "artists",
                    cells: ["kim", "kim", "jo", "rae", "jo", "jo", "kim"],
                    pointers: [
                      {
                        name: "start",
                        index: 4,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 4,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["jo", 2],
                      ["kim", 1],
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
        label: 'Shortest with 3 kinds: ["ham", "egg", "ham", "ham", "nut", "egg"]',
        program: "fewest-stalls",
        call: 'fewest_stalls(["ham", "egg", "ham", "ham", "nut", "egg"], 3)',
        lines: "selected",
        steps: [
          {
            line: 6,
            caption: "Take `ham` at index 0: the window sells 1 food.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 0,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 0,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [["ham", 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take `egg` at index 1: the window sells 2 foods.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 1,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 1,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 1],
                      ["egg", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take `ham` at index 2: the window sells 2 foods.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 2,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 2],
                      ["egg", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take `ham` at index 3: the window sells 2 foods.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 3,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 3],
                      ["egg", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take `nut` at index 4: the window now sells 3 foods, so it is valid.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 3],
                      ["egg", 1],
                      ["nut", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The window from 0 to 4 is valid and 5 long, so `best` becomes 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 3],
                      ["egg", 1],
                      ["nut", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "`ham` at index 0 is leaving: its count drops to 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 2],
                      ["egg", 1],
                      ["nut", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "`start` moves to 1; the window still sells 3 foods, so shrink again.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 2],
                      ["egg", 1],
                      ["nut", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The window from 1 to 4 is valid and 4 long, so `best` becomes 4.",
            ask: {
              kind: "value",
              prompt:
                "The window from 1 to 4 sells 3 foods. What does `best` hold after this step?",
              answer: "4",
              check: {
                expr: "best",
                expected: "4",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 2],
                      ["egg", 1],
                      ["nut", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "`egg` at index 1 is leaving: its count drops to 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 2],
                      ["egg", 0],
                      ["nut", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "No `egg` is left in the window, so its key goes.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 2],
                      ["nut", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "`start` moves to 2; only 2 foods are left, so the window waits for more.",
            ask: {
              kind: "choice",
              prompt: "`start` moves on by one. Does the window still sell 3 foods?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "len(counts) >= need",
                expected: "False",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 2],
                      ["nut", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Take `egg` at index 5: the window now sells 3 foods, so it is valid.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 5,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 2],
                      ["nut", 1],
                      ["egg", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption:
              "The window from 2 to 5 is 4 long, no shorter than `best`, so `best` stays; `ham` at index 2 leaves and its count drops to 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 5,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 1],
                      ["nut", 1],
                      ["egg", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "`start` moves to 3; the window still sells 3 foods, so shrink again.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 3,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 5,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 1],
                      ["nut", 1],
                      ["egg", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The window from 3 to 5 is valid and 3 long, so `best` becomes 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 3,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 5,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 1],
                      ["nut", 1],
                      ["egg", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "`ham` at index 3 is leaving: its count drops to 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 3,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 5,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["ham", 0],
                      ["nut", 1],
                      ["egg", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "No `ham` is left in the window, so its key goes.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 3,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 5,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["nut", 1],
                      ["egg", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "`start` moves to 4; only 2 foods are left, so the window waits for more.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "stalls",
                    cells: ["ham", "egg", "ham", "ham", "nut", "egg"],
                    pointers: [
                      {
                        name: "start",
                        index: 4,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                    range: {
                      from: 4,
                      to: 5,
                    },
                  },
                ],
                vars: [
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "counts",
                    entries: [
                      ["nut", 1],
                      ["egg", 1],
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

  problems: [
    {
      order: 1,
      number: 3,
      title: "Longest Substring Without Repeating Characters",
      url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Grow on the right and shrink on the left while a character repeats.",
    },
    {
      order: 2,
      number: 209,
      title: "Minimum Size Subarray Sum",
      url: "https://leetcode.com/problems/minimum-size-subarray-sum/",
      difficulty: "medium",
      lists: ["TI"],
      reason: "The shortest form, where the answer is updated while shrinking.",
    },
    {
      order: 3,
      number: 424,
      title: "Longest Repeating Character Replacement",
      url: "https://leetcode.com/problems/longest-repeating-character-replacement/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "A window whose validity depends on a count table and a budget of k.",
    },
  ],

  defence: [
    '"What does your window state hold, and what is true of it at the end of every turn of the outer loop?"',
    '"There is a loop inside a loop. Why is this O(n)?"',
    '"Where do you update the answer, and where would it go if the question asked for the shortest instead?"',
    '"The interviewer says the values can now be negative. What breaks, and what do you use instead?"',
  ],
} satisfies SubconceptInput;
