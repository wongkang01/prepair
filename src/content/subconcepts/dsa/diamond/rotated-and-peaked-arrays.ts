// DSA-D5.1 Binary Search Beyond a Sorted Array.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.binary-search.rotated-and-peaked-arrays",
  code: "DSA-D5.1",
  track: "dsa",
  tier: "diamond",
  subtier: 2,
  pattern: "Binary Search",
  name: "Binary Search Beyond a Sorted Array",
  summary:
    "Binary search a sorted list that has been rotated, by finding the sorted half at each step, and binary search a range of possible answers, with a yes/no check in place of a comparison.",
  buildsOn: [
    "dsa.searching-and-sorting.binary-search-basics",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: [],

  triggers: [
    "rotated sorted array",
    "sorted but shifted",
    "minimum speed such that",
    "smallest capacity that",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A sorted list that was rotated, such as `[40, 55, 70, 5, 20]`, is two sorted runs. Cut it at any `mid` and at least one side is a single run. Comparing `nums[mid]` with one end of the range says which side.",
      },
      {
        kind: "text",
        text: "A sorted side has its smallest value at one end and its largest at the other, so two comparisons say whether the target could be inside. If it could, search there; if not, search the other side.",
      },
      {
        kind: "text",
        text: "Where the second run starts is a boundary. Ask of each index whether its value is at most the last value: no along the first run, yes along the second. The first-true search from Binary Search Basics finds it.",
      },
      {
        kind: "text",
        text: 'Some questions hide the sorted range. For "the lowest oven temperature at which a loaf bakes within 40 minutes", the test "does this temperature work?" is no below the answer and yes from it upward. Binary search the temperatures with that test in place of a comparison, starting `lo` at a value that might be the answer and `hi` at one that surely works.',
      },
      {
        kind: "text",
        text: "Write the test as its own function. If it reads n items and the range holds R candidates, the search costs O(n log R).",
      },
    ],
    links: [
      {
        title: "Search in Rotated Sorted Array",
        url: "https://www.hellointerview.com/learn/code/binary-search/search-in-rotated-sorted-array",
      },
      {
        title: "Apple Harvest (Koko Eating Bananas)",
        url: "https://www.hellointerview.com/learn/code/binary-search/apple-harvest",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "sorted-half",
        title: "Which half is sorted",
        statement: "Decide which half is sorted by comparing `mid` with one end.",
        opening:
          '"A sorted list was rotated and now reads `[306, 318, 327, 104, 119, 152, 187]`. With `lo` at 0 and `hi` at 6, which half is sorted, and which single comparison told you?"',
        level4:
          '"`mid` is 3 and holds 104. `nums[lo]` is 306, which is more than 104, so the break lies between `lo` and `mid`, and the right half, 104 up to 187, is sorted. Had `nums[lo]` been at most `nums[mid]`, the left half would be the sorted one. I use `<=` because when `lo` equals `mid` the left half is one value, and one value is sorted. Each turn still halves the range, so the search stays O(log n) with O(1) space. Comparing with `nums[hi]` works too, as long as I use the same end all the way through."',
        belowLevel4:
          "The player compares `nums[mid]` with the target before knowing which half is sorted, or writes `<` and breaks on a two-value range.",
        followUps: [
          {
            when: "The player writes `nums[lo] < nums[mid]`.",
            ask: '"Take `lo` and `mid` both at index 0 of `[93, 1]`, looking for 1. Which half does your comparison call sorted, and where does the search go next?"',
          },
        ],
      },
      {
        id: "target-in-half",
        title: "Is the target inside",
        statement: "Decide whether the target lies inside the sorted half.",
        opening:
          '"In `[641, 702, 115, 236, 384, 517]`, `lo` is 0, `mid` is 2 and `hi` is 5, and you are looking for 590. Which part do you keep?"',
        level4:
          '"`nums[lo]` is 641, more than `nums[mid]`, so the right part, 115 up to 517, is sorted. 590 is above 517, so it cannot be there, and I keep `lo` to `mid - 1`, the part with the break. I test the sorted side because only there do its two ends bound every value in it. The ends need care: on the left the test is `nums[lo] <= x < nums[mid]`, on the right `nums[mid] < x <= nums[hi]`, because `mid` itself has already been compared. Each turn is O(1), so the search is O(log n), against O(n) for a scan."',
        belowLevel4:
          "The player tests the target against the half that holds the break, or gets the ends of the range test wrong so that a target equal to `nums[lo]` or `nums[hi]` is lost.",
      },
      {
        id: "rotation-point",
        title: "Rotation point",
        statement: "Find the rotation point as a first-true boundary.",
        opening:
          '"A log of booking ids was sorted and then rotated: `[880, 940, 155, 410]`. Which yes/no test do you search on to find where the smallest id sits, and what does your search return if the log was never rotated?"',
        level4:
          '"I ask of each index whether its value is at most the last value, 410. That is no for 880 and 940 and yes for 155 and 410, so it flips once, and the first yes, index 2, is where the second run starts. `hi` starts at the last index, because the last value always passes. If the log was never rotated, every value passes and the search returns 0. Testing against the first value instead fails there: nothing is smaller than the first value, so there is no yes to find and the search ends at the far end instead of at 0. It is O(log n) with no extra space."',
        belowLevel4:
          "The player finds the smallest value with a scan, or writes a search that works on a rotated list but returns a wrong index for one that was never rotated.",
      },
      {
        id: "answer-range",
        title: "Search over answers",
        statement:
          "Recognise that an answer lies in a numeric range and that feasibility flips exactly once across it.",
        opening:
          '"A supermarket wants the fewest checkout tills so that no shopper waits more than 11 minutes. Can you binary search, and over what?"',
        level4:
          '"Yes, over the number of tills. The answer lies between 1 and the number of shoppers, since one till each means nobody waits. The test is: with t tills, does every shopper wait at most 11 minutes? An extra till never makes a wait longer, so the test is no up to some t and yes from there on, and I want the first yes. If one till already works, the answer is 1. The test replays the queue with a min-heap of when each till is next free, which is O(n log t) for n shoppers. The search runs about log n tests, so it is O(n log squared n), against O(n squared log n) for trying every t. If the test could go yes, no, yes, I would have to scan instead."',
        belowLevel4:
          "The player looks for a sorted list to search, and does not see that the candidates themselves are the sorted range, or never asks whether the test flips only once.",
        followUps: [
          {
            when: "The player says there is no sorted list, so binary search does not apply.",
            ask: '"Write the test\'s answer for 1, 2, 3 and 4 tills. What shape does that row of answers have?"',
          },
        ],
      },
      {
        id: "feasibility-check",
        title: "Check and range ends",
        statement:
          "Write the feasibility check as a separate O(n) function, and choose the two ends of the range.",
        opening:
          '"From ropes of lengths 43, 59 and 47 you need at least 12 pieces, all the same whole-number length. What is the longest such length? Give your check and the two ends of your range."',
        level4:
          '"The check takes a length L and counts pieces: 43 // L + 59 // L + 47 // L, and says yes when that is at least 12. It reads each rope once, so it is O(n). Longer pieces give fewer of them, so the check is yes for short lengths and no from some length on, and I want the last yes. I search from 1 to 59, the longest rope, since no piece can be longer. Length 11 gives 3 + 5 + 4 = 12 pieces and length 12 gives 3 + 4 + 3 = 10, so the answer is 11. If even length 1 failed there would be no answer, so I check that first."',
        belowLevel4:
          "The player writes the check inline in the loop, or picks range ends by feel, such as an average, without saying why the top end is sure to work.",
      },
      {
        id: "n-log-r",
        title: "O(n log R)",
        statement: "Give O(n log R) for a search over a range of size R.",
        opening:
          '"Your check reads 50,000 items, and the answer lies between 1 and 1,000,000. Roughly how many item reads does the binary search make, and how many could trying every candidate make?"',
        level4:
          '"A million candidates halve to one in about 20 probes, since 2 to the power 20 is just over a million. Each probe runs the check once and reads 50,000 items, so about 1,000,000 reads: O(n log R). Trying every candidate could take 1,000,000 checks, which is 50,000,000,000 reads: O(n R). The log is of the range, not of n, so a wide range costs little. If the check had to sort the items first, each probe would cost O(n log n) instead, unless I sort once before the search."',
        belowLevel4:
          "The player says O(log n), mixing up the size of the input with the size of the range, or leaves out the cost of the check.",
      },
    ],
  },

  drills: [
    {
      id: "ring-buffer",
      type: "trace",
      title: "A ring buffer put back in order",
      subskills: ["rotation-point"],
      prompt: [
        "A ring buffer keeps the last eight sequence numbers. Once full, it overwrites the oldest slot, so its list is sorted but shifted. `in_order` returns the numbers oldest first.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def in_order(slots):
            last = slots[-1]
            lo, hi = 0, len(slots) - 1
            while lo < hi:
                mid = (lo + hi) // 2
                if slots[mid] <= last:
                    hi = mid
                else:
                    lo = mid + 1
            return slots[lo:] + slots[:lo]

        print(in_order([31, 34, 38, 41, 12, 17, 23, 26]))
      `,
      checkpoints: [
        {
          question: "Give `(lo, mid, hi)` each time line 6 is reached.",
          answer: "`(0, 3, 7)`, then `(4, 5, 7)`, then `(4, 4, 5)`.",
          check: {
            kind: "value",
            expr: "(lo, mid, hi)",
            expected: "[(0, 3, 7), (4, 5, 7), (4, 4, 5)]",
            at: { line: 6, hit: "all" },
          },
        },
        {
          question:
            "What does the test `slots[mid] <= last` give each time line 6 is reached, in order?",
          answer: "`False`, then `True`, then `True`.",
          check: {
            kind: "value",
            expr: "slots[mid] <= last",
            expected: "[False, True, True]",
            at: { line: 6, hit: "all" },
          },
        },
        {
          question: "What is `lo` when the loop ends?",
          answer: "4, the index of 12, where the second run starts.",
          check: { kind: "value", expr: "lo", expected: "4", at: { line: 10 } },
        },
        {
          question: "What is printed?",
          answer: "`[12, 17, 23, 26, 31, 34, 38, 41]`",
          check: { kind: "stdout", expected: "[12, 17, 23, 26, 31, 34, 38, 41]\n" },
        },
        {
          question: "Why does `hi` start at `len(slots) - 1` and not at `len(slots)`?",
          answer:
            "The last slot always passes the test, because it is compared with itself. So the first yes is never past the end, and the last index is a safe top for the range.",
          check: { kind: "judged" },
        },
        {
          question:
            "Before the buffer first filled, its list was `[12, 17, 23, 26]`. How many turns would the loop make, and what would `lo` be?",
          answer:
            "Two turns, `(0, 1, 3)` and `(0, 0, 1)`, both passing the test, and `lo` ends at 0: every slot is at most the last, so the oldest is at the front.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "bus-route",
      type: "trace",
      title: "has_stop on a circular route",
      subskills: ["sorted-half", "target-in-half"],
      prompt: [
        "A circular bus route lists its stop numbers from wherever the bus is now, so the list is a sorted list rotated. `has_stop` says whether a stop is on the route, and records which half it judged sorted on each turn.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def has_stop(route, stop):
            lo, hi = 0, len(route) - 1
            halves = []
            while lo <= hi:
                mid = (lo + hi) // 2
                if route[mid] == stop:
                    return True, halves
                if route[lo] <= route[mid]:
                    halves.append("left")
                    if route[lo] <= stop < route[mid]:
                        hi = mid - 1
                    else:
                        lo = mid + 1
                else:
                    halves.append("right")
                    if route[mid] < stop <= route[hi]:
                        lo = mid + 1
                    else:
                        hi = mid - 1
            return False, halves

        route = [70, 78, 85, 4, 11, 19, 26, 33, 41]
        print(has_stop(route, 85))
        print(has_stop(route, 30))
      `,
      checkpoints: [
        {
          question: "For stop 85, give `(lo, mid, hi)` each time line 6 is reached.",
          answer: "`(0, 4, 8)`, then `(0, 1, 3)`, then `(2, 2, 3)`.",
          check: {
            kind: "value",
            expr: "(lo, mid, hi)",
            expected: "[(0, 4, 8), (0, 1, 3), (2, 2, 3)]",
            at: { line: 6, when: "stop == 85", hit: "all" },
          },
        },
        {
          question: "On the first turn for 85, which half is judged sorted: left or right?",
          answer:
            "The right half, because `route[0]` is 70 and `route[4]` is 11, so the break is on the left. 85 is not between 11 and 41, so it can only be in the left part.",
          check: {
            kind: "value",
            expr: "halves",
            expected: "['right']",
            accept: ["'right'", "'right half'"],
            at: { line: 6, when: "stop == 85", hit: 2 },
          },
        },
        {
          question: "For stop 30, give `(lo, mid, hi)` each time line 6 is reached.",
          answer: "`(0, 4, 8)`, `(5, 6, 8)`, `(7, 7, 8)` and `(8, 8, 8)`.",
          check: {
            kind: "value",
            expr: "(lo, mid, hi)",
            expected: "[(0, 4, 8), (5, 6, 8), (7, 7, 8), (8, 8, 8)]",
            at: { line: 6, when: "stop == 30", hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`(True, ['right', 'left'])`, then `(False, ['right', 'left', 'left', 'left'])`.",
          check: {
            kind: "stdout",
            expected: "(True, ['right', 'left'])\n(False, ['right', 'left', 'left', 'left'])\n",
          },
        },
        {
          question:
            "On the second turn for 30, the search drops indices 5 and 6 without comparing 30 with `route[5]` for equality. Why is that safe?",
          answer:
            "`route[5..6]` is the sorted run 19, 26, so every value in it lies between 19 and 26. 30 is above 26, so none of them can be 30.",
          check: { kind: "judged" },
        },
        {
          question:
            "On the last two turns for 30, `lo` equals `mid`. Why is that half judged sorted, and is that right?",
          answer:
            "`route[lo] <= route[mid]` compares a value with itself, so it is true. That is right: a half of one value is sorted, and the range test on it then rules that value out.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "strict-compare",
      type: "predict",
      title: "on_ring with < in the half test",
      subskills: ["sorted-half"],
      prompt: [
        "`on_ring` says whether `x` is in a rotated sorted list. One comparison differs from the usual version.",
        "Give the output without running the code.",
      ],
      program: py`
        def on_ring(ring, x):
            lo, hi = 0, len(ring) - 1
            while lo <= hi:
                mid = (lo + hi) // 2
                if ring[mid] == x:
                    return True
                if ring[lo] < ring[mid]:
                    if ring[lo] <= x < ring[mid]:
                        hi = mid - 1
                    else:
                        lo = mid + 1
                else:
                    if ring[mid] < x <= ring[hi]:
                        lo = mid + 1
                    else:
                        hi = mid - 1
            return False

        print(on_ring([44, 3, 9, 16, 28], 16))
        print(on_ring([44, 3, 9, 16, 28], 44))
        print(on_ring([44, 3, 9, 16, 28], 3))
      `,
      expected: { kind: "prints", stdout: "True\nTrue\nFalse\n" },
      explanation: [
        "All three calls start with `mid` at 2. `ring[0]` is 44 and `ring[2]` is 9, so the right half, 9 to 28, is sorted. 16 lies in it and is found next. 44 and 3 do not, so `hi` becomes 1.",
        "With `lo` 0 and `hi` 1, `mid` is 0. 44 is found there. For 3, `44 < 44` is false, so the code takes the right half as sorted, but the range 0..1 holds the break. 3 is not between 44 and 3, so `hi` moves to -1 and the search gives up on a value that is there.",
        "With `<=`, a half of one value counts as sorted, and the search moves `lo` to 1 and finds 3.",
      ],
      followUps: [
        {
          question: "Change one line so that all three calls print `True`.",
          line: 7,
          replacement: "if ring[lo] <= ring[mid]:",
          expected: { kind: "prints", stdout: "True\nTrue\nTrue\n" },
        },
      ],
    },
    {
      id: "dial-turns",
      type: "predict",
      title: "Counting turns against the first value",
      subskills: ["rotation-point", "sorted-half"],
      prompt: [
        "A dial's numbers are stored in sorted order, then turned. `turns` should return how many places the list was rotated: the index where the second run starts, or 0 if the dial was never turned.",
        "Give the output without running the code.",
      ],
      program: py`
        def turns(dial):
            lo, hi = 0, len(dial)
            while lo < hi:
                mid = (lo + hi) // 2
                if dial[mid] < dial[0]:
                    hi = mid
                else:
                    lo = mid + 1
            return lo

        print(turns([14, 19, 25, 3, 8]))
        print(turns([3, 8, 14, 19, 25]))
      `,
      expected: { kind: "prints", stdout: "3\n5\n" },
      explanation: [
        "On the turned dial, the test `dial[mid] < dial[0]` is false for 14, 19 and 25 and true for 3 and 8, so the first true is index 3.",
        "On a dial that was never turned, no value is smaller than the first, so the test is false everywhere and the boundary is one past the end: 5, where 0 was wanted.",
        "Comparing with the last value avoids this, because the last value always passes, so an unturned list gives 0.",
      ],
      followUps: [
        {
          question:
            "Change one line so that the second call prints `0` and the first still prints `3`.",
          line: 5,
          replacement: "if dial[mid] <= dial[-1]:",
          expected: { kind: "prints", stdout: "3\n0\n" },
        },
      ],
    },
    {
      id: "keep-left",
      type: "implement",
      title: "keep_left(ring, lo, mid, hi, x)",
      subskills: ["sorted-half", "target-in-half"],
      prompt: [
        "A search over a rotated sorted list of distinct locker numbers has just compared `ring[mid]` with `x` and found they differ. `lo` and `hi` are inclusive.",
        "Write `keep_left(ring, lo, mid, hi, x)`, which returns `True` when the search should go on in `lo..mid - 1` and `False` when it should go on in `mid + 1..hi`. It does O(1) work.",
      ],
      starter: py`
        def keep_left(ring, lo, mid, hi, x):
            pass
      `,
      tests: [
        { call: "keep_left([50, 62, 75, 3, 18, 27, 39], 0, 3, 6, 62)", expected: "True" },
        { call: "keep_left([50, 62, 75, 3, 18, 27, 39], 0, 3, 6, 27)", expected: "False" },
        { call: "keep_left([50, 62, 75, 3, 18, 27, 39], 0, 3, 6, 39)", expected: "False" },
        { call: "keep_left([50, 62, 75, 3, 18, 27, 39], 0, 3, 6, 50)", expected: "True" },
        { call: "keep_left([12, 20, 31, 46, 5, 8], 0, 2, 5, 12)", expected: "True" },
        { call: "keep_left([12, 20, 31, 46, 5, 8], 0, 2, 5, 46)", expected: "False" },
        { call: "keep_left([12, 20, 31, 46, 5, 8], 0, 0, 1, 20)", expected: "False" },
        { call: "keep_left([46, 5], 0, 0, 1, 5)", expected: "False" },
        { call: "keep_left([2, 4, 6, 8, 10], 0, 2, 4, 4)", expected: "True" },
        { call: "keep_left([2, 4, 6, 8, 10], 0, 2, 4, 9)", expected: "False" },
      ],
      reference: py`
        def keep_left(ring, lo, mid, hi, x):
            if ring[lo] <= ring[mid]:
                return ring[lo] <= x < ring[mid]
            return not (ring[mid] < x <= ring[hi])
      `,
      alsoAccepted: [
        py`
          def keep_left(ring, lo, mid, hi, x):
              if ring[mid] <= ring[hi]:
                  return not (ring[mid] < x <= ring[hi])
              return ring[lo] <= x < ring[mid]
        `,
      ],
      wrong: [
        {
          why: "Uses `<` in the half test, so a half of one value is not judged sorted and the search turns the wrong way on a two-value range.",
          code: py`
            def keep_left(ring, lo, mid, hi, x):
                if ring[lo] < ring[mid]:
                    return ring[lo] <= x < ring[mid]
                return not (ring[mid] < x <= ring[hi])
          `,
        },
        {
          why: "Treats the list as fully sorted and compares only with `ring[mid]`, so it goes the wrong way whenever the break is in play.",
          code: py`
            def keep_left(ring, lo, mid, hi, x):
                return x < ring[mid]
          `,
        },
        {
          why: "Leaves out `x == ring[lo]` from the left range, so a target at the left end is sent right and lost.",
          code: py`
            def keep_left(ring, lo, mid, hi, x):
                if ring[lo] <= ring[mid]:
                    return ring[lo] < x < ring[mid]
                return not (ring[mid] < x <= ring[hi])
          `,
        },
        {
          why: "Leaves out `x == ring[hi]` from the right range, so a target at the right end is sent left and lost.",
          code: py`
            def keep_left(ring, lo, mid, hi, x):
                if ring[lo] <= ring[mid]:
                    return ring[lo] <= x < ring[mid]
                return not (ring[mid] < x < ring[hi])
          `,
        },
      ],
    },
    {
      id: "poster-presses",
      type: "trace",
      title: "fewest_minutes for three presses",
      subskills: ["answer-range", "feasibility-check"],
      prompt: [
        "A print shop has three presses. Press `i` makes one poster every `rates[i]` minutes, and all three run at once. `fewest_minutes` finds the fewest whole minutes in which they make at least `needed` posters.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def posters_by(minutes, rates):
            total = 0
            for r in rates:
                total += minutes // r
            return total

        def fewest_minutes(rates, needed):
            lo, hi = 1, min(rates) * needed
            while lo < hi:
                mid = (lo + hi) // 2
                made = posters_by(mid, rates)
                if made >= needed:
                    hi = mid
                else:
                    lo = mid + 1
            return lo

        print(fewest_minutes([3, 5, 4], 9))
      `,
      checkpoints: [
        {
          question: "What is `hi` before the first turn?",
          answer:
            "27. The fastest press alone makes a poster every 3 minutes, so in 3 times 9 = 27 minutes it makes all 9 by itself.",
          check: { kind: "value", expr: "hi", expected: "27", at: { line: 9, hit: 1 } },
        },
        {
          question: "Give `(lo, mid, hi)` each time line 12 is reached.",
          answer: "`(1, 14, 27)`, `(1, 7, 14)`, `(8, 11, 14)`, `(12, 13, 14)` and `(12, 12, 13)`.",
          check: {
            kind: "value",
            expr: "(lo, mid, hi)",
            expected: "[(1, 14, 27), (1, 7, 14), (8, 11, 14), (12, 13, 14), (12, 12, 13)]",
            at: { line: 12, hit: "all" },
          },
        },
        {
          question: "Give `made` each time line 12 is reached, in order.",
          answer: "9, 4, 7, 9 and 9.",
          check: {
            kind: "value",
            expr: "made",
            expected: "[9, 4, 7, 9, 9]",
            at: { line: 12, hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`12`",
          check: { kind: "stdout", expected: "12\n" },
        },
        {
          question: "How many times does line 4 run in the whole program?",
          answer: "15: five probes, each reading all three presses.",
          check: { kind: "runs", line: 4, expected: 15 },
        },
        {
          question:
            "Why may the search throw away every minute count below 8 after the probe at 7 fails?",
          answer:
            "`posters_by` never falls as the minutes grow, so if 7 minutes are not enough, no smaller number is. The test is no up to the answer and yes from it on, and it flips only once.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "van-ceiling",
      type: "predict",
      title: "A van search with the average as its top",
      subskills: ["feasibility-check"],
      prompt: [
        "Parcels leave the depot in a fixed order, and a van takes them in that order until the next one would go over its capacity. `smallest_van` looks for the smallest capacity that moves every parcel in at most `trips` trips.",
        "Give the output without running the code.",
      ],
      program: py`
        def trips_at(cap, parcels):
            trips, load = 1, 0
            for p in parcels:
                if load + p > cap:
                    trips += 1
                    load = 0
                load += p
            return trips

        def smallest_van(parcels, trips):
            lo, hi = max(parcels), sum(parcels) // trips
            while lo < hi:
                mid = (lo + hi) // 2
                if trips_at(mid, parcels) <= trips:
                    hi = mid
                else:
                    lo = mid + 1
            return lo

        parcels = [4, 7, 2, 6, 5]
        cap = smallest_van(parcels, 2)
        print(cap)
        print(trips_at(cap, parcels))
      `,
      expected: { kind: "prints", stdout: "12\n3\n" },
      explanation: [
        "The range is 7 to 12, the total of 24 split evenly over two trips. Every probe in it fails, so `lo` climbs to 12, and the loop stops there without ever testing 12.",
        "12 is not enough: 4 and 7 make 11, the 2 would make 13, so a second trip starts; 2 and 6 make 8, the 5 would make 13, so a third trip starts.",
        "The average is a lower bound on the answer, not an upper one, because parcels cannot be split. The top of the range must be a value that surely works, such as the total.",
      ],
      followUps: [
        {
          question: "Change one line so that the search finds a capacity that works.",
          line: 11,
          replacement: "lo, hi = max(parcels), sum(parcels)",
          expected: { kind: "prints", stdout: "13\n2\n" },
        },
      ],
    },
    {
      id: "quota-probes",
      type: "trace",
      title: "Probes against a scan over quotas",
      subskills: ["n-log-r"],
      prompt: [
        "A file server wants the lowest storage quota, in whole gigabytes, at which at most `k` users are over it. `lowest_quota` binary searches the quotas from 0 to the largest usage; `lowest_quota_scan` tries them in turn from 0.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def over(quota, usage):
            count = 0
            for u in usage:
                if u > quota:
                    count += 1
            return count

        def lowest_quota(usage, k):
            lo, hi = 0, max(usage)
            while lo < hi:
                mid = (lo + hi) // 2
                if over(mid, usage) <= k:
                    hi = mid
                else:
                    lo = mid + 1
            return lo

        def lowest_quota_scan(usage, k):
            q = 0
            while over(q, usage) > k:
                q += 1
            return q

        usage = [37, 12, 58, 23, 64, 9]
        print(lowest_quota(usage, 2))
        print(lowest_quota_scan(usage, 2))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`37`, twice.",
          check: { kind: "stdout", expected: "37\n37\n" },
        },
        {
          question: "How many times does the binary search call `over`, at line 12?",
          answer: "6: the range 0 to 64 holds 65 quotas, and each probe about halves it.",
          check: { kind: "runs", line: 12, expected: 6 },
        },
        {
          question: "How many times does line 4 run inside calls made by `lowest_quota`?",
          answer: "36: six probes, each reading all six users.",
          check: { kind: "runs", line: 4, when: "'lowest_quota' in call_stack()", expected: 36 },
        },
        {
          question: "How many times does line 4 run inside calls made by `lowest_quota_scan`?",
          answer: "228: the scan tries quotas 0 to 37, which is 38 calls of six reads each.",
          check: {
            kind: "runs",
            line: 4,
            when: "'lowest_quota_scan' in call_stack()",
            expected: 228,
          },
        },
        {
          question:
            "For n users and quotas from 0 to R, give the cost of each search in Big-O, and say where each factor comes from.",
          answer:
            "The binary search makes about log R probes, each an O(n) check, so O(n log R). The scan may try every quota up to R, so O(n R). The log applies to the range of answers, not to n.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "sensor-spacing",
      type: "trace",
      title: "The widest spacing for three sensors",
      subskills: ["answer-range", "feasibility-check"],
      prompt: [
        "Sensors may go only at the sorted positions in `spots`. `widest_gap` finds the largest whole gap such that `k` sensors can be placed with every two at least that far apart.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def can_space(spots, k, gap):
            placed = 1
            last = spots[0]
            for s in spots[1:]:
                if s - last >= gap:
                    placed += 1
                    last = s
            return placed >= k

        def widest_gap(spots, k):
            lo, hi = 1, spots[-1] - spots[0] + 1
            while lo < hi:
                mid = (lo + hi) // 2
                if can_space(spots, k, mid):
                    lo = mid + 1
                else:
                    hi = mid
            return lo - 1

        spots = [2, 5, 9, 15, 16, 22]
        print([can_space(spots, 3, g) for g in range(1, 11)])
        print(widest_gap(spots, 3))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[True, True, True, True, True, True, True, False, False, False]`, then `7`.",
          check: {
            kind: "stdout",
            expected: "[True, True, True, True, True, True, True, False, False, False]\n7\n",
          },
        },
        {
          question: "For a gap of 7, how many sensors does `can_space` place?",
          answer: "3, at 2, 9 and 16.",
          check: {
            kind: "value",
            expr: "placed",
            expected: "3",
            at: { line: 8, when: "gap == 7", hit: 1 },
          },
        },
        {
          question: "Give `(lo, mid, hi)` each time line 14 is reached.",
          answer: "`(1, 11, 21)`, `(1, 6, 11)`, `(7, 9, 11)`, `(7, 8, 9)` and `(7, 7, 8)`.",
          check: {
            kind: "value",
            expr: "(lo, mid, hi)",
            expected: "[(1, 11, 21), (1, 6, 11), (7, 9, 11), (7, 8, 9), (7, 7, 8)]",
            at: { line: 14, hit: "all" },
          },
        },
        {
          question:
            "Which way does the check flip as the gap grows, and why can it flip only once?",
          answer:
            "From yes to no. A placement that keeps every pair at least g apart also keeps them at least any smaller gap apart, so once a gap works, every smaller one does.",
          check: { kind: "judged" },
        },
        {
          question: "The loop finds a first value. Which one, and why is the answer `lo - 1`?",
          answer:
            "The first gap that fails, 8. Every gap below it works, so the widest that works is one less.",
          check: { kind: "judged" },
        },
        {
          question: "Why is `hi`, the span plus one, sure to fail when `k` is at least 2?",
          answer:
            "No two spots are further apart than the span, so a gap bigger than the span leaves room for only the first sensor.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "even-tables",
      type: "predict",
      title: "A search on a test that flips back",
      subskills: ["answer-range"],
      prompt: [
        "A planner wants the smallest table size, at least 4, that seats 30 guests with no empty seat. The first function binary searches for it; the second tries every size.",
        "Give the output without running the code.",
      ],
      program: py`
        def first_even_split(guests, smallest):
            lo, hi = smallest, guests
            while lo < hi:
                mid = (lo + hi) // 2
                if guests % mid == 0:
                    hi = mid
                else:
                    lo = mid + 1
            return lo

        print(first_even_split(30, 4))
        print(min(s for s in range(4, 31) if 30 % s == 0))
      `,
      expected: { kind: "prints", stdout: "30\n5\n" },
      explanation: [
        "The binary search probes 17, 24, 27 and 29. None divides 30, so `lo` climbs each time and the loop ends at 30.",
        "The test `30 % size == 0` is true at 5, 6, 10, 15 and 30 and false in between. It flips back and forth, so a probe that fails says nothing about the sizes below it, and the search skips 5.",
        "Binary search over answers needs a test that is no up to the answer and yes from there on. Here only the scan is correct.",
      ],
    },
    {
      id: "transmitters",
      type: "implement",
      title: "covers and smallest_reach",
      subskills: ["feasibility-check", "n-log-r"],
      prompt: [
        "Houses stand along a road at the sorted whole-number positions in `houses`, which is never empty. A transmitter placed anywhere reaches every house within `reach` metres on either side.",
        "Write `covers(houses, k, reach)`, which says whether `k` transmitters can reach every house, in O(n).",
        "Then write `smallest_reach(houses, k)`, which returns the smallest whole-number reach for which `covers` is true, in O(n log R) where R is the distance from the first house to the last. Choose the two ends of the range yourself.",
      ],
      starter: py`
        def covers(houses, k, reach):
            pass

        def smallest_reach(houses, k):
            pass
      `,
      tests: [
        { call: "covers([1, 4, 9, 10, 20], 2, 2)", expected: "False" },
        { call: "covers([1, 4, 9, 10, 20], 3, 2)", expected: "True" },
        { call: "covers([1, 4, 9, 10, 20], 2, 5)", expected: "True" },
        { call: "covers([6], 1, 0)", expected: "True" },
        { call: "covers([3, 3, 8], 2, 0)", expected: "True" },
        { call: "smallest_reach([1, 4, 9, 10, 20], 2)", expected: "5" },
        { call: "smallest_reach([3, 3, 8], 2)", expected: "0" },
        { call: "smallest_reach([0, 7], 1)", expected: "4" },
        { call: "smallest_reach([2, 11, 30, 31], 2)", expected: "5" },
        { call: "smallest_reach([6], 1)", expected: "0" },
      ],
      reference: py`
        def covers(houses, k, reach):
            used = 0
            i = 0
            while i < len(houses):
                used += 1
                edge = houses[i] + 2 * reach
                while i < len(houses) and houses[i] <= edge:
                    i += 1
            return used <= k

        def smallest_reach(houses, k):
            lo, hi = 0, houses[-1] - houses[0]
            while lo < hi:
                mid = (lo + hi) // 2
                if covers(houses, k, mid):
                    hi = mid
                else:
                    lo = mid + 1
            return lo
      `,
      alsoAccepted: [
        py`
          def covers(houses, k, reach):
              used = 1
              start = houses[0]
              for h in houses:
                  if h - start > 2 * reach:
                      used += 1
                      start = h
              return used <= k

          def smallest_reach(houses, k):
              lo, hi = 0, (houses[-1] - houses[0] + 1) // 2
              while lo < hi:
                  mid = (lo + hi) // 2
                  if covers(houses, k, mid):
                      hi = mid
                  else:
                      lo = mid + 1
              return lo
        `,
      ],
      wrong: [
        {
          why: "Places each transmitter on the first house it must reach, so it covers only `reach` metres ahead instead of twice that.",
          code: py`
            def covers(houses, k, reach):
                used = 0
                i = 0
                while i < len(houses):
                    used += 1
                    edge = houses[i] + reach
                    while i < len(houses) and houses[i] <= edge:
                        i += 1
                return used <= k

            def smallest_reach(houses, k):
                lo, hi = 0, houses[-1] - houses[0]
                while lo < hi:
                    mid = (lo + hi) // 2
                    if covers(houses, k, mid):
                        hi = mid
                    else:
                        lo = mid + 1
                return lo
          `,
        },
        {
          why: "Says no when exactly `k` transmitters are needed, because it compares with `<`.",
          code: py`
            def covers(houses, k, reach):
                used = 0
                i = 0
                while i < len(houses):
                    used += 1
                    edge = houses[i] + 2 * reach
                    while i < len(houses) and houses[i] <= edge:
                        i += 1
                return used < k

            def smallest_reach(houses, k):
                lo, hi = 0, houses[-1] - houses[0]
                while lo < hi:
                    mid = (lo + hi) // 2
                    if covers(houses, k, mid):
                        hi = mid
                    else:
                        lo = mid + 1
                return lo
          `,
        },
        {
          why: "Tops the range at half the span rounded down, which is too small when one transmitter must cover an odd span, so the search returns a reach that fails.",
          code: py`
            def covers(houses, k, reach):
                used = 0
                i = 0
                while i < len(houses):
                    used += 1
                    edge = houses[i] + 2 * reach
                    while i < len(houses) and houses[i] <= edge:
                        i += 1
                return used <= k

            def smallest_reach(houses, k):
                lo, hi = 0, (houses[-1] - houses[0]) // 2
                while lo < hi:
                    mid = (lo + hi) // 2
                    if covers(houses, k, mid):
                        hi = mid
                    else:
                        lo = mid + 1
                return lo
          `,
        },
        {
          why: "Starts the range at 1, so it can never answer 0 when every group of houses shares one position.",
          code: py`
            def covers(houses, k, reach):
                used = 0
                i = 0
                while i < len(houses):
                    used += 1
                    edge = houses[i] + 2 * reach
                    while i < len(houses) and houses[i] <= edge:
                        i += 1
                return used <= k

            def smallest_reach(houses, k):
                lo, hi = 1, houses[-1] - houses[0]
                while lo < hi:
                    mid = (lo + hi) // 2
                    if covers(houses, k, mid):
                        hi = mid
                    else:
                        lo = mid + 1
                return lo
          `,
        },
      ],
    },
    {
      id: "name-the-trigger",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["answer-range", "sorted-half"],
      prompt: [
        "Each statement is shown without a label.",
        "Say whether binary search applies, name the pattern, and give the words that decided it.",
      ],
      statements: [
        {
          text: "A weather station logs readings in a fixed-size list sorted by time, and once full it writes over the oldest slot, so the list is sorted but shifted. Say whether a given timestamp is still stored, without reading every slot.",
          answer: "Binary search on a rotated list",
          subconcept: "dsa.binary-search.rotated-and-peaked-arrays",
          why: '"Sorted but shifted" means two sorted runs. Each `mid` still leaves one side sorted, so half can be dropped each turn.',
        },
        {
          text: "A sorted list of product codes was turned like a dial, a rotated sorted array. Report how many places it was turned.",
          answer: "Binary search on a rotated list",
          subconcept: "dsa.binary-search.rotated-and-peaked-arrays",
          why: 'The start of the second run of a "rotated sorted array" is a first-true boundary against the last value.',
        },
        {
          text: "A courier firm wants the minimum speed such that every rider finishes their round before the depot closes, riding the stops in the given order.",
          answer: "Binary search over answers",
          subconcept: "dsa.binary-search.rotated-and-peaked-arrays",
          why: '"Minimum speed such that" names a numeric range and a yes/no check that flips once: faster never makes a rider later.',
        },
        {
          text: "Pick the smallest capacity that lets a ferry carry the queue of cars, in order, in at most six crossings.",
          answer: "Binary search over answers",
          subconcept: "dsa.binary-search.rotated-and-peaked-arrays",
          why: '"Smallest capacity that" has a check, can it be done in six crossings, which a bigger ferry never fails. No sorted list is mentioned, yet the candidates form one.',
        },
        {
          text: "A list of daily step counts goes up and down with no order. Find the largest count so far at the end of each day.",
          answer: "Single-pass greedy",
          subconcept: "dsa.array-patterns.single-pass-greedy",
          why: '"Largest count so far" over unordered data is one pass with a running best, DSA-P3.3. Nothing is sorted, so there is no half to drop.',
        },
        {
          text: "A courier's delivery times are kept sorted, earliest first. Find the first position where a delivery is due after noon.",
          answer: "Binary search boundary",
          subconcept: "dsa.searching-and-sorting.binary-search-basics",
          why: '"Sorted" with "first position where" is the plain boundary search of DSA-G1.2. No rotation and no range of answers is involved.',
        },
        {
          text: "In a line of keystrokes, find the longest substring with at most k distinct keys.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"Longest substring with" and "at most k" ask for a window grown and shrunk over a contiguous run, DSA-D1.2.',
        },
        {
          text: "From a stream of scores in no order, keep the top k at all times.",
          answer: "Heap of size k",
          subconcept: "dsa.array-patterns.heap-basics",
          why: '"Top k" is a heap of size k, DSA-P3.4. The scores are not sorted and nothing asks for a smallest value that works.',
        },
        {
          text: "Hotel room rates are listed sorted. Say whether some pair of rates together uses up a gift card exactly.",
          answer: "Converging pointers",
          subconcept: "dsa.two-pointers.converging-pointers",
          why: '"Sorted" with a pair that sums to a target is converging pointers, DSA-G3.1. A binary search per price works but costs O(n log n) against O(n).',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "search", type: "sequence" }],
    programs: [
      {
        id: "stored",
        code: py`
          def stored(log, x):
              lo, hi = 0, len(log) - 1
              while lo <= hi:
                  mid = (lo + hi) // 2
                  if log[mid] == x:
                      return True
                  if log[lo] <= log[mid]:
                      if log[lo] <= x < log[mid]:
                          hi = mid - 1
                      else:
                          lo = mid + 1
                  else:
                      if log[mid] < x <= log[hi]:
                          lo = mid + 1
                      else:
                          hi = mid - 1
              return False
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "log",
                pointers: [
                  { name: "lo", expr: "lo" },
                  { name: "mid", expr: "mid" },
                  { name: "hi", expr: "hi" },
                ],
                range: { from: "lo", to: "hi" },
              },
            ],
            vars: [{ name: "x", expr: "x" }],
          },
        ],
      },
      {
        id: "second-run",
        code: py`
          def second_run(ring):
              last = ring[-1]
              lo, hi = 0, len(ring) - 1
              while lo < hi:
                  mid = (lo + hi) // 2
                  if ring[mid] <= last:
                      hi = mid
                  else:
                      lo = mid + 1
              return lo
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "ring",
                pointers: [
                  { name: "lo", expr: "lo" },
                  { name: "mid", expr: "mid" },
                  { name: "hi", expr: "hi" },
                ],
                range: { from: "lo", to: "hi" },
              },
            ],
            vars: [{ name: "last", expr: "last" }],
          },
        ],
      },
      {
        id: "fewest-minutes",
        code: py`
          def posters_by(minutes, rates):
              total = 0
              for r in rates:
                  total += minutes // r
              return total

          def fewest_minutes(rates, needed):
              lo, hi = 1, min(rates) * needed
              while lo < hi:
                  mid = (lo + hi) // 2
                  made = posters_by(mid, rates)
                  if made >= needed:
                      hi = mid
                  else:
                      lo = mid + 1
              return lo
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "list(range(1, min(rates) * needed + 1))",
                pointers: [
                  { name: "lo", expr: "lo - 1" },
                  { name: "mid", expr: "mid - 1" },
                  { name: "hi", expr: "hi - 1" },
                ],
                range: { from: "lo - 1", to: "hi - 1" },
              },
            ],
            vars: [
              { name: "needed", expr: "needed" },
              { name: "made", expr: "made" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "log = [48, 56, 3, 10, 17, 25, 33, 41], x = 3",
        program: "stored",
        call: "stored([48, 56, 3, 10, 17, 25, 33, 41], 3)",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start with the whole log in play: `lo` is 0 and `hi` is 7.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: null,
                      },
                      {
                        name: "hi",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 7,
                    },
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`lo` is at most `hi`, so the search goes on.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: null,
                      },
                      {
                        name: "hi",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 7,
                    },
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`mid` is 3, which holds 10.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 3,
                      },
                      {
                        name: "hi",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 7,
                    },
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "10 is not 3.",
            result: {
              expr: "log[mid] == x",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 3,
                      },
                      {
                        name: "hi",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 7,
                    },
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption:
              "48 is more than 10, so the break is on the left, and the right half, 10 to 41, is sorted.",
            result: {
              expr: "log[lo] <= log[mid]",
              value: false,
            },
            ask: {
              kind: "choice",
              prompt: "Which half of `lo..hi` is sorted?",
              options: ["Left", "Right"],
              answer: "Right",
              check: {
                expr: "log[lo] <= log[mid]",
                expected: "False",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 3,
                      },
                      {
                        name: "hi",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 7,
                    },
                    highlight: [3, 4, 5, 6, 7],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "3 is not between 10 and 41, so it is not in the sorted half.",
            result: {
              expr: "log[mid] < x <= log[hi]",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 3,
                      },
                      {
                        name: "hi",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 7,
                    },
                    highlight: [3, 4, 5, 6, 7],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "Drop the sorted half: `hi` moves to 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 3,
                      },
                      {
                        name: "hi",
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
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`lo` is at most `hi`, so the search goes on.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 3,
                      },
                      {
                        name: "hi",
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
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`mid` is 1, which holds 56.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 1,
                      },
                      {
                        name: "hi",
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
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "56 is not 3.",
            result: {
              expr: "log[mid] == x",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 1,
                      },
                      {
                        name: "hi",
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
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "48 is at most 56, so the left half, 48 to 56, is sorted.",
            result: {
              expr: "log[lo] <= log[mid]",
              value: true,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 1,
                      },
                      {
                        name: "hi",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 2,
                    },
                    highlight: [0, 1],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "3 is not between 48 and 56.",
            result: {
              expr: "log[lo] <= x < log[mid]",
              value: false,
            },
            ask: {
              kind: "choice",
              prompt: "Can 3 be in the sorted half 48 to 56?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "log[lo] <= x < log[mid]",
                expected: "False",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 1,
                      },
                      {
                        name: "hi",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 2,
                    },
                    highlight: [0, 1],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Drop the sorted half: `lo` moves to 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 2,
                      },
                      {
                        name: "mid",
                        index: 1,
                      },
                      {
                        name: "hi",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 2,
                    },
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "`lo` is at most `hi`, so the search goes on.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 2,
                      },
                      {
                        name: "mid",
                        index: 1,
                      },
                      {
                        name: "hi",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 2,
                    },
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`mid` is 2, which holds 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 2,
                      },
                      {
                        name: "mid",
                        index: 2,
                      },
                      {
                        name: "hi",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 2,
                    },
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "3 is the value looked for.",
            result: {
              expr: "log[mid] == x",
              value: true,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 2,
                      },
                      {
                        name: "mid",
                        index: 2,
                      },
                      {
                        name: "hi",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 2,
                    },
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Return `True`.",
            returns: true,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "log",
                    cells: [48, 56, 3, 10, 17, 25, 33, 41],
                    pointers: [
                      {
                        name: "lo",
                        index: 2,
                      },
                      {
                        name: "mid",
                        index: 2,
                      },
                      {
                        name: "hi",
                        index: 2,
                      },
                    ],
                    range: {
                      from: 2,
                      to: 2,
                    },
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "ring = [61, 66, 72, 79, 85, 90, 14, 27, 39]",
        program: "second-run",
        call: "second_run([61, 66, 72, 79, 85, 90, 14, 27, 39])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Keep the last value, 39, to test against.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: null,
                      },
                      {
                        name: "mid",
                        index: null,
                      },
                      {
                        name: "hi",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Start with `lo` at 0 and `hi` at 8, the last index, which always passes.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: null,
                      },
                      {
                        name: "hi",
                        index: 8,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 8,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`lo` is below `hi`, so the search goes on.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: null,
                      },
                      {
                        name: "hi",
                        index: 8,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 8,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`mid` is 4, which holds 85.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 4,
                      },
                      {
                        name: "hi",
                        index: 8,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 8,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "85 is more than 39, so index 4 is in the first run.",
            result: {
              expr: "ring[mid] <= last",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 4,
                      },
                      {
                        name: "hi",
                        index: 8,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 8,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The boundary is after index 4: `lo` moves to 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 5,
                      },
                      {
                        name: "mid",
                        index: 4,
                      },
                      {
                        name: "hi",
                        index: 8,
                      },
                    ],
                    range: {
                      from: 5,
                      to: 8,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`lo` is below `hi`, so the search goes on.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 5,
                      },
                      {
                        name: "mid",
                        index: 4,
                      },
                      {
                        name: "hi",
                        index: 8,
                      },
                    ],
                    range: {
                      from: 5,
                      to: 8,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`mid` is 6, which holds 14.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 5,
                      },
                      {
                        name: "mid",
                        index: 6,
                      },
                      {
                        name: "hi",
                        index: 8,
                      },
                    ],
                    range: {
                      from: 5,
                      to: 8,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "14 is at most 39, so index 6 is in the second run.",
            result: {
              expr: "ring[mid] <= last",
              value: true,
            },
            ask: {
              kind: "choice",
              prompt: "Is 14 at most the last value?",
              options: ["Yes", "No"],
              answer: "Yes",
              check: {
                expr: "ring[mid] <= last",
                expected: "True",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 5,
                      },
                      {
                        name: "mid",
                        index: 6,
                      },
                      {
                        name: "hi",
                        index: 8,
                      },
                    ],
                    range: {
                      from: 5,
                      to: 8,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "The boundary is at index 6 or before it: `hi` moves to 6.",
            ask: {
              kind: "choice",
              prompt: "Which end moves?",
              options: ["`lo` to 7", "`hi` to 6", "`hi` to 5"],
              answer: "`hi` to 6",
              check: {
                expr: "hi",
                expected: "6",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 5,
                      },
                      {
                        name: "mid",
                        index: 6,
                      },
                      {
                        name: "hi",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 5,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`lo` is below `hi`, so the search goes on.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 5,
                      },
                      {
                        name: "mid",
                        index: 6,
                      },
                      {
                        name: "hi",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 5,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "`mid` is 5, which holds 90.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 5,
                      },
                      {
                        name: "mid",
                        index: 5,
                      },
                      {
                        name: "hi",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 5,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "90 is more than 39: still the first run.",
            result: {
              expr: "ring[mid] <= last",
              value: false,
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 5,
                      },
                      {
                        name: "mid",
                        index: 5,
                      },
                      {
                        name: "hi",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 5,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "`lo` moves to 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 6,
                      },
                      {
                        name: "mid",
                        index: 5,
                      },
                      {
                        name: "hi",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 6,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "`lo` meets `hi`, so the loop ends.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 6,
                      },
                      {
                        name: "mid",
                        index: 5,
                      },
                      {
                        name: "hi",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 6,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Return 6: the second run starts at 14.",
            returns: 6,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "ring",
                    cells: [61, 66, 72, 79, 85, 90, 14, 27, 39],
                    pointers: [
                      {
                        name: "lo",
                        index: 6,
                      },
                      {
                        name: "mid",
                        index: 5,
                      },
                      {
                        name: "hi",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 6,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "last",
                    value: 39,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "Presses every 2 and 7 minutes, 8 posters",
        program: "fewest-minutes",
        call: "fewest_minutes([2, 7], 8)",
        lines: "selected",
        steps: [
          {
            line: 8,
            caption:
              "The candidates run from 1 minute to 16, the time the faster press needs alone.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: null,
                      },
                      {
                        name: "hi",
                        index: 15,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 15,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Probe the middle: `mid` is 8.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 7,
                      },
                      {
                        name: "hi",
                        index: 15,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 15,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "In 8 minutes the presses make 4 + 1 = 5 posters.",
            ask: {
              kind: "value",
              prompt: "How many posters do 8 minutes make?",
              answer: "5",
              check: {
                expr: "made",
                expected: "5",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 0,
                      },
                      {
                        name: "mid",
                        index: 7,
                      },
                      {
                        name: "hi",
                        index: 15,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 15,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: 5,
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "5 is fewer than 8, so 8 minutes and everything below fail: `lo` moves to 9.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 8,
                      },
                      {
                        name: "mid",
                        index: 7,
                      },
                      {
                        name: "hi",
                        index: 15,
                      },
                    ],
                    range: {
                      from: 8,
                      to: 15,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: 5,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "`mid` is 12.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 8,
                      },
                      {
                        name: "mid",
                        index: 11,
                      },
                      {
                        name: "hi",
                        index: 15,
                      },
                    ],
                    range: {
                      from: 8,
                      to: 15,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: 5,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "12 minutes make 6 + 1 = 7 posters.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 8,
                      },
                      {
                        name: "mid",
                        index: 11,
                      },
                      {
                        name: "hi",
                        index: 15,
                      },
                    ],
                    range: {
                      from: 8,
                      to: 15,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: 7,
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "Still too few: `lo` moves to 13.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 12,
                      },
                      {
                        name: "mid",
                        index: 11,
                      },
                      {
                        name: "hi",
                        index: 15,
                      },
                    ],
                    range: {
                      from: 12,
                      to: 15,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: 7,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "`mid` is 14.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 12,
                      },
                      {
                        name: "mid",
                        index: 13,
                      },
                      {
                        name: "hi",
                        index: 15,
                      },
                    ],
                    range: {
                      from: 12,
                      to: 15,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: 7,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "14 minutes make 7 + 2 = 9 posters.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 12,
                      },
                      {
                        name: "mid",
                        index: 13,
                      },
                      {
                        name: "hi",
                        index: 15,
                      },
                    ],
                    range: {
                      from: 12,
                      to: 15,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: 9,
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Enough, so the answer is 14 or less: `hi` moves to 14.",
            ask: {
              kind: "choice",
              prompt: "Which end moves?",
              options: ["`lo` to 15", "`hi` to 14", "`hi` to 13"],
              answer: "`hi` to 14",
              check: {
                expr: "hi",
                expected: "14",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 12,
                      },
                      {
                        name: "mid",
                        index: 13,
                      },
                      {
                        name: "hi",
                        index: 13,
                      },
                    ],
                    range: {
                      from: 12,
                      to: 13,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: 9,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "`mid` is 13.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 12,
                      },
                      {
                        name: "mid",
                        index: 12,
                      },
                      {
                        name: "hi",
                        index: 13,
                      },
                    ],
                    range: {
                      from: 12,
                      to: 13,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: 9,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "13 minutes make 6 + 1 = 7 posters.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 12,
                      },
                      {
                        name: "mid",
                        index: 12,
                      },
                      {
                        name: "hi",
                        index: 13,
                      },
                    ],
                    range: {
                      from: 12,
                      to: 13,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: 7,
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "Too few: `lo` moves to 14.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 13,
                      },
                      {
                        name: "mid",
                        index: 12,
                      },
                      {
                        name: "hi",
                        index: 13,
                      },
                    ],
                    range: {
                      from: 13,
                      to: 13,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: 7,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "`lo` meets `hi`: return 14.",
            returns: 14,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "minutes",
                    cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
                    pointers: [
                      {
                        name: "lo",
                        index: 13,
                      },
                      {
                        name: "mid",
                        index: 12,
                      },
                      {
                        name: "hi",
                        index: 13,
                      },
                    ],
                    range: {
                      from: 13,
                      to: 13,
                    },
                  },
                ],
                vars: [
                  {
                    name: "needed",
                    value: 8,
                  },
                  {
                    name: "made",
                    value: 7,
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
      number: 153,
      title: "Find Minimum in Rotated Sorted Array",
      url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Finding the rotation point by comparing with one end.",
    },
    {
      order: 2,
      number: 33,
      title: "Search in Rotated Sorted Array",
      url: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Deciding which half is sorted, then whether the target is inside it.",
    },
    {
      order: 3,
      number: 875,
      title: "Koko Eating Bananas",
      url: "https://leetcode.com/problems/koko-eating-bananas/",
      difficulty: "medium",
      lists: ["NC"],
      reason:
        "The same boundary search over a range of answers, with a feasibility check in place of a comparison.",
    },
  ],

  defence: [
    '"How does your code decide which half is sorted, and why that comparison and not one with the target?"',
    '"What are your `lo` and `hi` at the start, and why can the answer not lie outside them?"',
    '"Give the time and space complexity, and say which factor comes from the check."',
    '"What breaks if the list may hold repeated values, such as `[5, 1, 5, 5, 5]`?"',
  ],
} satisfies SubconceptInput;
