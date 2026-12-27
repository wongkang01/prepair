// DSA-P3.2 Fixed-Length Sliding Window: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.array-patterns.fixed-length-sliding-window",
  code: "DSA-P3.2",
  track: "dsa",
  tier: "platinum",
  subtier: 3,
  pattern: "Array Patterns",
  name: "Fixed-Length Sliding Window",
  summary:
    "Answer a question about every stretch of k neighbouring values by computing the first stretch once, then updating it with the one value that enters and the one that leaves, for O(n) in total.",
  buildsOn: [
    "dsa.arrays.frequency-counting",
    "dsa.efficiency.big-o-from-code-structure",
    "dsa.array-patterns.prefix-sums",
  ],
  followedBy: ["dsa.two-pointers-and-windows.variable-length-sliding-window"],

  triggers: ["contiguous", "subarray of size k", "every k consecutive", "substring of length k"],

  primer: {
    body: [
      {
        kind: "text",
        text: "A fixed-length window is a stretch of k neighbouring values that moves one step at a time. Two neighbouring windows share all but two values: one leaves on the left and one enters on the right. So compute the first window in full, then update it with those two values instead of starting again.",
      },
      {
        kind: "text",
        text: "Over the hourly visitor counts `[5, 9, 4, 7]` with k = 2, the totals are 14, 13 and 11. The second is 14 + 4 - 5: the 4 enters and the 5 leaves.",
      },
      {
        kind: "text",
        text: "The leaving value sits exactly k places behind the entering one. Count the windows of a tiny case by hand before you write the loop bounds, and decide what happens when k is longer than the input.",
      },
      {
        kind: "text",
        text: "The window's state is whatever the question reads: a running total, a count of values that pass a test, or a dictionary of counts when the question is about which values are inside. Each step changes the state by one value in and one value out.",
      },
      {
        kind: "text",
        text: "Sliding does the same small amount of work on every step, however long the window is.",
      },
    ],
    links: [
      {
        title: "Fixed Length Sliding Window",
        url: "https://www.hellointerview.com/learn/code/sliding-window/fixed-length",
      },
      {
        title: "Maximum Sum of Subarrays of Size K",
        url: "https://www.hellointerview.com/learn/code/sliding-window/maximum-sum-of-subarrays-of-size-k",
      },
      {
        title: "Max Points You Can Obtain From Cards",
        url: "https://www.hellointerview.com/learn/code/sliding-window/maximum-points-you-can-obtain-from-cards",
      },
      {
        title: "Max Sum of Distinct Subarrays Length k",
        url: "https://www.hellointerview.com/learn/code/sliding-window/maximum-sum-of-distinct-subarrays-with-length-k",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "first-then-slide",
        title: "First window, then slide",
        statement:
          "Compute the first window, then slide by adding the entering element and removing the leaving one.",
        opening:
          '"Slide a window of 4 over `[21, 3, 24, 6, 9, 2]` and say each total as you go. What do you compute once, and what changes on each step?"',
        level4:
          '"I add up the first four once: 21 + 3 + 24 + 6 is 54. Then each step adds the value that enters and takes away the one that leaves: 54 + 9 - 21 is 42, and 42 + 2 - 3 is 41. Three windows, because six values and a window of four leave three places to start. Each slide is O(1), so the pass is O(n) with O(1) extra space. If k were larger than the list there would be no window at all, so I check that before the first loop. A prefix array would also give each total in O(1), but it costs O(n) extra space that sliding does not need."',
        belowLevel4:
          "The player recomputes each window, or slides without first computing the full first window.",
      },
      {
        id: "indices",
        title: "Entering and leaving indices",
        statement: "Identify the entering and leaving indices without an off-by-one error.",
        opening:
          '"A window of length 6 has just moved so that index 20 entered. Which index left on that step, and where does the window now start?"',
        level4:
          '"The leaving index is 20 minus 6, which is 14, and the window now covers 15 to 20, six values. In general, with i entering, `i - k` leaves and the window starts at `i - k + 1`. I check it on a tiny case: k of 2 and i of 2 means index 0 leaves and the window is 1 to 2. Over n values there are n - k + 1 windows, so the slide loop runs from k to n - 1, n - k times. If n equals k there is one window and no slide. Getting `i - k + 1` as the leaving index is the usual bug: it removes a value that is still inside."',
        belowLevel4:
          "The player removes `nums[i - k + 1]`, or cannot say how many windows a list has.",
        followUps: [
          {
            when: "The player says index 15 leaves.",
            ask: '"Then which indices does the window hold now, and how many is that?"',
          },
        ],
      },
      {
        id: "window-state",
        title: "Number, set or counts",
        statement:
          "Keep window state in a number, a set or a count dictionary as the question requires.",
        opening:
          '"For every 5 consecutive orders, say whether some customer ordered twice. What state do you keep for the window, and why not a plain set?"',
        level4:
          '"A count dictionary from customer to how many of the five orders are theirs, plus a number for how many customers have more than one. When an order leaves, I lower that customer\'s count, and when it enters, I raise it. A set fails because when a customer leaves the window, the set cannot tell whether another order of theirs is still inside. A window has a repeat when the number of keys is less than 5, so if I read the number of keys, a count that falls to 0 must be deleted. Each slide is O(1), the pass is O(n), and the dictionary holds at most 5 keys. For a plain total a single number is enough."',
        belowLevel4:
          "The player uses a set when values can repeat, or keeps zero counts and then reads the number of keys.",
      },
      {
        id: "cost",
        title: "O(n) against O(n k)",
        statement: "Explain why sliding is O(n) and recomputing each window is O(n k).",
        opening:
          '"There are 40,000 readings and the window is 1,000 long. Roughly how many additions does recomputing every window take, against sliding?"',
        level4:
          '"There are 40,000 - 1,000 + 1 windows, 39,001 of them. Recomputing adds 1,000 values for each, about 39 million additions: O((n - k + 1) times k), which is O(n k) and becomes O(n squared) when k is about n over 2. Sliding adds the first 1,000 once and then does one addition and one subtraction per step, about 79,000 operations, O(n) whatever k is. The space is O(1) for a total, or O(k) for a count dictionary. When k is 1 or close to n the two are similar, because there are either tiny windows or very few of them."',
        belowLevel4:
          "The player says sliding is faster but cannot count the windows or the work per window.",
      },
    ],
  },

  drills: [
    {
      id: "busiest-stretch",
      type: "trace",
      title: "busiest on [3, 8, 2, 6, 9, 1, 7]",
      subskills: ["first-then-slide", "indices"],
      prompt: [
        "`busiest(visits, k)` returns where the first busiest stretch of k days starts, and its total.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def busiest(visits, k):
            total = 0
            for i in range(k):
                total += visits[i]
            best, best_start = total, 0
            for i in range(k, len(visits)):
                total += visits[i] - visits[i - k]
                if total > best:
                    best, best_start = total, i - k + 1
            return best_start, best

        print(busiest([3, 8, 2, 6, 9, 1, 7], 3))
      `,
      checkpoints: [
        {
          question: "What is `total` once the first loop has finished?",
          answer: "13, the first window `3 + 8 + 2`.",
          check: { kind: "value", expr: "total", expected: "13", at: { line: 5 } },
        },
        {
          question: "What is `total` after each slide, in order?",
          answer: "16, 17, 16 and 17.",
          check: {
            kind: "value",
            expr: "total",
            expected: "[16, 17, 16, 17]",
            at: { line: 7, moment: "after", hit: "all" },
          },
        },
        {
          question: "When `i` is 5, which index leaves the window, and which value is taken away?",
          answer: "Index 2, the value 2.",
          check: {
            kind: "value",
            expr: "(i - k, visits[i - k])",
            expected: "(2, 2)",
            at: { line: 7, when: "i == 5" },
          },
        },
        {
          question: "What is printed?",
          answer: "`(2, 17)`",
          check: { kind: "stdout", expected: "(2, 17)\n" },
        },
        {
          question: "How many times does line 7 run?",
          answer:
            "4: seven values and a window of 3 give five windows, and every window after the first is one slide.",
          check: { kind: "runs", line: 7, expected: 4 },
        },
        {
          question: "Line 8 is changed to `if total >= best:`. What is printed, and why?",
          answer:
            "`(4, 17)`. The window starting at 4 ties with the one at 2, and `>=` lets the later one replace it.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "how-many-windows",
      type: "predict",
      title: "How many windows fit",
      subskills: ["indices"],
      prompt: [
        "`count_windows(s, k)` counts the substrings of length k in `s`. `range(a)` with a negative `a` is empty, like `range(0)`.",
        "Give the output without running the code.",
      ],
      program: py`
        def count_windows(s, k):
            n = 0
            for start in range(len(s) - k + 1):
                n += 1
            return n

        print(count_windows("harbour", 3))
        print(count_windows("harbour", 7))
        print(count_windows("harbour", 9))
      `,
      expected: { kind: "prints", stdout: "5\n1\n0\n" },
      explanation: [
        '"harbour" has 7 letters. A window of 3 can start at 0, 1, 2, 3 or 4: the last start is 7 - 3.',
        "A window as long as the string fits once. A window longer than the string fits nowhere, and `range(-1)` is empty, so the count is 0 rather than an error.",
      ],
      followUps: [
        {
          question: "Change line 3 to the common off-by-one `range(len(s) - k)`. What is printed?",
          line: 3,
          replacement: "for start in range(len(s) - k):",
          expected: { kind: "prints", stdout: "4\n0\n0\n" },
        },
      ],
    },
    {
      id: "slide-counts",
      type: "implement",
      title: "slide(counts, leaving, entering)",
      subskills: ["window-state", "first-then-slide"],
      prompt: [
        "A fixed window over a list keeps `counts`, a dictionary from each value in the window to how many times it appears there. Only values inside the window are keys, so `len(counts)` is the number of different values in the window.",
        "Write `slide(counts, leaving, entering)`, which updates `counts` in place when the window moves one step: `leaving` drops out on the left and `entering` comes in on the right. It returns nothing.",
      ],
      starter: py`
        def slide(counts, leaving, entering):
            pass
      `,
      tests: [
        {
          setup: 'c = {"a": 2, "b": 1}\nslide(c, "b", "c")',
          call: "c",
          expected: '{"a": 2, "c": 1}',
        },
        {
          setup: 'c = {"a": 2, "b": 1}\nslide(c, "a", "b")',
          call: "c",
          expected: '{"a": 1, "b": 2}',
        },
        { setup: 'c = {"x": 1}\nslide(c, "x", "x")', call: "c", expected: '{"x": 1}' },
        {
          setup: 'c = {"x": 1, "y": 1}\nslide(c, "x", "z")',
          call: "len(c)",
          expected: "2",
        },
        { call: 'slide({"q": 1}, "q", "r")', expected: "None" },
      ],
      reference: py`
        def slide(counts, leaving, entering):
            counts[leaving] -= 1
            if counts[leaving] == 0:
                del counts[leaving]
            counts[entering] = counts.get(entering, 0) + 1
      `,
      alsoAccepted: [
        py`
          def slide(counts, leaving, entering):
              counts[entering] = counts.get(entering, 0) + 1
              if counts[leaving] == 1:
                  del counts[leaving]
              else:
                  counts[leaving] -= 1
        `,
      ],
      wrong: [
        {
          why: "Keeps a key whose count falls to 0, so `len(counts)` counts a value that has left the window.",
          code: py`
            def slide(counts, leaving, entering):
                counts[leaving] -= 1
                counts[entering] = counts.get(entering, 0) + 1
          `,
        },
        {
          why: "Adds to `counts[entering]` without a default, which raises `KeyError` for a value not yet in the window.",
          code: py`
            def slide(counts, leaving, entering):
                counts[leaving] -= 1
                if counts[leaving] == 0:
                    del counts[leaving]
                counts[entering] += 1
          `,
        },
        {
          why: "Swaps the two roles, raising the leaving value's count and lowering the entering one's.",
          code: py`
            def slide(counts, leaving, entering):
                counts[entering] = counts.get(entering, 0) - 1
                if counts[entering] == 0:
                    del counts[entering]
                counts[leaving] = counts.get(leaving, 0) + 1
          `,
        },
        {
          why: "Builds and returns a new dictionary instead of changing `counts` in place.",
          code: py`
            def slide(counts, leaving, entering):
                new = dict(counts)
                new[leaving] -= 1
                if new[leaving] == 0:
                    del new[leaving]
                new[entering] = new.get(entering, 0) + 1
                return new
          `,
        },
      ],
    },
    {
      id: "wrong-leaver",
      type: "predict",
      title: "Removing the wrong value",
      subskills: ["indices"],
      prompt: [
        "`window_totals(nums, k)` is meant to return the total of every window of k values, in order.",
        "Give the output without running the code.",
      ],
      program: py`
        def window_totals(nums, k):
            total = 0
            for i in range(k):
                total += nums[i]
            out = [total]
            for i in range(k, len(nums)):
                total += nums[i] - nums[i - k + 1]
                out.append(total)
            return out

        print(window_totals([5, 1, 4, 2, 8], 2))
      `,
      expected: { kind: "prints", stdout: "[6, 9, 7, 13]\n" },
      explanation: [
        "The first total, 6, is right. From then on line 7 takes away `nums[i - k + 1]`, which is still inside the new window, instead of `nums[i - k]`, which has just left.",
        "At `i` = 2 it computes 6 + 4 - 1 instead of 6 + 4 - 5, and every later total builds on the error.",
      ],
      followUps: [
        {
          question: "Change line 7 so that the totals are right.",
          line: 7,
          replacement: "total += nums[i] - nums[i - k]",
          expected: { kind: "prints", stdout: "[6, 5, 6, 10]\n" },
        },
      ],
    },
    {
      id: "fresh-windows",
      type: "trace",
      title: "Windows with no repeated artist",
      subskills: ["window-state", "indices"],
      prompt: [
        "A radio station wants every 3 songs in a row to be by different artists. `fresh_windows(artists, k)` counts the windows of k songs with no repeat. `dupes` is how many extra copies the window holds: two songs by one artist count as one extra copy.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def fresh_windows(artists, k):
            counts = {}
            dupes = 0
            fresh = 0
            for i in range(len(artists)):
                if i >= k:
                    old = artists[i - k]
                    counts[old] -= 1
                    if counts[old] >= 1:
                        dupes -= 1
                new = artists[i]
                if counts.get(new, 0) >= 1:
                    dupes += 1
                counts[new] = counts.get(new, 0) + 1
                if i >= k - 1 and dupes == 0:
                    fresh += 1
            return fresh

        print(fresh_windows(["ada", "bo", "ada", "cy", "bo", "dee", "cy"], 3))
      `,
      checkpoints: [
        {
          question:
            "What are `counts` and `dupes` when the first full window is checked on line 15?",
          answer: '`{"ada": 2, "bo": 1}` and 1: the window holds two songs by ada.',
          check: {
            kind: "value",
            expr: "(counts, dupes)",
            expected: '({"ada": 2, "bo": 1}, 1)',
            at: { line: 15, when: "i == 2" },
          },
        },
        {
          question:
            "When `i` is 4, which artist leaves, and does line 10 run? Give the artist, then yes or no.",
          answer:
            "bo, the song at index 1. Its count falls from 1 to 0, so line 10 does not run and `dupes` stays 0.",
          check: {
            kind: "value",
            expr: "(old, counts[old] >= 1)",
            expected: '("bo", False)',
            accept: ["('bo', 0)"],
            at: { line: 9, when: "i == 4" },
          },
        },
        {
          question: "What is `dupes` when line 15 runs, for each `i` from 0 to 6?",
          answer: "0, 0, 1, 0, 0, 0 and 0.",
          check: {
            kind: "value",
            expr: "dupes",
            expected: "[0, 0, 1, 0, 0, 0, 0]",
            at: { line: 15, hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`4`: every window after the first has three different artists.",
          check: { kind: "stdout", expected: "4\n" },
        },
        {
          question: "What is `counts` when the function returns?",
          answer:
            '`{"ada": 0, "bo": 1, "cy": 1, "dee": 1}`: ada left the window and kept a key with count 0.',
          check: {
            kind: "value",
            expr: "counts",
            expected: '{"ada": 0, "bo": 1, "cy": 1, "dee": 1}',
            at: { line: 17 },
          },
        },
        {
          question:
            "A key whose count drops to 0 in `counts` is never deleted. Why is the answer still right, and when would it be wrong?",
          answer:
            "The answer reads `dupes`, not the number of keys, and a count of 0 adds no extra copies. It would be wrong if the window were judged by `len(counts) == k`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "set-forgets",
      type: "predict",
      title: "A set as the window state",
      subskills: ["window-state"],
      prompt: [
        "This version keeps the window as a set and counts the windows of k songs with no repeated artist. `discard` removes a value from a set if it is there.",
        "Give the output without running the code.",
      ],
      program: py`
        def fresh_set(artists, k):
            window = set(artists[:k])
            fresh = 1 if len(window) == k else 0
            for i in range(k, len(artists)):
                window.discard(artists[i - k])
                window.add(artists[i])
                if len(window) == k:
                    fresh += 1
            return fresh

        print(fresh_set(["kai", "kai", "lu", "mo"], 3))
      `,
      expected: { kind: "prints", stdout: "0\n" },
      explanation: [
        'The first window holds kai twice, so the set is `{"kai", "lu"}` and the window is not counted.',
        "When the first kai leaves, `discard` removes kai from the set although the second kai is still inside. The window `kai, lu, mo` then looks like two artists, and the right answer, 1, is missed. A count per artist knows that one kai is left.",
      ],
      followUps: [
        {
          question:
            'Change line 11 to call it on `["kai", "lu", "mo", "kai"]` instead. What is printed?',
          line: 11,
          replacement: 'print(fresh_set(["kai", "lu", "mo", "kai"], 3))',
          expected: { kind: "prints", stdout: "2\n" },
        },
      ],
    },
    {
      id: "recompute-or-slide",
      type: "trace",
      title: "Additions for ten values and k of 4",
      subskills: ["cost"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def recompute(nums, k):
            out = []
            for start in range(len(nums) - k + 1):
                total = 0
                for j in range(start, start + k):
                    total += nums[j]
                out.append(total)
            return out

        def slide(nums, k):
            total = 0
            for j in range(k):
                total += nums[j]
            out = [total]
            for i in range(k, len(nums)):
                total += nums[i] - nums[i - k]
                out.append(total)
            return out

        data = [6, 1, 9, 4, 4, 7, 2, 8, 3, 5]
        print(recompute(data, 4) == slide(data, 4))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`True`",
          check: { kind: "stdout", expected: "True\n" },
        },
        {
          question: "How many times does line 6 run?",
          answer: "28: 7 windows, 4 additions each.",
          check: { kind: "runs", line: 6, expected: 28 },
        },
        {
          question: "How many times does line 13 run?",
          answer: "4, once for each value of the first window.",
          check: { kind: "runs", line: 13, expected: 4 },
        },
        {
          question: "How many times does line 16 run?",
          answer:
            "6, one slide for each window after the first: 10 steps of work in all, against 28.",
          check: { kind: "runs", line: 16, expected: 6 },
        },
        {
          question:
            "Give the work of each function for n values and a window of k, in Big-O, and say when the gap is largest.",
          answer:
            "`recompute` does k additions for each of n - k + 1 windows, O(n k). `slide` does k, then one step per window, O(n). The gap is largest when k is about n / 2, where `recompute` is O(n squared).",
          check: { kind: "judged" },
        },
        {
          question: "For which values of k do the two functions do about the same work?",
          answer:
            "When k is 1, each window is one value, and when k is close to n, there are only a few windows to compute.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "trim-the-ends",
      type: "trace",
      title: "Cut k tracks from the ends",
      subskills: ["indices", "first-then-slide"],
      prompt: [
        "A DJ must cut exactly k tracks from a mix, each one from the start or the end. The tracks left over always form one unbroken middle stretch of `len(mix) - k` tracks, so the most minutes cut is the total minus the smallest middle stretch.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def most_cut(mix, k):
            keep = len(mix) - k
            total = sum(mix)
            window = sum(mix[:keep])
            smallest = window
            for i in range(keep, len(mix)):
                window += mix[i] - mix[i - keep]
                if window < smallest:
                    smallest = window
            return total - smallest

        print(most_cut([5, 2, 7, 1, 3, 8, 6], 3))
      `,
      checkpoints: [
        {
          question: "What are `keep` and the first value of `window`?",
          answer: "4, and 5 + 2 + 7 + 1 = 15.",
          check: {
            kind: "value",
            expr: "(keep, window)",
            expected: "(4, 15)",
            at: { line: 5 },
          },
        },
        {
          question: "What is `window` after each slide?",
          answer: "13, 19 and 18.",
          check: {
            kind: "value",
            expr: "window",
            expected: "[13, 19, 18]",
            at: { line: 7, moment: "after", hit: "all" },
          },
        },
        {
          question: "When `i` is 6, which index leaves the window?",
          answer: "Index 2: `i - keep`, the window length, not `i - k`, the number of cuts.",
          check: {
            kind: "value",
            expr: "i - keep",
            expected: "2",
            at: { line: 7, when: "i == 6" },
          },
        },
        {
          question: "What is printed?",
          answer: "`19`: the total is 32 and the smallest middle stretch is 13.",
          check: { kind: "stdout", expected: "19\n" },
        },
        {
          question: "Which tracks does the returned answer cut from the ends?",
          answer:
            "The first track, 5, and the last two, 8 and 6. The middle stretch kept is 2, 7, 1 and 3.",
          check: { kind: "judged" },
        },
        {
          question: "Line 7 is changed to take away `mix[i - k]`. What goes wrong?",
          answer:
            "It removes a value that is still inside the window, so every window after the first has the wrong total, as with any leaving index that is not the window length behind the entering one.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "shouty-windows",
      type: "implement",
      title: "shouty_windows(text, k, m)",
      subskills: ["first-then-slide", "indices", "cost"],
      prompt: [
        "A forum flags a post when some stretch of k characters holds at least m capital letters. `ch.isupper()` is `True` when `ch` is a capital letter.",
        "Write `shouty_windows(text, k, m)`, which returns how many substrings of length k have at least m capital letters. Count the first window once, then slide one character at a time, for O(n) in all. If k is longer than `text`, there are no windows.",
      ],
      starter: py`
        def shouty_windows(text, k, m):
            pass
      `,
      tests: [
        { call: 'shouty_windows("aBCdEf", 3, 2)', expected: "3" },
        { call: 'shouty_windows("abc", 4, 1)', expected: "0" },
        { call: 'shouty_windows("ABCD", 4, 4)', expected: "1" },
        { call: 'shouty_windows("aAaA", 1, 1)', expected: "2" },
        { call: 'shouty_windows("HeLLo", 2, 1)', expected: "4" },
        { call: 'shouty_windows("xYZw", 2, 2)', expected: "1" },
      ],
      reference: py`
        def shouty_windows(text, k, m):
            if k > len(text):
                return 0
            loud = 0
            for i in range(k):
                if text[i].isupper():
                    loud += 1
            found = 1 if loud >= m else 0
            for i in range(k, len(text)):
                if text[i].isupper():
                    loud += 1
                if text[i - k].isupper():
                    loud -= 1
                if loud >= m:
                    found += 1
            return found
      `,
      wrong: [
        {
          why: "Never checks the first window, so a text exactly k long is never counted.",
          code: py`
            def shouty_windows(text, k, m):
                if k > len(text):
                    return 0
                loud = 0
                for i in range(k):
                    if text[i].isupper():
                        loud += 1
                found = 0
                for i in range(k, len(text)):
                    if text[i].isupper():
                        loud += 1
                    if text[i - k].isupper():
                        loud -= 1
                    if loud >= m:
                        found += 1
                return found
          `,
        },
        {
          why: "Takes away the character at `i - k + 1`, which is still inside the window.",
          code: py`
            def shouty_windows(text, k, m):
                if k > len(text):
                    return 0
                loud = 0
                for i in range(k):
                    if text[i].isupper():
                        loud += 1
                found = 1 if loud >= m else 0
                for i in range(k, len(text)):
                    if text[i].isupper():
                        loud += 1
                    if text[i - k + 1].isupper():
                        loud -= 1
                    if loud >= m:
                        found += 1
                return found
          `,
        },
        {
          why: "Builds the first window without checking that k fits, so a short text raises `IndexError`.",
          code: py`
            def shouty_windows(text, k, m):
                loud = 0
                for i in range(k):
                    if text[i].isupper():
                        loud += 1
                found = 1 if loud >= m else 0
                for i in range(k, len(text)):
                    if text[i].isupper():
                        loud += 1
                    if text[i - k].isupper():
                        loud -= 1
                    if loud >= m:
                        found += 1
                return found
          `,
        },
        {
          why: "Counts only windows with more than m capitals, with `>` where the task says at least.",
          code: py`
            def shouty_windows(text, k, m):
                if k > len(text):
                    return 0
                loud = 0
                for i in range(k):
                    if text[i].isupper():
                        loud += 1
                found = 1 if loud > m else 0
                for i in range(k, len(text)):
                    if text[i].isupper():
                        loud += 1
                    if text[i - k].isupper():
                        loud -= 1
                    if loud > m:
                        found += 1
                return found
          `,
        },
      ],
    },
    {
      id: "fixed-or-variable",
      type: "trigger",
      title: "Eight unlabelled statements",
      subskills: ["window-state", "first-then-slide"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it. For a window, say whether its length is fixed.",
      ],
      statements: [
        {
          text: "A sensor logs one reading a minute. Flag every contiguous block of 10 readings in which the sensor went over its limit at least 3 times.",
          answer: "Fixed-length sliding window",
          subconcept: "dsa.array-patterns.fixed-length-sliding-window",
          why: '"Contiguous" with a block length that never changes: a fixed window whose state is a count of readings over the limit.',
        },
        {
          text: "A quiz app shows questions k at a time from a long list. Count how many subarrays of size k hold no repeated topic.",
          answer: "Fixed-length sliding window",
          subconcept: "dsa.array-patterns.fixed-length-sliding-window",
          why: '"Subarrays of size k": the length is given, so the window slides with a count dictionary as its state.',
        },
        {
          text: "A duty rota is fair if every 7 consecutive days have at least two different people on duty. Check a year of it.",
          answer: "Fixed-length sliding window",
          subconcept: "dsa.array-patterns.fixed-length-sliding-window",
          why: '"Every 7 consecutive" days is a window of fixed length moved one day at a time.',
        },
        {
          text: "In a DNA read, count each substring of length 8 that holds at least three Gs.",
          answer: "Fixed-length sliding window",
          subconcept: "dsa.array-patterns.fixed-length-sliding-window",
          why: '"Substring of length 8" fixes the window; the state is the number of Gs inside it.',
        },
        {
          text: "Find the longest substring with at most two different letters in a line of text.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"Longest substring with" a condition: the length is what is asked for, so the window grows and shrinks, DSA-D1.2.',
        },
        {
          text: "Order sizes are all positive. Find the shortest subarray with a total of at least 100.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"Shortest subarray with" a total: no length is given, so the window shrinks while it still meets the target, DSA-D1.2.',
        },
        {
          text: "A year of daily sales is fixed. Analysts send many range queries of the form 'total from day a to day b'.",
          answer: "Prefix sums",
          subconcept: "dsa.array-patterns.prefix-sums",
          why: '"Many range queries" with ranges of any length: build a prefix array once, DSA-P3.1.',
        },
        {
          text: "A profit and loss list holds negative numbers. Count the contiguous runs that add up to exactly zero.",
          answer: "Prefix sum with a hash map",
          subconcept: "dsa.prefix-sums.prefix-sum-with-a-hash-map",
          why: '"Contiguous" with negative numbers and an exact total: no window length is given and a window cannot shrink safely, so count matching prefix sums, DSA-D9.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "items", type: "sequence" },
      { id: "counts", type: "mapping" },
    ],
    programs: [
      {
        id: "most-kinds",
        code: py`
          def most_kinds(items, k):
              counts = {}
              for i in range(k):
                  counts[items[i]] = counts.get(items[i], 0) + 1
              most = len(counts)
              for i in range(k, len(items)):
                  out = items[i - k]
                  counts[out] -= 1
                  if counts[out] == 0:
                      del counts[out]
                  counts[items[i]] = counts.get(items[i], 0) + 1
                  most = max(most, len(counts))
              return most
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "items",
                pointers: [
                  { name: "leaving", expr: "i - k if i >= k else None" },
                  { name: "entering", expr: "i" },
                ],
                range: { from: "i - k + 1 if i >= k else 0", to: "i" },
              },
            ],
            vars: [{ name: "most", expr: "most" }],
          },
          { type: "mapping", tables: [{ kind: "dict", expr: "counts" }] },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'items = ["oak", "ash", "oak", "elm", "ash", "elm"], k = 3',
        program: "most-kinds",
        call: 'most_kinds(["oak", "ash", "oak", "elm", "ash", "elm"], 3)',
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start with an empty count table.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Build the first window one item at a time: index 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Count oak: 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
                        index: 0,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 0,
                    },
                    highlight: [0],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [["oak", 1]],
                    highlight: ["oak"],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Index 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                    entries: [["oak", 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Count ash: 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
                        index: 1,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 1,
                    },
                    highlight: [1],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      ["oak", 1],
                      ["ash", 1],
                    ],
                    highlight: ["ash"],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Index 2, the last item of the first window.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["oak", 1],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "oak again: its count becomes 2.",
            ask: {
              kind: "value",
              prompt: "What is the count of oak now?",
              answer: "2",
              check: {
                expr: "counts['oak']",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 2,
                    },
                    highlight: [2],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      ["oak", 2],
                      ["ash", 1],
                    ],
                    highlight: ["oak"],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "The first window is complete.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["oak", 2],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "The first window holds two kinds, so `most` starts at 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["oak", 2],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Slide: index 3 enters and index 0 leaves.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 0,
                      },
                      {
                        name: "entering",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 3,
                    },
                    highlight: [0, 3],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      ["oak", 2],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The leaving item is oak, at index 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 0,
                      },
                      {
                        name: "entering",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 3,
                    },
                    highlight: [0],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      ["oak", 2],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Lower oak's count to 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 0,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["oak", 1],
                      ["ash", 1],
                    ],
                    highlight: ["oak"],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "counts[out] == 0",
              value: false,
            },
            caption: "Another oak is still inside, so its key stays.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 0,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["oak", 1],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Count the entering elm: 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 0,
                      },
                      {
                        name: "entering",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 3,
                    },
                    highlight: [3],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      ["oak", 1],
                      ["ash", 1],
                      ["elm", 1],
                    ],
                    highlight: ["elm"],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Three kinds now, so `most` becomes 3.",
            ask: {
              kind: "value",
              prompt: "How many different kinds are in the window now?",
              answer: "3",
              check: {
                expr: "len(counts)",
                expected: "3",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 0,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["oak", 1],
                      ["ash", 1],
                      ["elm", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Slide: index 4 enters and index 1 leaves.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 4,
                    },
                    highlight: [1, 4],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      ["oak", 1],
                      ["ash", 1],
                      ["elm", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The leaving item is ash, at index 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 4,
                    },
                    highlight: [1],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      ["oak", 1],
                      ["ash", 1],
                      ["elm", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Lower ash's count to 0.",
            ask: {
              kind: "choice",
              prompt: "Will ash's key be deleted?",
              options: ["Yes", "No"],
              answer: "Yes",
              check: {
                expr: "counts[out] == 0",
                expected: "True",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["oak", 1],
                      ["ash", 0],
                      ["elm", 1],
                    ],
                    highlight: ["ash"],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "counts[out] == 0",
              value: true,
            },
            caption: "The count is 0: no ash is left inside.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["oak", 1],
                      ["ash", 0],
                      ["elm", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Delete ash, so the table holds only what is inside the window.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["oak", 1],
                      ["elm", 1],
                    ],
                    highlight: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "The entering ash, at index 4, comes back as a new key with count 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 4,
                    },
                    highlight: [4],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      ["oak", 1],
                      ["elm", 1],
                      ["ash", 1],
                    ],
                    highlight: ["ash"],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Still three kinds, so `most` stays 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["oak", 1],
                      ["elm", 1],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Slide: index 5 enters and index 2 leaves.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
                        index: 5,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 5,
                    },
                    highlight: [2, 5],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      ["oak", 1],
                      ["elm", 1],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The leaving item is oak, at index 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
                        index: 5,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 5,
                    },
                    highlight: [2],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      ["oak", 1],
                      ["elm", 1],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Lower oak's count to 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["oak", 0],
                      ["elm", 1],
                      ["ash", 1],
                    ],
                    highlight: ["oak"],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "counts[out] == 0",
              value: true,
            },
            caption: "The count is 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["oak", 0],
                      ["elm", 1],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Delete oak.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["elm", 1],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Count the entering elm: 2.",
            ask: {
              kind: "value",
              prompt: "What is the count of elm now?",
              answer: "2",
              check: {
                expr: "counts['elm']",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
                        index: 5,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 5,
                    },
                    highlight: [5],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      ["elm", 2],
                      ["ash", 1],
                    ],
                    highlight: ["elm"],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Two kinds in this window, so `most` stays 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["elm", 2],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "No items are left to enter.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["elm", 2],
                      ["ash", 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Return 3.",
            returns: 3,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: ["oak", "ash", "oak", "elm", "ash", "elm"],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      ["elm", 2],
                      ["ash", 1],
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
        label: "items = [2, 2, 2, 5, 2], k = 2",
        program: "most-kinds",
        call: "most_kinds([2, 2, 2, 5, 2], 2)",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start with an empty count table.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Build the first window: index 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                    entries: [],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Count 2: 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
                        index: 0,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 0,
                    },
                    highlight: [0],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [[2, 1]],
                    highlight: [2],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Index 1, the last item of the first window.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                    entries: [[2, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Another 2: its count becomes 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
                        index: 1,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 1,
                    },
                    highlight: [1],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [[2, 2]],
                    highlight: [2],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "The first window is complete.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                    entries: [[2, 2]],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "The first window holds one kind, so `most` starts at 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: null,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                    entries: [[2, 2]],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Slide: index 2 enters and index 0 leaves.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 0,
                      },
                      {
                        name: "entering",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 2,
                    },
                    highlight: [0, 2],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [[2, 2]],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The leaving item is a 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 0,
                      },
                      {
                        name: "entering",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 2,
                    },
                    highlight: [0],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [[2, 2]],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Lower the count of 2 to 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 0,
                      },
                      {
                        name: "entering",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 2,
                    },
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [[2, 1]],
                    highlight: [2],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "counts[out] == 0",
              value: false,
            },
            caption: "Another 2 is still inside, so the key stays.",
            ask: {
              kind: "choice",
              prompt: "Is the key 2 deleted?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "counts[out] == 0",
                expected: "False",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 0,
                      },
                      {
                        name: "entering",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 2,
                    },
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [[2, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "The entering 2 raises its count back to 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 0,
                      },
                      {
                        name: "entering",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 2,
                    },
                    highlight: [2],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [[2, 2]],
                    highlight: [2],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Still one kind.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 0,
                      },
                      {
                        name: "entering",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 2,
                    },
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [[2, 2]],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Slide: index 3 enters and index 1 leaves.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 3,
                    },
                    highlight: [1, 3],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [[2, 2]],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The leaving item is a 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 3,
                    },
                    highlight: [1],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [[2, 2]],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Lower the count of 2 to 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                    entries: [[2, 1]],
                    highlight: [2],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "counts[out] == 0",
              value: false,
            },
            caption: "The count is not 0, so the key stays.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                    entries: [[2, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Count the entering 5: 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 3,
                    },
                    highlight: [3],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [
                      [2, 1],
                      [5, 1],
                    ],
                    highlight: [5],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Two kinds now, so `most` becomes 2.",
            ask: {
              kind: "value",
              prompt: "What is `most` now?",
              answer: "2",
              check: {
                expr: "most",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 1,
                      },
                      {
                        name: "entering",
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
                    name: "most",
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
                      [2, 1],
                      [5, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Slide: index 4 enters and index 2 leaves.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 4,
                    },
                    highlight: [2, 4],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      [2, 1],
                      [5, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The leaving item is a 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 4,
                    },
                    highlight: [2],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      [2, 1],
                      [5, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Lower the count of 2 to 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      [2, 0],
                      [5, 1],
                    ],
                    highlight: [2],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "counts[out] == 0",
              value: true,
            },
            caption: "The count is 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      [2, 0],
                      [5, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Delete the key 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                    entries: [[5, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "The entering 2 comes back as a new key with count 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 4,
                    },
                    highlight: [4],
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      [5, 1],
                      [2, 1],
                    ],
                    highlight: [2],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Two kinds, so `most` stays 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      [5, 1],
                      [2, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "No items are left to enter.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      [5, 1],
                      [2, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Return 2.",
            returns: 2,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "items",
                    cells: [2, 2, 2, 5, 2],
                    pointers: [
                      {
                        name: "leaving",
                        index: 2,
                      },
                      {
                        name: "entering",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "most",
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
                      [5, 1],
                      [2, 1],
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
      number: 643,
      title: "Maximum Average Subarray I",
      url: "https://leetcode.com/problems/maximum-average-subarray-i/",
      difficulty: "easy",
      lists: [],
      reason: "Slide a window of size k by adding one element and removing one.",
    },
    {
      order: 2,
      number: 567,
      title: "Permutation in String",
      url: "https://leetcode.com/problems/permutation-in-string/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "A fixed window whose state is a count table, which mixes in frequency counting.",
    },
  ],

  defence: [
    '"Why do you compute the first window on its own before the slide loop?"',
    '"What is the time and space cost, and what would recomputing each window cost?"',
    '"What does your code do when k is longer than the input, and when k equals its length?"',
    '"The window must now report how many different values it holds. What state do you keep, and what happens when a count reaches zero?"',
  ],
} satisfies SubconceptInput;
