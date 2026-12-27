// DSA-G1.2 Binary Search Basics.
import { py, type SubconceptInput } from "../../../schema";

/** A searched list, with the parallel list of values it looks up when it has one. */
type Searched = { name: string; cells: number[]; values?: { name: string; cells: number[] } };

/**
 * The view of one search step: the cells with `lo`, `mid` and `hi`, the range still in play
 * (inclusive, or null when it is empty), and the comparison cell highlighted. A `hi` outside the
 * list has no pointer and shows only in the variables strip. A parallel list of values is drawn
 * below, without pointers.
 */
function probe(
  { name, cells, values }: Searched,
  x: number,
  lo: number,
  mid: number | null,
  hi: number,
  range: [number, number] | null,
  compared = false,
) {
  return [
    {
      type: "sequence" as const,
      arrays: [
        {
          name,
          cells,
          pointers: [
            { name: "lo", index: lo },
            { name: "mid", index: mid },
            { name: "hi", index: hi >= 0 && hi < cells.length ? hi : null },
          ],
          range: range && { from: range[0], to: range[1] },
          highlight: compared && mid !== null ? [mid] : [],
        },
        ...(values ? [{ name: values.name, cells: values.cells, pointers: [] }] : []),
      ],
      vars: [
        { name: "x", value: x },
        { name: "lo", value: lo },
        { name: "hi", value: hi },
      ],
    },
  ];
}

const A: Searched = {
  name: "codes",
  cells: [2, 6, 13, 21, 27, 34, 40],
  values: { name: "prices", cells: [450, 120, 899, 75, 310, 1250, 60] },
};
const B: Searched = {
  name: "codes",
  cells: [5, 11, 18, 24, 29],
  values: { name: "prices", cells: [200, 85, 640, 330, 95] },
};
const C: Searched = { name: "nums", cells: [1, 7, 7, 7, 12, 19] };

export default {
  id: "dsa.searching-and-sorting.binary-search-basics",
  code: "DSA-G1.2",
  track: "dsa",
  tier: "gold",
  subtier: 1,
  pattern: "Searching and Sorting",
  name: "Binary Search Basics",
  summary:
    "Search a sorted range by checking the middle and discarding the half that cannot hold the answer, for an exact value or for the first position where a yes/no test turns to yes, in O(log n).",
  buildsOn: [
    "dsa.values-and-control-flow.loops-and-accumulators",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: [
    "dsa.binary-search.rotated-and-peaked-arrays",
    "dsa.binary-trees.binary-search-trees",
  ],

  triggers: ["sorted", "O(log n)", "first position where", "guess higher or lower"],

  primer: {
    body: [
      {
        kind: "text",
        text: "Binary search looks at the middle of a range and throws away the half that cannot hold the answer. It needs sorted values, or a yes/no test on each position that answers no up to some point and yes from there on. Without either, throwing half away is a guess.",
      },
      {
        kind: "text",
        text: "Two indices, `lo` and `hi`, mark the part still in play. Each turn computes `mid = (lo + hi) // 2`, compares, and moves one end past `mid`. Everything outside `lo..hi` has already been ruled out. The range must shrink on every turn, or the loop never stops.",
      },
      {
        kind: "text",
        text: "There are two common shapes. With `hi = len(nums) - 1` and `while lo <= hi`, both ends are inclusive, which suits an exact match that returns as soon as it sees the value. With `hi = len(nums)` and `while lo < hi`, `hi` itself is outside the range, and the loop finds a boundary: the first position where the test turns to yes.",
      },
      {
        kind: "text",
        text: "In `[3, 3, 5, 9]` the first value that is at least 4 sits at index 2. The `bisect` module's `bisect_left` and `bisect_right` return boundaries like this one.",
      },
      {
        kind: "text",
        text: "Each turn halves what is left, so 32 sorted items need at most 6 looks. Sorting costs more than a scan, so sort once and search many times.",
      },
    ],
    links: [
      {
        title: "Binary Search Overview",
        url: "https://www.hellointerview.com/learn/code/binary-search/overview",
      },
      {
        title: "Python library: bisect",
        url: "https://docs.python.org/3/library/bisect.html",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "precondition",
        title: "Precondition",
        statement:
          "State the precondition: the search space is sorted, or a yes/no test flips exactly once across it.",
        opening:
          '"A fitness app keeps each day\'s step count in date order. Can it binary search for the first day with more than 9,000 steps? And for the first day on which the running total passed 400,000?"',
        level4:
          '"Not the first. Daily counts go up and down, so the test more than 9,000 can be yes, then no, then yes again, and throwing half away can throw away the first yes. The running total never falls, so the test has the total passed 400,000 is no up to some day and yes from then on. That single flip is all binary search needs. I build the totals once in O(n) and answer each question in O(log n). If I only ask once, a plain O(n) scan for the first day is just as good."',
        belowLevel4:
          'The player says "the list must be sorted" and cannot use the flips-once form, or applies binary search to data that only looks ordered.',
        followUps: [
          {
            when: "The player says neither question can use binary search because the counts are not sorted.",
            ask: '"Write the running totals for five days. Which way do they move, and what does the test look like along them?"',
          },
        ],
      },
      {
        id: "loop-invariant",
        title: "lo, hi and mid",
        statement:
          "Write the loop with `lo`, `hi` and `mid`, and state what is known about the elements outside `lo..hi`.",
        opening:
          '"You are searching a sorted list of 80 prices, with `lo` and `hi` both inclusive. Right now `lo` is 26 and `hi` is 33. What do you know about the price at index 17, and the one at index 44?"',
        level4:
          '"Every index below `lo` holds a price below the target, and every index above `hi` holds one above it, because each move of `lo` or `hi` stepped past a `mid` that was compared and ruled out. So index 17 is too low and index 44 too high, and I never need to read them. If the target is there, it is in 26..33. Each turn sets `mid = (lo + hi) // 2` and moves one end past it, so the range shrinks every turn and the loop runs O(log n) times. In the half-open form, `hi` itself would already be ruled out."',
        belowLevel4:
          "The player writes the loop from memory but cannot say what holds outside `lo..hi`, so cannot check an update.",
      },
      {
        id: "loop-condition",
        title: "lo <= hi or lo < hi",
        statement:
          "Choose between `lo <= hi` and `lo < hi` and explain what `lo` means when each loop ends.",
        opening:
          '"You want the first score of at least 70. Your loop is `while lo < hi`, with `hi` starting at `len(scores)`. What is `lo` when the loop ends, and what does it mean if `lo` equals `len(scores)`?"',
        level4:
          '"The loop stops when `lo` meets `hi`, and `lo` is then the first index whose score is at least 70: everything before it failed the test and everything from it on passed. If no score reaches 70, `lo` is `len(scores)`, one past the end, so I check that before I index. I set `hi = mid`, not `mid - 1`, because `mid` may be the answer, and `lo = mid + 1` so the range always shrinks. With `lo <= hi` and both ends inclusive the loop runs until `lo` passes `hi`, so it ends with `hi` equal to `lo - 1`; that form suits an exact match that returns from inside the loop. Both are O(log n)."',
        belowLevel4:
          "The player mixes the two forms, such as `lo < hi` with `hi = mid - 1`, or cannot say what `lo` holds after the loop.",
        followUps: [
          {
            when: "The player writes `lo = mid` in the `lo < hi` form.",
            ask: '"Take `lo` as 4 and `hi` as 5, with the test false at 4. What happens on the next turn?"',
          },
        ],
      },
      {
        id: "boundary",
        title: "Boundary search",
        statement:
          "Find a boundary (the first element that is at least the target) as well as an exact match.",
        opening:
          '"A sorted list of parcel weights in kilograms holds many entries of 2.5. How do you count the 2.5s in O(log n)?"',
        level4:
          '"Two boundary searches. One finds the first index whose weight is at least 2.5, the other the first index whose weight is more than 2.5. The count is the second index minus the first, and it comes out as 0 when there is no 2.5. Each search is O(log n). Finding one 2.5 with an exact match and walking outwards costs O(log n + k), which is O(n) when most weights are 2.5. In Python, `bisect_right` minus `bisect_left` gives the same count."',
        belowLevel4:
          "The player can only stop on an exact match, so a question about a first position or a count becomes a linear walk.",
      },
      {
        id: "log-n",
        title: "Why O(log n)",
        statement: "Explain O(log n) by counting how many times n can be halved.",
        opening:
          '"At most how many probes does a binary search over 4,000 sorted names need, and why that number?"',
        level4:
          '"About 12. Each probe halves what is left, and 4,000 can be halved about 12 times before one name remains, because 2 to the power 12 is 4,096. So it is O(log n), against up to 4,000 comparisons for a scan. Twice as many names costs one more probe. The search needs sorted names, and sorting costs O(n log n), so for one search of unsorted names a scan is cheaper."',
        belowLevel4:
          'The player says "log n" without being able to work out the count for a given n, or confuses it with the cost of sorting.',
      },
    ],
  },

  drills: [
    {
      id: "absent-ticket",
      type: "trace",
      title: "has_ticket for a number nobody bought",
      subskills: ["loop-invariant", "loop-condition"],
      prompt: [
        "A raffle keeps the sold ticket numbers in a sorted list. `has_ticket` says whether a number was sold.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def has_ticket(tickets, t):
            lo, hi = 0, len(tickets) - 1
            while lo <= hi:
                mid = (lo + hi) // 2
                if tickets[mid] == t:
                    return True
                if tickets[mid] < t:
                    lo = mid + 1
                else:
                    hi = mid - 1
            return False

        print(has_ticket([4, 9, 15, 22, 31, 38, 46, 53], 35))
      `,
      checkpoints: [
        {
          question: "Give `(lo, mid, hi)` each time line 5 is reached.",
          answer: "`(0, 3, 7)`, then `(4, 5, 7)`, then `(4, 4, 4)`.",
          check: {
            kind: "value",
            expr: "(lo, mid, hi)",
            expected: "[(0, 3, 7), (4, 5, 7), (4, 4, 4)]",
            at: { line: 5, hit: "all" },
          },
        },
        {
          question: "How many times does line 4 run?",
          answer: "3.",
          check: { kind: "runs", line: 4, expected: 3 },
        },
        {
          question: "What are `lo` and `hi` when the loop ends?",
          answer: "`lo` is 5 and `hi` is 4.",
          check: { kind: "value", expr: "(lo, hi)", expected: "(5, 4)", at: { line: 11 } },
        },
        {
          question: "What is printed?",
          answer: "`False`",
          check: { kind: "stdout", expected: "False\n" },
        },
        {
          question:
            "On the third turn, `lo` and `hi` are both 4. What do you know about every index below 4 and every index above 4, without reading them?",
          answer:
            "Every index below 4 holds a number below 35, and every index above 4 holds one above 35. Each was ruled out when `lo` or `hi` stepped past a `mid` that was compared.",
          check: { kind: "judged" },
        },
        {
          question: "If 35 were added and the list kept sorted, at which index would it go?",
          answer:
            "Index 5, which is where `lo` ended: everything before it is smaller than 35, everything from it on is larger.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "price-guess",
      type: "trace",
      title: "Guessing a price from 1 to 120",
      subskills: ["loop-invariant", "log-n"],
      prompt: [
        "A quiz show hides a price from 1 to 120. After each guess the host says higher or lower, and the contestant always guesses the middle of what is still possible.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def play(secret):
            lo, hi = 1, 120
            guesses = []
            while True:
                guess = (lo + hi) // 2
                guesses.append(guess)
                if guess == secret:
                    return guesses
                if guess < secret:
                    lo = guess + 1
                else:
                    hi = guess - 1

        print(play(83))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[60, 90, 75, 82, 86, 84, 83]`",
          check: { kind: "stdout", expected: "[60, 90, 75, 82, 86, 84, 83]\n" },
        },
        {
          question: "What are `lo` and `hi` just before the fourth guess is computed?",
          answer: "`lo` is 76 and `hi` is 89.",
          check: {
            kind: "value",
            expr: "(lo, hi)",
            expected: "(76, 89)",
            at: { line: 5, when: "len(guesses) == 3" },
          },
        },
        {
          question: "Just before the fourth guess is computed, how many prices are still possible?",
          answer: "14: every price from 76 to 89.",
          check: {
            kind: "value",
            expr: "hi - lo + 1",
            expected: "14",
            at: { line: 5, when: "len(guesses) == 3" },
          },
        },
        {
          question:
            "Just before the fourth guess is computed, what do you know about every price below 76, and how?",
          answer:
            'None of them is the secret. The host said "higher" after the guess of 75, so the secret is above 75, and `lo` moved to 76.',
          check: { kind: "judged" },
        },
        {
          question: "Why can no price from 1 to 120 need more than seven guesses?",
          answer:
            "Each wrong guess removes the middle and one half, so at most half of the range survives. 120 halves to 60, 30, 15, 7, 3 and 1, so the seventh guess is the last one needed. Seven halvings cover up to 2 to the power 7, which is 128.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "stuck-loop",
      type: "predict",
      title: "A boundary search with lo = mid",
      subskills: ["loop-condition"],
      prompt: [
        'A bus stop keeps the day\'s departures in a sorted list, as minutes after midnight. `next_bus` is meant to return the first departure at or after `now`, or `None` once the last bus has gone. `cap` stops the loop after 50 turns, so the program always ends: the function returns `"stuck"` when the cap is hit.',
        "Give the output without running the code.",
      ],
      program: py`
        def next_bus(times, now, cap):
            lo, hi = 0, len(times)
            steps = 0
            while lo < hi:
                steps += 1
                if steps > cap:
                    return "stuck"
                mid = (lo + hi) // 2
                if times[mid] < now:
                    lo = mid
                else:
                    hi = mid
            return times[lo] if lo < len(times) else None

        print(next_bus([610, 645, 720, 805], 600, 50))
        print(next_bus([610, 645, 720, 805], 730, 50))
      `,
      expected: { kind: "prints", stdout: "610\nstuck\n" },
      explanation: [
        "For 600, every comparison is false, so only `hi` moves: 4, 2, 1, 0. The range shrinks each turn, and the loop ends with `lo` at 0, so the first bus, 610, is returned.",
        "For 730, `lo` reaches 2 and `hi` reaches 3. Then `mid` is 2, 720 is less than 730, and `lo = mid` sets `lo` to 2 again. Nothing changes, so the loop would run for ever.",
        "When `hi` is `lo + 1`, `mid` equals `lo`, so `lo = mid` cannot move. `lo = mid + 1` is safe because `times[mid]` has just been ruled out.",
      ],
      followUps: [
        {
          question: "Change one line so that both calls return the right departure time.",
          line: 10,
          replacement: "lo = mid + 1",
          expected: { kind: "prints", stdout: "610\n805\n" },
        },
        {
          question:
            "Keep `lo = mid` and change the loop to `while lo <= hi:`. What is printed now?",
          line: 4,
          replacement: "while lo <= hi:",
          expected: { kind: "prints", stdout: "stuck\nstuck\n" },
        },
      ],
    },
    {
      id: "where-lo-stops",
      type: "predict",
      title: "Where lo stops in each loop shape",
      subskills: ["loop-condition", "boundary"],
      prompt: [
        'A seating plan lists each guest as a `(name, table)` pair, sorted by name. `guests[mid][0]` is the name in the pair at `mid`, and strings compare in dictionary order, so `"ada" < "bo"` is `True`. Both functions return `lo` and `hi` once their loop ends.',
        "Give the output without running the code.",
      ],
      program: py`
        def search_closed(guests, name):
            lo, hi = 0, len(guests) - 1
            while lo <= hi:
                mid = (lo + hi) // 2
                if guests[mid][0] < name:
                    lo = mid + 1
                else:
                    hi = mid - 1
            return lo, hi

        def search_half_open(guests, name):
            lo, hi = 0, len(guests)
            while lo < hi:
                mid = (lo + hi) // 2
                if guests[mid][0] < name:
                    lo = mid + 1
                else:
                    hi = mid
            return lo, hi

        guests = [("ada", 3), ("bo", 1), ("bo", 4), ("bo", 2), ("cy", 5), ("di", 1)]
        print(search_closed(guests, "bo"))
        print(search_half_open(guests, "bo"))
        print(search_closed(guests, "zed"))
        print(search_half_open(guests, "zed"))
      `,
      expected: { kind: "prints", stdout: "(1, 0)\n(1, 1)\n(6, 5)\n(6, 6)\n" },
      explanation: [
        'Both loops end with `lo` at the first guest whose name is not less than `name`: index 1 for "bo", the first of the three, and 6, one past the end, for "zed".',
        "The inclusive loop stops when `lo` passes `hi`, so `hi` is `lo - 1`. The half-open loop stops when they meet.",
        "Neither stops early on a match, because the `else` branch keeps searching to the left, so `lo` finds the first guest called `bo` and not just any of them.",
      ],
    },
    {
      id: "first-true",
      type: "implement",
      title: "The update in first_true(n, test)",
      subskills: ["boundary", "log-n"],
      prompt: [
        "A kettle has heat settings 0 to n - 1. `test(s)` says whether setting s boils the water in under three minutes. It is false for every setting below some point and true from that point on.",
        "`first_true(n, test)` returns the lowest setting for which `test` is true, or `n` when there is none. `test` is a function passed in: call it as `test(mid)`. Fill in the update of `lo` and `hi` inside the loop.",
        "Each call to `test` means boiling a kettle, so the hidden tests also count your calls: on 1,000 settings you may call `test` at most 10 times.",
      ],
      starter: py`
        def first_true(n, test):
            lo, hi = 0, n
            while lo < hi:
                mid = (lo + hi) // 2
                pass
            return lo
      `,
      tests: [
        { call: "first_true(5, lambda s: s >= 0)", expected: "0" },
        { call: "first_true(5, lambda s: False)", expected: "5" },
        { call: "first_true(0, lambda s: True)", expected: "0" },
        { call: "first_true(1, lambda s: s >= 1)", expected: "1" },
        { call: "first_true(9, lambda s: s >= 8)", expected: "8" },
        { call: "first_true(6, lambda s: s >= 3)", expected: "3" },
        {
          setup: py`
            calls = []
            def boils(s):
                calls.append(s)
                return s >= 700
          `,
          call: "(first_true(1000, boils), len(calls) <= 10)",
          expected: "(700, True)",
        },
      ],
      reference: py`
        def first_true(n, test):
            lo, hi = 0, n
            while lo < hi:
                mid = (lo + hi) // 2
                if test(mid):
                    hi = mid
                else:
                    lo = mid + 1
            return lo
      `,
      alsoAccepted: [
        py`
          def first_true(n, test):
              lo, hi = 0, n
              while lo < hi:
                  mid = (lo + hi) // 2
                  if not test(mid):
                      lo = mid + 1
                  else:
                      hi = mid
              return lo
        `,
      ],
      wrong: [
        {
          why: "Sets `hi = mid - 1` when the test is true, so it can step past the answer: `mid` itself may be the first true setting.",
          code: py`
            def first_true(n, test):
                lo, hi = 0, n
                while lo < hi:
                    mid = (lo + hi) // 2
                    if test(mid):
                        hi = mid - 1
                    else:
                        lo = mid + 1
                return lo
          `,
        },
        {
          why: "Moves the wrong end: a true test sends the search right, away from the first true setting.",
          code: py`
            def first_true(n, test):
                lo, hi = 0, n
                while lo < hi:
                    mid = (lo + hi) // 2
                    if test(mid):
                        lo = mid + 1
                    else:
                        hi = mid
                return lo
          `,
        },
        {
          why: "Scans the settings in order, which is correct but calls `test` 701 times on the 1,000-setting test.",
          code: py`
            def first_true(n, test):
                for s in range(n):
                    if test(s):
                        return s
                return n
          `,
        },
      ],
    },
    {
      id: "count-between",
      type: "implement",
      title: "count_between(years, start, end)",
      subskills: ["boundary"],
      prompt: [
        "A library keeps the printing year of every book in a sorted list, with repeats. Write `count_between(years, start, end)`, which returns how many books were printed from `start` to `end`, both included.",
        "Read only O(log n) entries. Besides plain lists, the hidden tests pass a sorted sequence that supports `len(years)` and `years[i]` and counts every entry you read; on 1,000 books you may read at most 30. You may not use the `bisect` module.",
      ],
      starter: py`
        def count_between(years, start, end):
            pass
      `,
      forbidden: ["bisect", "bisect_left", "bisect_right"],
      tests: [
        { call: "count_between([1931, 1947, 1947, 1962, 1988], 1940, 1962)", expected: "3" },
        { call: "count_between([1931, 1947, 1962], 1950, 1960)", expected: "0" },
        { call: "count_between([1931, 1947], 1900, 2000)", expected: "2" },
        { call: "count_between([], 1900, 2000)", expected: "0" },
        { call: "count_between([1975], 1975, 1975)", expected: "1" },
        { call: "count_between([1902, 1902, 1902], 1902, 1950)", expected: "3" },
        {
          setup: py`
            class Shelf:
                def __init__(self, items):
                    self.items = items
                    self.reads = 0
                def __len__(self):
                    return len(self.items)
                def __getitem__(self, i):
                    if not isinstance(i, int):
                        raise TypeError("read one entry at a time")
                    self.reads += 1
                    return self.items[i]
            years = Shelf(sorted(1950 + i % 40 for i in range(1000)))
          `,
          call: "(count_between(years, 1960, 1969), years.reads <= 30)",
          expected: "(250, True)",
        },
      ],
      reference: py`
        def count_between(years, start, end):
            lo, hi = 0, len(years)
            while lo < hi:
                mid = (lo + hi) // 2
                if years[mid] < start:
                    lo = mid + 1
                else:
                    hi = mid
            first = lo
            hi = len(years)
            while lo < hi:
                mid = (lo + hi) // 2
                if years[mid] <= end:
                    lo = mid + 1
                else:
                    hi = mid
            return lo - first
      `,
      alsoAccepted: [
        py`
          def first_index(years, passes):
              lo, hi = 0, len(years)
              while lo < hi:
                  mid = (lo + hi) // 2
                  if passes(years[mid]):
                      hi = mid
                  else:
                      lo = mid + 1
              return lo

          def count_between(years, start, end):
              first = first_index(years, lambda y: y >= start)
              after = first_index(years, lambda y: y > end)
              return max(0, after - first)
        `,
      ],
      wrong: [
        {
          why: "Finds the first book from `start` with one search, then walks forward one book at a time, which reads 260 entries when 250 books match.",
          code: py`
            def count_between(years, start, end):
                lo, hi = 0, len(years)
                while lo < hi:
                    mid = (lo + hi) // 2
                    if years[mid] < start:
                        lo = mid + 1
                    else:
                        hi = mid
                i = lo
                while i < len(years) and years[i] <= end:
                    i += 1
                return i - lo
          `,
        },
        {
          why: "Uses `<` in the second search, so it stops at the first book from `end` and leaves out every book printed in `end` itself.",
          code: py`
            def count_between(years, start, end):
                lo, hi = 0, len(years)
                while lo < hi:
                    mid = (lo + hi) // 2
                    if years[mid] < start:
                        lo = mid + 1
                    else:
                        hi = mid
                first = lo
                hi = len(years)
                while lo < hi:
                    mid = (lo + hi) // 2
                    if years[mid] < end:
                        lo = mid + 1
                    else:
                        hi = mid
                return lo - first
          `,
        },
        {
          why: "Counts with a full scan, which is right but reads all 1,000 entries.",
          code: py`
            def count_between(years, start, end):
                count = 0
                for y in years:
                    if start <= y <= end:
                        count += 1
                return count
          `,
        },
      ],
    },
    {
      id: "probe-count",
      type: "trace",
      title: "Probes for 8, 1,000 and 1,000,000 items",
      subskills: ["log-n"],
      prompt: [
        "Both functions search the sorted list 0, 1, ..., n - 1, whose item at index i is i, so the code compares the index itself. `count` records how many items each one looks at. `1_000_000` is one million; the underscores only group the digits.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def probes(n, target):
            lo, hi = 0, n
            count = 0
            while lo < hi:
                count += 1
                mid = (lo + hi) // 2
                if mid < target:
                    lo = mid + 1
                else:
                    hi = mid
            return count

        def scan(n, target):
            count = 0
            for i in range(n):
                count += 1
                if i >= target:
                    return count
            return count

        print(probes(8, 0), probes(1000, 0), probes(1_000_000, 0))
        print(scan(1000, 999))
      `,
      checkpoints: [
        {
          question: "How many times does line 5 run in `probes(8, 0)`?",
          answer: "4. `hi` goes 4, 2, 1, 0.",
          check: { kind: "runs", line: 5, when: "n == 8", expected: 4 },
        },
        {
          question: "How many times does line 5 run in `probes(1000, 0)`?",
          answer: "10: 1,000 halves to 500, 250, 125, 62, 31, 15, 7, 3, 1 and 0.",
          check: { kind: "runs", line: 5, when: "n == 1000", expected: 10 },
        },
        {
          question: "What is printed?",
          answer: "`4 10 20`, then `1000`.",
          check: { kind: "stdout", expected: "4 10 20\n1000\n" },
        },
        {
          question:
            "Going from 1,000 items to 1,000,000 multiplies n by 1,000. Why does it add only 10 probes?",
          answer:
            "Each probe halves the range, so the count is the number of halvings that bring n down to 1. 1,000 is about 2 to the power 10, so multiplying by 1,000 adds about 10 halvings.",
          check: { kind: "judged" },
        },
        {
          question: "State the bound for n items, and compare it with `scan`.",
          answer:
            "About log2 n + 1 probes, so O(log n). The scan looks at up to n items, O(n): 1,000 looks where the search needs 10.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "unsorted-shelf",
      type: "predict",
      title: "Binary search on an unsorted shelf",
      subskills: ["precondition"],
      prompt: [
        "The shelf holds book numbers in the order the books were returned.",
        "Give the output without running the code.",
      ],
      program: py`
        def has(nums, x):
            lo, hi = 0, len(nums) - 1
            while lo <= hi:
                mid = (lo + hi) // 2
                if nums[mid] == x:
                    return True
                if nums[mid] < x:
                    lo = mid + 1
                else:
                    hi = mid - 1
            return False

        shelf = [14, 3, 27, 8, 19, 41, 30]
        print(has(shelf, 19), has(shelf, 30))
      `,
      expected: { kind: "prints", stdout: "True False\n" },
      explanation: [
        "For 19: `mid` is 3 and 8 is smaller, so the search goes right; `mid` is 5 and 41 is larger, so it goes left; `mid` is 4 and 19 is found by luck.",
        "For 30 the same path ends with `lo` at 5 and `hi` at 4, and the 30 at index 6 is never read. Throwing half away is only safe when the values are sorted.",
      ],
      followUps: [
        {
          question: "Change line 13 so that both searches print `True`.",
          line: 13,
          replacement: "shelf = sorted([14, 3, 27, 8, 19, 41, 30])",
          expected: { kind: "prints", stdout: "True True\n" },
        },
      ],
    },
    {
      id: "flips-twice",
      type: "predict",
      title: "A test that flips back",
      subskills: ["precondition"],
      prompt: [
        "A row of street lamps comes on from one end. `flags[i]` says whether lamp i is lit, and `first_yes` looks for the first lit lamp.",
        "Give the output without running the code.",
      ],
      program: py`
        def first_yes(flags):
            lo, hi = 0, len(flags)
            while lo < hi:
                mid = (lo + hi) // 2
                if flags[mid]:
                    hi = mid
                else:
                    lo = mid + 1
            return lo

        print(first_yes([False, False, True, True, True]))
        print(first_yes([False, True, False, False, True, True]))
      `,
      expected: { kind: "prints", stdout: "2\n4\n" },
      explanation: [
        "In the first row the test flips once, so the search finds the first lit lamp, at index 2.",
        "In the second row lamp 1 is lit, lamps 2 and 3 are not, and the rest are. The first `mid` is 3, which is unlit, so the search throws away indices 0 to 3, lamp 1 with them, and returns 4.",
        "Binary search on a yes/no test is only correct when the answer flips exactly once.",
      ],
    },
    {
      id: "bisect-pair",
      type: "predict",
      title: "bisect_left and bisect_right",
      subskills: ["boundary"],
      prompt: [
        "`from bisect import bisect_left, bisect_right` makes the two library functions available by name. Both take a sorted list and a value and return an index.",
        "Give the output without running the code.",
      ],
      program: py`
        from bisect import bisect_left, bisect_right

        marks = [35, 48, 48, 48, 62, 77]
        print(bisect_left(marks, 48), bisect_right(marks, 48))
        print(bisect_right(marks, 48) - bisect_left(marks, 48))
        print(bisect_left(marks, 50), bisect_right(marks, 50))
        print(len(marks) - bisect_left(marks, 62))
      `,
      expected: { kind: "prints", stdout: "1 4\n3\n4 4\n2\n" },
      explanation: [
        "`bisect_left` gives the first index whose value is at least the argument, and `bisect_right` the first index whose value is greater.",
        "Their difference counts the copies of 48. For 50, which is absent, both give 4, the place it would be inserted.",
        "`len(marks) - bisect_left(marks, 62)` counts the marks of at least 62.",
      ],
    },
    {
      id: "name-the-trigger",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["precondition"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A marathon's finishing times are sorted from fastest to slowest. Find the first position where a time is over four hours.",
          answer: "Binary search",
          subconcept: "dsa.searching-and-sorting.binary-search-basics",
          why: '"Sorted" with "first position where" is a boundary search: the test "over four hours" is no, then yes.',
        },
        {
          text: "A child picks a whole number from 1 to 1,000 and answers each guess with higher or lower. Find the number in at most ten guesses.",
          answer: "Binary search",
          subconcept: "dsa.searching-and-sorting.binary-search-basics",
          why: '"Higher or lower" halves the range each time, and "at most ten guesses" is the hint: 2 to the power 10 is 1,024.',
        },
        {
          text: "A postcode service keeps 2 million postcodes in a sorted file, and each lookup must run in O(log n).",
          answer: "Binary search",
          subconcept: "dsa.searching-and-sorting.binary-search-basics",
          why: '"Sorted" and "O(log n)" together name a binary search.',
        },
        {
          text: "A firmware history has 5,000 builds, and once a build fails its test, every later build fails too. Find the first position where the test fails, running it as few times as possible.",
          answer: "Binary search",
          accept: ["Binary search beyond a sorted array"],
          subconcept: "dsa.searching-and-sorting.binary-search-basics",
          why: 'The list is not sorted by value, but "every later build fails too": the test flips exactly once, so a boundary search applies.',
        },
        {
          text: "A library issues card numbers in no particular order, and the front desk asks many times an hour whether a scanned number is in the list of valid cards.",
          answer: "Hash tracking",
          subconcept: "dsa.arrays.hash-tracking",
          why: '"Is in the list", on data "in no particular order" and asked "many times", is a set lookup, DSA-G2.1. Sorting first would also work but costs more.',
        },
        {
          text: "Plank lengths are sorted from short to long. Say whether a pair of them together makes exactly three metres.",
          answer: "Converging pointers",
          subconcept: "dsa.two-pointers.converging-pointers",
          why: '"Sorted" together with "pair" is converging pointers, DSA-G3.1. A binary search per plank also works, in O(n log n) instead of O(n).',
        },
        {
          text: "Arrange the class's exam scores in order from highest to lowest, keeping students with equal scores in register order.",
          answer: "Elementary sorting",
          subconcept: "dsa.searching-and-sorting.elementary-sorting",
          why: '"In order from highest to lowest" asks for a sort, and "keeping students with equal scores in register order" asks for a stable one, DSA-G1.3.',
        },
        {
          text: "A train timetable lists departures in time order, but the list was cut and its two parts swapped, so it starts at noon: it is sorted but shifted. Find the 18:40.",
          answer: "Binary search beyond a sorted array",
          subconcept: "dsa.binary-search.rotated-and-peaked-arrays",
          why: '"Sorted but shifted" breaks the plain precondition. Each half still has a sorted run to test, DSA-D5.1.',
        },
        {
          text: "Parcels must leave in the order given, at most five van trips are allowed, and you want the smallest capacity that gets them all delivered.",
          answer: "Binary search beyond a sorted array",
          subconcept: "dsa.binary-search.rotated-and-peaked-arrays",
          why: '"Smallest capacity that" is a search over possible answers with a feasibility check, DSA-D5.1. No list is sorted here.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "nums", type: "sequence" }],
    programs: [
      {
        id: "price-of",
        code: py`
          def price_of(codes, prices, x):
              lo, hi = 0, len(codes) - 1
              while lo <= hi:
                  mid = (lo + hi) // 2
                  if codes[mid] == x:
                      return prices[mid]
                  if codes[mid] < x:
                      lo = mid + 1
                  else:
                      hi = mid - 1
              return None
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "codes",
                pointers: [
                  { name: "lo", expr: "lo" },
                  { name: "mid", expr: "mid" },
                  { name: "hi", expr: "hi if 0 <= hi < len(codes) else None" },
                ],
                range: { from: "lo if lo <= hi else None", to: "hi" },
              },
              { expr: "prices" },
            ],
            vars: [
              { name: "x", expr: "x" },
              { name: "lo", expr: "lo" },
              { name: "hi", expr: "hi" },
            ],
          },
        ],
      },
      {
        id: "last-at-most",
        code: py`
          def last_at_most(nums, x):
              lo, hi = 0, len(nums)
              while lo < hi:
                  mid = (lo + hi) // 2
                  if nums[mid] > x:
                      hi = mid
                  else:
                      lo = mid + 1
              if lo == 0:
                  return None
              return nums[lo - 1]
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "nums",
                pointers: [
                  { name: "lo", expr: "lo" },
                  { name: "mid", expr: "mid" },
                  { name: "hi", expr: "hi if 0 <= hi < len(nums) else None" },
                ],
                range: { from: "lo if lo < hi else None", to: "hi - 1" },
              },
            ],
            vars: [
              { name: "x", expr: "x" },
              { name: "lo", expr: "lo" },
              { name: "hi", expr: "hi" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "codes = [2, 6, 13, 21, 27, 34, 40], x = 27",
        program: "price-of",
        call: "price_of([2, 6, 13, 21, 27, 34, 40], [450, 120, 899, 75, 310, 1250, 60], 27)",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start with the whole list in play: `lo` is 0 and `hi` is 6.",
            views: probe(A, 27, 0, null, 6, [0, 6]),
          },
          {
            line: 3,
            caption: "0 <= 6, so something is left to search.",
            result: { expr: "lo <= hi", value: true },
            views: probe(A, 27, 0, null, 6, [0, 6]),
          },
          {
            line: 4,
            caption: "The middle of 0..6 is 3.",
            ask: {
              kind: "value",
              prompt: "What is `mid`?",
              answer: "3",
              check: { expr: "mid", expected: "3" },
            },
            views: probe(A, 27, 0, 3, 6, [0, 6]),
          },
          {
            line: 5,
            caption: "21 is not 27.",
            result: { expr: "codes[mid] == x", value: false },
            views: probe(A, 27, 0, 3, 6, [0, 6], true),
          },
          {
            line: 7,
            caption: "21 is less than 27, so 27 can only be to the right of index 3.",
            result: { expr: "codes[mid] < x", value: true },
            views: probe(A, 27, 0, 3, 6, [0, 6], true),
          },
          {
            line: 8,
            caption: "Rule out 0..3: `lo` moves to 4.",
            views: probe(A, 27, 4, 3, 6, [4, 6]),
          },
          {
            line: 3,
            caption: "4 <= 6, so keep going.",
            result: { expr: "lo <= hi", value: true },
            views: probe(A, 27, 4, 3, 6, [4, 6]),
          },
          {
            line: 4,
            caption: "The middle of 4..6 is 5.",
            views: probe(A, 27, 4, 5, 6, [4, 6]),
          },
          {
            line: 5,
            caption: "34 is not 27.",
            result: { expr: "codes[mid] == x", value: false },
            views: probe(A, 27, 4, 5, 6, [4, 6], true),
          },
          {
            line: 7,
            caption: "34 is not less than 27, so 27 can only be to the left of index 5.",
            result: { expr: "codes[mid] < x", value: false },
            ask: {
              kind: "choice",
              prompt: "Which end moves next?",
              options: ["`lo` moves to 6", "`hi` moves to 4"],
              answer: "`hi` moves to 4",
              check: { expr: "codes[mid] < x", expected: "False" },
            },
            views: probe(A, 27, 4, 5, 6, [4, 6], true),
          },
          {
            line: 10,
            caption: "Rule out 5..6: `hi` moves to 4.",
            views: probe(A, 27, 4, 5, 4, [4, 4]),
          },
          {
            line: 3,
            caption: "4 <= 4: one cell is left.",
            result: { expr: "lo <= hi", value: true },
            views: probe(A, 27, 4, 5, 4, [4, 4]),
          },
          {
            line: 4,
            caption: "The middle of 4..4 is 4.",
            views: probe(A, 27, 4, 4, 4, [4, 4]),
          },
          {
            line: 5,
            caption: "27 is at index 4.",
            result: { expr: "codes[mid] == x", value: true },
            views: probe(A, 27, 4, 4, 4, [4, 4], true),
          },
          {
            line: 6,
            caption: "Return `prices[4]`, 310, after three probes of seven codes.",
            returns: 310,
            views: probe(A, 27, 4, 4, 4, [4, 4], true),
          },
        ],
      },
      {
        id: "B",
        label: "codes = [5, 11, 18, 24, 29], x = 3",
        program: "price-of",
        call: "price_of([5, 11, 18, 24, 29], [200, 85, 640, 330, 95], 3)",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start with all five cells in play: `lo` is 0 and `hi` is 4.",
            views: probe(B, 3, 0, null, 4, [0, 4]),
          },
          {
            line: 3,
            caption: "0 <= 4.",
            result: { expr: "lo <= hi", value: true },
            views: probe(B, 3, 0, null, 4, [0, 4]),
          },
          {
            line: 4,
            caption: "The middle of 0..4 is 2.",
            views: probe(B, 3, 0, 2, 4, [0, 4]),
          },
          {
            line: 5,
            caption: "18 is not 3.",
            result: { expr: "codes[mid] == x", value: false },
            views: probe(B, 3, 0, 2, 4, [0, 4], true),
          },
          {
            line: 7,
            caption: "18 is not less than 3, so 3 could only be to the left.",
            result: { expr: "codes[mid] < x", value: false },
            views: probe(B, 3, 0, 2, 4, [0, 4], true),
          },
          {
            line: 10,
            caption: "Rule out 2..4: `hi` moves to 1.",
            views: probe(B, 3, 0, 2, 1, [0, 1]),
          },
          {
            line: 3,
            caption: "0 <= 1.",
            result: { expr: "lo <= hi", value: true },
            views: probe(B, 3, 0, 2, 1, [0, 1]),
          },
          {
            line: 4,
            caption: "`(0 + 1) // 2` rounds down, so `mid` is 0.",
            ask: {
              kind: "value",
              prompt: "What is `mid`?",
              answer: "0",
              check: { expr: "mid", expected: "0" },
            },
            views: probe(B, 3, 0, 0, 1, [0, 1]),
          },
          {
            line: 5,
            caption: "5 is not 3.",
            result: { expr: "codes[mid] == x", value: false },
            views: probe(B, 3, 0, 0, 1, [0, 1], true),
          },
          {
            line: 7,
            caption: "5 is not less than 3.",
            result: { expr: "codes[mid] < x", value: false },
            views: probe(B, 3, 0, 0, 1, [0, 1], true),
          },
          {
            line: 10,
            caption: "Rule out index 0 and 1: `hi` moves to -1, left of every cell.",
            views: probe(B, 3, 0, 0, -1, null),
          },
          {
            line: 3,
            caption: "0 <= -1 is false: nothing is left in play.",
            result: { expr: "lo <= hi", value: false },
            ask: {
              kind: "choice",
              prompt: "Does the loop run again?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "lo <= hi", expected: "False" },
            },
            views: probe(B, 3, 0, 0, -1, null),
          },
          {
            line: 11,
            caption: "Return `None`: no product has code 3.",
            returns: null,
            views: probe(B, 3, 0, 0, -1, null),
          },
        ],
      },
      {
        id: "C",
        label: "nums = [1, 7, 7, 7, 12, 19], x = 10",
        program: "last-at-most",
        call: "last_at_most([1, 7, 7, 7, 12, 19], 10)",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "`lo` is 0 and `hi` is 6, one past the end: all six cells are in play.",
            views: probe(C, 10, 0, null, 6, [0, 5]),
          },
          {
            line: 3,
            caption: "0 < 6.",
            result: { expr: "lo < hi", value: true },
            views: probe(C, 10, 0, null, 6, [0, 5]),
          },
          {
            line: 4,
            caption: "The middle of 0..6 is 3.",
            views: probe(C, 10, 0, 3, 6, [0, 5]),
          },
          {
            line: 5,
            caption: "7 is not more than 10, so index 3 and everything before it is at most 10.",
            result: { expr: "nums[mid] > x", value: false },
            views: probe(C, 10, 0, 3, 6, [0, 5], true),
          },
          {
            line: 8,
            caption: "Rule out 0..3: `lo` moves to 4.",
            views: probe(C, 10, 4, 3, 6, [4, 5]),
          },
          {
            line: 3,
            caption: "4 < 6.",
            result: { expr: "lo < hi", value: true },
            views: probe(C, 10, 4, 3, 6, [4, 5]),
          },
          {
            line: 4,
            caption: "The middle of 4..6 is 5.",
            views: probe(C, 10, 4, 5, 6, [4, 5]),
          },
          {
            line: 5,
            caption: "19 is more than 10.",
            result: { expr: "nums[mid] > x", value: true },
            views: probe(C, 10, 4, 5, 6, [4, 5], true),
          },
          {
            line: 6,
            caption: "`hi` moves to 5: index 5 and everything after it is more than 10.",
            views: probe(C, 10, 4, 5, 5, [4, 4]),
          },
          {
            line: 3,
            caption: "4 < 5: one cell is left.",
            result: { expr: "lo < hi", value: true },
            views: probe(C, 10, 4, 5, 5, [4, 4]),
          },
          {
            line: 4,
            caption: "The middle of 4..5 is 4.",
            views: probe(C, 10, 4, 4, 5, [4, 4]),
          },
          {
            line: 5,
            caption: "12 is more than 10.",
            result: { expr: "nums[mid] > x", value: true },
            ask: {
              kind: "choice",
              prompt: "Is 12 more than 10, so that `hi` moves?",
              options: ["Yes, `hi` moves to 4", "No, `lo` moves to 5"],
              answer: "Yes, `hi` moves to 4",
              check: { expr: "nums[mid] > x", expected: "True" },
            },
            views: probe(C, 10, 4, 4, 5, [4, 4], true),
          },
          {
            line: 6,
            caption: "`hi` moves to 4 and meets `lo`: nothing is left in play.",
            views: probe(C, 10, 4, 4, 4, null),
          },
          {
            line: 3,
            caption: "4 < 4 is false, so the loop ends.",
            result: { expr: "lo < hi", value: false },
            ask: {
              kind: "value",
              prompt: "Which index does `lo` hold now?",
              answer: "4",
              check: { expr: "lo", expected: "4" },
            },
            views: probe(C, 10, 4, 4, 4, null),
          },
          {
            line: 9,
            caption: "`lo` is not 0, so at least one value is at most 10.",
            result: { expr: "lo == 0", value: false },
            views: probe(C, 10, 4, 4, 4, null),
          },
          {
            line: 11,
            caption: "Return the cell just before `lo`: 7, the last value at most 10.",
            returns: 7,
            views: probe(C, 10, 4, 4, 4, null),
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 704,
      title: "Binary Search",
      url: "https://leetcode.com/problems/binary-search/",
      difficulty: "easy",
      lists: ["NC"],
      reason: "The bare loop on a sorted array.",
    },
    {
      order: 2,
      number: 35,
      title: "Search Insert Position",
      url: "https://leetcode.com/problems/search-insert-position/",
      difficulty: "easy",
      lists: ["TI"],
      reason: "The boundary form: the first position that is at least the target.",
    },
    {
      order: 3,
      number: 74,
      title: "Search a 2D Matrix",
      url: "https://leetcode.com/problems/search-a-2d-matrix/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "The same search on a grid read as one sorted row, which mixes in index arithmetic.",
    },
  ],

  defence: [
    '"What has to be true of the input for your search to be correct, and where does your code rely on it?"',
    '"Why `lo < hi` and not `lo <= hi`, or the other way round, and what does `lo` hold when your loop ends?"',
    '"Walk me through your loop on an empty list, a list of one item, and a target larger than every item."',
    '"How many comparisons does your search make on a million items, and what would a linear scan cost?"',
  ],
} satisfies SubconceptInput;
