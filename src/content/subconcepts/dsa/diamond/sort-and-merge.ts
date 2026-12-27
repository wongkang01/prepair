// DSA-D2.1 Interval Merging and Scheduling: sort by start to merge, by end to keep the most.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.intervals.sort-and-merge",
  code: "DSA-D2.1",
  track: "dsa",
  tier: "diamond",
  subtier: 1,
  pattern: "Intervals",
  name: "Interval Merging and Scheduling",
  summary:
    "Sort intervals once, then make one pass that compares each with the last one kept: sorted by start to merge what overlaps, sorted by end to keep as many as possible without overlap.",
  buildsOn: [
    "dsa.recursion.divide-and-conquer-sorting",
    "dsa.array-patterns.single-pass-greedy",
    "dsa.python-in-depth.comprehensions-and-iteration-tools",
  ],
  followedBy: ["dsa.greedy.reach-and-partition-greedy"],

  triggers: ["overlapping", "meetings", "merge the ranges", "minimum number to remove"],

  primer: {
    body: [
      {
        kind: "text",
        text: "An interval is a start and an end. Two intervals overlap when each one starts before the other one ends. Settle the shared endpoint first: do `[2, 6]` and `[6, 9]` overlap? For closed ranges of points they share 6, so yes. For bookings that free a room at the moment they end, no. The answer decides between `<` and `<=`.",
      },
      {
        kind: "text",
        text: "Every question here starts with a sort, which costs O(n log n) and is usually the most expensive step. After it, one pass compares each interval with the last one kept, never with all of them.",
      },
      {
        kind: "text",
        text: "To merge, sort by start. If the next interval overlaps the last one kept, stretch the kept one so it covers both; otherwise the next one starts a new block. Be careful what the new end is.",
      },
      {
        kind: "text",
        text: "To keep as many intervals as possible with no two overlapping, sort by end. Keep an interval when it starts after the last kept one ends, and skip it otherwise. Work out for yourself why the one that finishes first is always a safe choice.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          # merge: sort by start, compare with kept[-1]
          # keep the most: sort by end, compare with the last end kept
          sorted(spans, key=lambda s: s[1])
        `,
      },
    ],
    links: [
      {
        title: "Intervals Overview",
        url: "https://www.hellointerview.com/learn/code/intervals/overview",
      },
      {
        title: "Can Attend Meetings",
        url: "https://www.hellointerview.com/learn/code/intervals/can-attend-meetings",
      },
      {
        title: "Merge Intervals",
        url: "https://www.hellointerview.com/learn/code/intervals/merge-intervals",
      },
      {
        title: "Insert Interval",
        url: "https://www.hellointerview.com/learn/code/intervals/insert-interval",
      },
      {
        title: "Non-Overlapping Intervals",
        url: "https://www.hellointerview.com/learn/code/intervals/non-overlapping-intervals",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "sort-compare-last",
        title: "Sort, compare with last",
        statement: "Sort by start and compare each interval with the last one kept.",
        opening:
          '"Merge `[[17, 26], [3, 8], [5, 12], [24, 30]]` by hand. What do you compare each interval with?"',
        level4:
          '"Sorted by start it is `[3, 8]`, `[5, 12]`, `[17, 26]`, `[24, 30]`. I keep `[3, 8]`; `[5, 12]` starts before 8, so the kept one becomes `[3, 12]`; `[17, 26]` starts after 12, so it starts a new block; `[24, 30]` overlaps it, giving `[17, 30]`. The answer is `[[3, 12], [17, 30]]`. I only compare with the last kept block, because after sorting every earlier block ends before that one starts. The sort is O(n log n) and the pass O(n), with O(n) for the output. Without the sort I would have to compare every pair, O(n squared)."',
        belowLevel4:
          "The player compares each interval with the next one in the input, or forgets to sort first.",
      },
      {
        id: "overlap-test",
        title: "Overlap test",
        statement:
          "State the overlap test for two intervals and its edge case at a shared endpoint.",
        opening:
          '"Bookings hold a room from their start up to their end. Write the test for whether `[a1, a2)` and `[b1, b2)` clash. Do `[125, 140)` and `[140, 165)` clash?"',
        level4:
          '"They clash when each starts before the other ends: `a1 < b2 and b1 < a2`. That covers either order and one booking inside the other, so I do not need four cases. `[125, 140)` and `[140, 165)` do not clash, because the first frees the room at 140, the moment the second needs it. If the ranges were closed, sharing the point 140, I would use `<=` and they would overlap. It is O(1). Testing whether a start falls inside the other interval also works, but only if I check both ways round."',
        belowLevel4:
          "The player tests only one direction, misses the case where one interval contains the other, or cannot say what happens at a shared endpoint.",
        followUps: [
          {
            when: "The player writes `a1 < b2` alone.",
            ask: '"Apply your test to `[310, 320)` and `[200, 230)`. What does it say?"',
          },
        ],
      },
      {
        id: "extend-max",
        title: "Extend with max",
        statement: "Merge by extending the end with `max`.",
        opening:
          '"After sorting, the kept interval is `[6, 27]` and the next one is `[11, 19]`. What is the kept interval after the step, and what goes wrong if the code writes the new end as 19?"',
        level4:
          '"It stays `[6, 27]`: `[11, 19]` lies inside it, and the new end is `max(27, 19)`, which is 27. Writing 19 would shrink the block to `[6, 19]`, lose 20 to 27, and could split off a later interval that starts at 23 and should have merged. Sorting by start only guarantees the starts come in order, not the ends, so an interval can end before the one kept. The step is O(1)."',
        belowLevel4:
          "The player overwrites the end with the new interval's end, or cannot give an input where that is wrong.",
      },
      {
        id: "earliest-end",
        title: "Earliest end first",
        statement:
          "Sort by end time and keep the interval that finishes first, and explain why that leaves the most room.",
        opening:
          '"From `[23, 41]`, `[24, 29]`, `[30, 33]`, `[31, 44]` and `[34, 39]`, keep as many as possible with no two overlapping. Which do you keep, and why is the one that finishes first always safe?"',
        level4:
          '"Sorted by end: `[24, 29]`, `[30, 33]`, `[34, 39]`, `[23, 41]`, `[31, 44]`. I keep `[24, 29]`, `[30, 33]` and `[34, 39]`, and the other two start before 39, so three. Take any best plan and swap its first interval for the one that ends first: the swap ends no later, so everything after it still fits. Repeating that argument, my k-th kept interval always ends no later than the k-th of any plan, so no plan can fit one more. It is O(n log n) for the sort. Picking the earliest start loses here, because `[23, 41]` starts first and blocks everything. Picking the shortest can lose too, when a short interval overlaps two others."',
        belowLevel4:
          "The player picks the shortest or earliest-starting interval, or uses the end order without being able to say why it works.",
      },
      {
        id: "choose-sort",
        title: "Which sort",
        statement: "Choose between sorting by start and sorting by end for a given question.",
        opening:
          '"Two questions about one list of shifts: for how many hours is at least one person on duty, and how few shifts can be cancelled so that no two overlap? Which sort does each need?"',
        level4:
          '"Hours on duty is a merge: sort by start, merge, add up the lengths of the blocks. The fewest cancellations is a scheduling question: sort by end, keep the most I can, and cancel the rest. Sorting by end for the merge can lose the start of a block that began earlier and ended later. Sorting by start for the schedule works only if, on a clash, I keep whichever ends sooner. Both are O(n log n)."',
        belowLevel4:
          "The player uses one sort for every interval question, or cannot say which question is a merge.",
      },
    ],
  },

  drills: [
    {
      id: "road-closures",
      type: "trace",
      title: "Merging road works on a motorway",
      subskills: ["sort-compare-last", "extend-max", "overlap-test"],
      prompt: [
        "Each road crew closes the motorway from one kilometre post to another, both posts included, so two closures that share a post join into one stretch. `closed_stretches(works)` returns each stretch as `[from, to, crews]`.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def closed_stretches(works):
            ordered = sorted(works)
            kept = []
            for a, b, crew in ordered:
                if kept and a <= kept[-1][1]:
                    kept[-1][1] = max(kept[-1][1], b)
                    kept[-1][2] += 1
                else:
                    kept.append([a, b, 1])
            return kept

        works = [(14, 18, "north"), (3, 7, "east"), (20, 25, "west"), (6, 9, "south"), (18, 19, "east"), (4, 5, "rail")]
        print(closed_stretches(works))
      `,
      checkpoints: [
        {
          question: "When `(4, 5, 'rail')` is merged, what does the `max` on line 6 give?",
          answer: "7. The rail closure lies inside the stretch from 3 to 7, so the end stays at 7.",
          check: {
            kind: "value",
            expr: "max(kept[-1][1], b)",
            expected: "7",
            at: { line: 6, when: "a == 4" },
          },
        },
        {
          question: "What is `kept` just before `(14, 18, 'north')` is compared?",
          answer: "`[[3, 9, 3]]`: the east, rail and south crews form one stretch.",
          check: {
            kind: "value",
            expr: "kept",
            expected: "[[3, 9, 3]]",
            at: { line: 5, when: "a == 14" },
          },
        },
        {
          question: "Is the test on line 5 true for `(18, 19, 'east')`?",
          answer:
            "True. It starts at post 18, where the north stretch ends, and closed ranges that share a post join.",
          check: {
            kind: "value",
            expr: "a <= kept[-1][1]",
            expected: "True",
            at: { line: 5, when: "a == 18" },
          },
        },
        {
          question: "How many times does line 9 start a new stretch?",
          answer: "3: at posts 3, 14 and 20.",
          check: { kind: "runs", line: 9, expected: 3 },
        },
        {
          question: "What is printed?",
          answer: "`[[3, 9, 3], [14, 19, 2], [20, 25, 1]]`",
          check: { kind: "stdout", expected: "[[3, 9, 3], [14, 19, 2], [20, 25, 1]]\n" },
        },
        {
          question:
            "Why is each closure compared only with `kept[-1]`, not with every stretch kept so far?",
          answer:
            "The closures come in order of their first post, so every earlier stretch ends before the last one starts. A new closure starts at or after the last stretch's start, so it can only reach the last stretch.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "one-projector",
      type: "trace",
      title: "Planning talks for one projector",
      subskills: ["earliest-end", "sort-compare-last"],
      prompt: [
        "A meetup has one projector. Each talk is `(title, start, end)` in minutes, and a talk uses the projector from its start up to its end. The next talk needs `gap` minutes of changeover after the last one kept. `plan(talks, gap)` keeps as many talks as it can.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def plan(talks, gap):
            ordered = sorted(talks, key=lambda t: t[2])
            kept = []
            free_at = None
            for title, start, end in ordered:
                if free_at is None or start >= free_at + gap:
                    kept.append(title)
                    free_at = end
            return kept

        talks = [("maps", 0, 50), ("bees", 10, 30), ("rust", 35, 60), ("jazz", 30, 45), ("kites", 60, 90), ("soup", 65, 80)]
        print(plan(talks, 5))
        print(plan(talks, 0))
      `,
      checkpoints: [
        {
          question: "In which order does the loop see the talks?",
          answer: "`bees`, `jazz`, `maps`, `rust`, `soup`, `kites`: by end time.",
          check: {
            kind: "value",
            expr: "[t[0] for t in ordered]",
            expected: "['bees', 'jazz', 'maps', 'rust', 'soup', 'kites']",
            at: { line: 3, hit: 1 },
          },
        },
        {
          question: "In the first call, what is `free_at` each time line 6 tests a talk?",
          answer: "`None`, 30, 30, 30, 60 and 80.",
          check: {
            kind: "value",
            expr: "free_at",
            expected: "[None, 30, 30, 30, 60, 80]",
            at: { line: 6, when: "gap == 5", hit: "all" },
          },
        },
        {
          question: "In the first call, why is `jazz` skipped although it starts when `bees` ends?",
          answer:
            "With a changeover of 5 minutes the projector is free from 35, and `jazz` starts at 30.",
          check: { kind: "judged" },
        },
        {
          question: "What is printed?",
          answer: "`['bees', 'rust', 'soup']`, then `['bees', 'jazz', 'soup']`.",
          check: {
            kind: "stdout",
            expected: "['bees', 'rust', 'soup']\n['bees', 'jazz', 'soup']\n",
          },
        },
        {
          question: "Across both calls, how many talks are kept?",
          answer: "6, three in each call.",
          check: { kind: "runs", line: 7, expected: 6 },
        },
        {
          question:
            "What would go wrong if the talks were sorted by start and each kept when it fits after the last one kept?",
          answer:
            "`maps` starts first and would be kept, holding the projector until 50, which shuts out `bees`, `jazz` and `rust`. Only `maps` and `kites` would fit, two instead of three.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "no-max",
      type: "predict",
      title: "watched without max",
      subskills: ["extend-max"],
      prompt: [
        "A video site logs the parts of a film a viewer played, as `(start, end)` in seconds; a part counts from its start up to its end, and parts that touch or overlap are merged. `watched(spans)` returns how many merged blocks there are and the total seconds watched.",
        "Give the output without running the code.",
      ],
      program: py`
        def watched(spans):
            blocks = []
            for start, end in sorted(spans):
                if blocks and start <= blocks[-1][1]:
                    blocks[-1][1] = end
                else:
                    blocks.append([start, end])
            total = 0
            for start, end in blocks:
                total += end - start
            return len(blocks), total

        print(watched([(35, 50), (0, 40), (60, 70), (10, 20)]))
      `,
      expected: { kind: "prints", stdout: "(3, 45)\n" },
      explanation: [
        "After sorting, `(10, 20)` lies inside `[0, 40]`. Line 5 overwrites the end with 20, so the block shrinks to `[0, 20]`.",
        "`(35, 50)` now looks separate, because 35 is after 20, so there are three blocks: `[0, 20]`, `[35, 50]` and `[60, 70]`, 45 seconds. The viewer really watched `[0, 50]` and `[60, 70]`, two blocks and 60 seconds.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints `(2, 60)`.",
          line: 5,
          replacement: "blocks[-1][1] = max(blocks[-1][1], end)",
          expected: { kind: "prints", stdout: "(2, 60)\n" },
        },
      ],
    },
    {
      id: "merge-by-end",
      type: "predict",
      title: "Open gaps from a merge sorted by end",
      subskills: ["choose-sort", "sort-compare-last"],
      prompt: [
        "A level crossing closes for each train, from one minute to another, both included. `open_gaps(closures)` merges the closures into blocks and returns each gap between two blocks, when the crossing is open, as `(from, to)`. It sorts the closures by their end instead of their start.",
        "Give the output without running the code.",
      ],
      program: py`
        def open_gaps(closures):
            kept = []
            for s, e in sorted(closures, key=lambda p: p[1]):
                if kept and s <= kept[-1][1]:
                    kept[-1][1] = max(kept[-1][1], e)
                else:
                    kept.append([s, e])
            gaps = []
            for i in range(1, len(kept)):
                gaps.append((kept[i - 1][1], kept[i][0]))
            return gaps

        print(open_gaps([(4, 6), (1, 2), (0, 9), (8, 12)]))
      `,
      expected: { kind: "prints", stdout: "[(2, 4)]\n" },
      explanation: [
        "By end the order is `(1, 2)`, `(4, 6)`, `(0, 9)`, `(8, 12)`. `(0, 9)` overlaps `[4, 6]`, but only the end is updated, so its start 0 is lost and the blocks are `[1, 2]` and `[4, 12]`.",
        "`[1, 2]` was kept as a separate block before `(0, 9)` arrived, and nothing goes back to it, so the program reports the crossing open from minute 2 to minute 4. In fact `(0, 9)` covers that time, and all four closures form one block, `[0, 12]`, with no gap. A merge needs the starts in order, so that the last block kept is the only one a new closure can reach.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints `[]`.",
          line: 3,
          replacement: "for s, e in sorted(closures):",
          expected: { kind: "prints", stdout: "[]\n" },
        },
      ],
    },
    {
      id: "three-rules",
      type: "predict",
      title: "Three rules for keeping slots",
      subskills: ["earliest-end", "choose-sort"],
      prompt: [
        "A climbing wall takes bookings as `(start, end)`; a booking holds the wall from its start up to its end. `keep_by(slots, key)` goes through the bookings in the order `key` gives and keeps each one that clashes with nothing kept so far. It is run with three keys: earliest start, shortest, and earliest end.",
        "Give the output without running the code.",
      ],
      program: py`
        def keep_by(slots, key):
            kept = []
            for s, e in sorted(slots, key=key):
                if all(e <= ks or s >= ke for ks, ke in kept):
                    kept.append((s, e))
            return kept

        slots = [(4, 7), (0, 14), (11, 13), (1, 5), (6, 11)]
        print(len(keep_by(slots, lambda p: p[0])))
        print(len(keep_by(slots, lambda p: p[1] - p[0])))
        print(keep_by(slots, lambda p: p[1]))
      `,
      expected: { kind: "prints", stdout: "1\n2\n[(1, 5), (6, 11), (11, 13)]\n" },
      explanation: [
        "Earliest start takes `(0, 14)` first, and it clashes with everything else.",
        "Shortest takes `(11, 13)`, then `(4, 7)`, which is short but clashes with both `(1, 5)` and `(6, 11)`, so two.",
        "Earliest end takes `(1, 5)`, `(6, 11)` and `(11, 13)`. The last two touch at 11, which is not a clash for bookings. Each choice leaves the wall free as early as possible, so it keeps three.",
        'Sorting by start can still work if, on a clash, you keep whichever booking ends sooner. It is the rule "keep the first to start" that fails.',
      ],
    },
    {
      id: "stays-ahead",
      type: "trace",
      title: "Why the earliest end stays ahead",
      subskills: ["earliest-end"],
      prompt: [
        "A tennis court takes bookings as `(start, end)` in hours, holding the court from start up to end. `greedy_ends(slots)` keeps bookings in order of end time and returns the end of each one it keeps. `other` is another valid plan for the same court, chosen by hand.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def greedy_ends(slots):
            ends = []
            free_at = None
            for start, end in sorted(slots, key=lambda s: s[1]):
                if free_at is None or start >= free_at:
                    free_at = end
                    ends.append(end)
            return ends


        slots = [(1, 9), (2, 4), (3, 6), (5, 8), (7, 12), (9, 11), (10, 14)]
        other = [(2, 4), (5, 8), (10, 14)]
        print(greedy_ends(slots))
        print([end for start, end in other])
      `,
      checkpoints: [
        {
          question: "In which order does line 5 test the bookings?",
          answer: "`(2, 4)`, `(3, 6)`, `(5, 8)`, `(1, 9)`, `(9, 11)`, `(7, 12)`, `(10, 14)`.",
          check: {
            kind: "value",
            expr: "(start, end)",
            expected: "[(2, 4), (3, 6), (5, 8), (1, 9), (9, 11), (7, 12), (10, 14)]",
            at: { line: 5, hit: "all" },
          },
        },
        {
          question: "How many bookings does the greedy keep?",
          answer: "3, so 4 are skipped.",
          check: { kind: "runs", line: 6, expected: 3 },
        },
        {
          question: "What is printed?",
          answer: "`[4, 8, 11]`, then `[4, 8, 14]`.",
          check: { kind: "stdout", expected: "[4, 8, 11]\n[4, 8, 14]\n" },
        },
        {
          question:
            "Compare the lists position by position. Why can the greedy's k-th end never be later than the k-th end of any valid plan?",
          answer:
            "For k = 1 the greedy takes the earliest end of all. If its k-th end is no later than the other plan's, the other plan's next booking starts after that, so it was free for the greedy too, and the greedy takes the earliest-ending booking it can. So its next end is no later either.",
          check: { kind: "judged" },
        },
        {
          question: "Why does that mean no plan can keep more bookings than the greedy?",
          answer:
            "If a plan had one more booking than the greedy, that booking would start after the plan's last end, which is no earlier than the greedy's last end. The greedy would then have found it too.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "clash",
      type: "implement",
      title: "clash(a, b, gap)",
      subskills: ["overlap-test"],
      prompt: [
        "A meeting room is booked as `(start, end)` in minutes; a booking holds the room from its start up to its end. After a booking the room needs `gap` minutes of cleaning before the next one can start.",
        "Write `clash(a, b, gap)`, which returns `True` when bookings `a` and `b` cannot both go in the room, in either order, and `False` otherwise. Use no loops.",
      ],
      starter: py`
        def clash(a, b, gap):
            pass
      `,
      forbidden: ["for", "while"],
      tests: [
        { call: "clash((0, 30), (30, 60), 0)", expected: "False" },
        { call: "clash((0, 30), (30, 60), 10)", expected: "True" },
        { call: "clash((0, 30), (40, 60), 10)", expected: "False" },
        { call: "clash((40, 60), (0, 30), 10)", expected: "False" },
        { call: "clash((50, 70), (0, 45), 10)", expected: "True" },
        { call: "clash((0, 100), (20, 30), 0)", expected: "True" },
        { call: "clash((20, 30), (0, 100), 5)", expected: "True" },
        { call: "clash((0, 10), (11, 20), 0)", expected: "False" },
      ],
      reference: py`
        def clash(a, b, gap):
            return a[0] < b[1] + gap and b[0] < a[1] + gap
      `,
      alsoAccepted: [
        py`
          def clash(a, b, gap):
              if a[0] > b[0]:
                  a, b = b, a
              return b[0] < a[1] + gap
        `,
      ],
      wrong: [
        {
          why: "Leaves out the cleaning time, so bookings that touch or are a few minutes apart pass.",
          code: py`
            def clash(a, b, gap):
                return a[0] < b[1] and b[0] < a[1]
          `,
        },
        {
          why: "Adds the cleaning time after `a` only, so it misses a clash when `b` comes first.",
          code: py`
            def clash(a, b, gap):
                return a[0] < b[1] and b[0] < a[1] + gap
          `,
        },
        {
          why: "Uses `<=`, so two bookings exactly `gap` apart are treated as a clash.",
          code: py`
            def clash(a, b, gap):
                return a[0] <= b[1] + gap and b[0] <= a[1] + gap
          `,
        },
        {
          why: "Checks only whether `b` starts inside `a`, so it misses `a` starting inside `b` and `a` inside `b`.",
          code: py`
            def clash(a, b, gap):
                return a[0] <= b[0] < a[1] + gap
          `,
        },
      ],
    },
    {
      id: "reserved-seats",
      type: "implement",
      title: "The merge step of reserved_seats",
      subskills: ["extend-max", "sort-compare-last"],
      prompt: [
        "A theatre takes reservations as ranges of seat numbers, `(first, last)`, both seats included. Ranges can overlap. `reserved_seats(ranges)` returns how many different seats are reserved.",
        "The sort and the count are written. Write the body of the loop: add the range to `blocks`, merging it into the last block when they share a seat.",
      ],
      starter: py`
        def reserved_seats(ranges):
            blocks = []
            for first, last in sorted(ranges):
                pass
            count = 0
            for first, last in blocks:
                count += last - first + 1
            return count
      `,
      tests: [
        { call: "reserved_seats([(3, 7), (5, 9)])", expected: "7" },
        { call: "reserved_seats([(3, 7), (7, 9)])", expected: "7" },
        { call: "reserved_seats([(10, 12), (1, 4)])", expected: "7" },
        { call: "reserved_seats([(1, 20), (4, 6)])", expected: "20" },
        { call: "reserved_seats([])", expected: "0" },
        { call: "reserved_seats([(5, 5)])", expected: "1" },
        { call: "reserved_seats([(1, 2), (5, 6), (6, 9)])", expected: "7" },
        { call: "reserved_seats([(8, 9), (1, 3), (2, 8)])", expected: "9" },
      ],
      reference: py`
        def reserved_seats(ranges):
            blocks = []
            for first, last in sorted(ranges):
                if blocks and first <= blocks[-1][1]:
                    blocks[-1][1] = max(blocks[-1][1], last)
                else:
                    blocks.append([first, last])
            count = 0
            for first, last in blocks:
                count += last - first + 1
            return count
      `,
      alsoAccepted: [
        py`
          def reserved_seats(ranges):
              blocks = []
              for first, last in sorted(ranges):
                  if blocks and first <= blocks[-1][1] + 1:
                      blocks[-1][1] = max(blocks[-1][1], last)
                  else:
                      blocks.append([first, last])
              count = 0
              for first, last in blocks:
                  count += last - first + 1
              return count
        `,
      ],
      wrong: [
        {
          why: "Overwrites the end without `max`, so a range inside the last block cuts it short.",
          code: py`
            def reserved_seats(ranges):
                blocks = []
                for first, last in sorted(ranges):
                    if blocks and first <= blocks[-1][1]:
                        blocks[-1][1] = last
                    else:
                        blocks.append([first, last])
                count = 0
                for first, last in blocks:
                    count += last - first + 1
                return count
          `,
        },
        {
          why: "Uses `<`, so two ranges that share one seat are kept apart and that seat is counted twice.",
          code: py`
            def reserved_seats(ranges):
                blocks = []
                for first, last in sorted(ranges):
                    if blocks and first < blocks[-1][1]:
                        blocks[-1][1] = max(blocks[-1][1], last)
                    else:
                        blocks.append([first, last])
                count = 0
                for first, last in blocks:
                    count += last - first + 1
                return count
          `,
        },
        {
          why: "Compares with the first block instead of the last, so once there are two blocks nothing merges.",
          code: py`
            def reserved_seats(ranges):
                blocks = []
                for first, last in sorted(ranges):
                    if blocks and first <= blocks[0][1]:
                        blocks[0][1] = max(blocks[0][1], last)
                    else:
                        blocks.append([first, last])
                count = 0
                for first, last in blocks:
                    count += last - first + 1
                return count
          `,
        },
      ],
    },
    {
      id: "merge-or-schedule",
      type: "trigger",
      title: "Eight statements about times and ranges",
      subskills: ["choose-sort"],
      prompt: [
        "Each statement is shown without a label.",
        'Label it "merge" or "schedule" if it is an interval question, or name the pattern it needs instead, and give the words that decided it.',
      ],
      statements: [
        {
          text: "A calendar app shades the free stretches of a person's working day between meetings, and the meetings are often overlapping.",
          answer: "Merge",
          subconcept: "dsa.intervals.sort-and-merge",
          why: '"Meetings" that are "overlapping", and the free stretches are what the merged blocks leave: sort by start and merge.',
        },
        {
          text: "A genome viewer gets read positions as start and end pairs, has to merge the ranges, and reports how many bases are covered at least once.",
          answer: "Merge",
          subconcept: "dsa.intervals.sort-and-merge",
          why: '"Merge the ranges" asks for coverage, so sort by start and extend the last region.',
        },
        {
          text: "A clinic's one nurse has a list of appointments with start and end times and needs 10 minutes between patients. What is the minimum number to remove so that the rest can all be seen?",
          answer: "Schedule: keep as many as fit",
          subconcept: "dsa.intervals.sort-and-merge",
          why: '"Minimum number to remove" means keep as many as possible: sort by end, keep each that fits after the last kept end plus the 10 minutes.',
        },
        {
          text: "A single meeting room has more requests than it can hold. Accept as many meetings as possible.",
          answer: "Schedule: keep as many as fit",
          subconcept: "dsa.intervals.sort-and-merge",
          why: '"As many meetings as possible" in one room: keep the one that finishes first.',
        },
        {
          text: "A film fan wants to watch as many festival screenings as possible, one at a time, each from start to finish.",
          answer: "Schedule: keep as many as fit",
          subconcept: "dsa.intervals.sort-and-merge",
          why: "Screenings that cannot overlap and a count to maximise: sort by end.",
        },
        {
          text: "Lectures come with start and end times, and each one is put in the earliest available room; a new room opens only when none is free.",
          answer: "Heap scheduling: open rooms as needed",
          subconcept: "dsa.heaps.heap-scheduling-and-k-way-merge",
          why: '"Earliest available" room, asked again for every lecture, is a heap of the times rooms become free, DSA-M7.1.',
        },
        {
          text: "Security guards each watch one stretch of a long fence. Choose the fewest guards that cover the whole range of the fence.",
          answer: "Reach greedy",
          subconcept: "dsa.greedy.reach-and-partition-greedy",
          why: '"Cover the whole range" with the fewest pieces tracks the farthest reach, DSA-M4.1, not a merge or a schedule.',
        },
        {
          text: "Five shops each send a list of sale times, already in order. Merge the k sorted lists into one timeline.",
          answer: "K-way merge",
          subconcept: "dsa.heaps.heap-scheduling-and-k-way-merge",
          why: '"Merge the k sorted lists" of single times, not ranges: a heap holding the next time from each list, DSA-M7.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "bars", type: "intervals" }],
    programs: [
      {
        id: "stretches",
        code: py`
          def closed_stretches(works):
              ordered = sorted(works)
              kept = []
              for a, b, crew in ordered:
                  if kept and a <= kept[-1][1]:
                      kept[-1][1] = max(kept[-1][1], b)
                      kept[-1][2] += 1
                  else:
                      kept.append([a, b, 1])
              return kept
        `,
        bind: [
          {
            type: "intervals",
            rows: [
              { name: "sorted", expr: "[(w[0], w[1]) for w in ordered]" },
              { name: "kept", expr: "[(k[0], k[1]) for k in kept]" },
            ],
          },
        ],
      },
      {
        id: "plan-slots",
        code: py`
          def plan_slots(slots, gap):
              ordered = sorted(slots, key=lambda s: s[1])
              kept = []
              dropped = []
              for start, end in ordered:
                  if not kept or start >= kept[-1][1] + gap:
                      kept.append((start, end))
                  else:
                      dropped.append((start, end))
              return kept
        `,
        bind: [
          {
            type: "intervals",
            rows: [
              { name: "sorted by end", expr: "ordered" },
              { name: "kept", expr: "kept" },
              { name: "dropped", expr: "dropped" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "Merge six road closures",
        program: "stretches",
        call: 'closed_stretches([(10, 13, "gas"), (1, 5, "rail"), (2, 3, "bus"), (13, 16, "tram"), (6, 8, "road"), (15, 21, "gas")])',
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Sort the closures by their first post.",
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                      },
                      {
                        start: 2,
                        end: 3,
                      },
                      {
                        start: 6,
                        end: 8,
                      },
                      {
                        start: 10,
                        end: 13,
                      },
                      {
                        start: 13,
                        end: 16,
                      },
                      {
                        start: 15,
                        end: 21,
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The first closure, [1, 5], starts the first stretch.",
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                        mark: "active",
                      },
                      {
                        start: 2,
                        end: 3,
                      },
                      {
                        start: 6,
                        end: 8,
                      },
                      {
                        start: 10,
                        end: 13,
                      },
                      {
                        start: 13,
                        end: 16,
                      },
                      {
                        start: 15,
                        end: 21,
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                        mark: "kept",
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "[2, 3] lies inside [1, 5], so `max` keeps the end at 5.",
            ask: {
              kind: "value",
              prompt: "What is the end of the kept stretch after this step?",
              answer: "5",
              check: {
                expr: "kept[-1][1]",
                expected: "5",
              },
            },
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                      },
                      {
                        start: 2,
                        end: 3,
                        mark: "active",
                      },
                      {
                        start: 6,
                        end: 8,
                      },
                      {
                        start: 10,
                        end: 13,
                      },
                      {
                        start: 13,
                        end: 16,
                      },
                      {
                        start: 15,
                        end: 21,
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                        mark: "merged",
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption:
              "[6, 8] starts after post 5, where the last stretch ends, so it starts a new stretch.",
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                      },
                      {
                        start: 2,
                        end: 3,
                      },
                      {
                        start: 6,
                        end: 8,
                        mark: "active",
                      },
                      {
                        start: 10,
                        end: 13,
                      },
                      {
                        start: 13,
                        end: 16,
                      },
                      {
                        start: 15,
                        end: 21,
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                      },
                      {
                        start: 6,
                        end: 8,
                        mark: "kept",
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption:
              "[10, 13] starts after post 8, where the last stretch ends, so it starts a new stretch.",
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                      },
                      {
                        start: 2,
                        end: 3,
                      },
                      {
                        start: 6,
                        end: 8,
                      },
                      {
                        start: 10,
                        end: 13,
                        mark: "active",
                      },
                      {
                        start: 13,
                        end: 16,
                      },
                      {
                        start: 15,
                        end: 21,
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                      },
                      {
                        start: 6,
                        end: 8,
                      },
                      {
                        start: 10,
                        end: 13,
                        mark: "kept",
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption:
              "[13, 16] shares post 13 with the last stretch, so it joins and the end moves to 16.",
            ask: {
              kind: "choice",
              prompt: "Does [13, 16] join the last stretch or start a new one?",
              options: ["Join", "New stretch"],
              answer: "Join",
              check: {
                expr: "len(kept)",
                expected: "3",
              },
            },
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                      },
                      {
                        start: 2,
                        end: 3,
                      },
                      {
                        start: 6,
                        end: 8,
                      },
                      {
                        start: 10,
                        end: 13,
                      },
                      {
                        start: 13,
                        end: 16,
                        mark: "active",
                      },
                      {
                        start: 15,
                        end: 21,
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                      },
                      {
                        start: 6,
                        end: 8,
                      },
                      {
                        start: 10,
                        end: 16,
                        mark: "merged",
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "[15, 21] starts before post 16, so it joins and the end moves to 21.",
            ask: {
              kind: "value",
              prompt: "What is the end of the last stretch after this step?",
              answer: "21",
              check: {
                expr: "kept[-1][1]",
                expected: "21",
              },
            },
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                      },
                      {
                        start: 2,
                        end: 3,
                      },
                      {
                        start: 6,
                        end: 8,
                      },
                      {
                        start: 10,
                        end: 13,
                      },
                      {
                        start: 13,
                        end: 16,
                      },
                      {
                        start: 15,
                        end: 21,
                        mark: "active",
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [
                      {
                        start: 1,
                        end: 5,
                      },
                      {
                        start: 6,
                        end: 8,
                      },
                      {
                        start: 10,
                        end: 21,
                        mark: "merged",
                      },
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
        label: "Keep the most slots, gap 1",
        program: "plan-slots",
        call: "plan_slots([(3, 9), (0, 4), (5, 7), (8, 12), (1, 2), (10, 11)], 1)",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "Sort the slots by end time.",
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted by end",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                      },
                      {
                        start: 0,
                        end: 4,
                      },
                      {
                        start: 5,
                        end: 7,
                      },
                      {
                        start: 3,
                        end: 9,
                      },
                      {
                        start: 10,
                        end: 11,
                      },
                      {
                        start: 8,
                        end: 12,
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [],
                  },
                  {
                    name: "dropped",
                    bars: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Nothing is kept yet, so keep [1, 2].",
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted by end",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                        mark: "active",
                      },
                      {
                        start: 0,
                        end: 4,
                      },
                      {
                        start: 5,
                        end: 7,
                      },
                      {
                        start: 3,
                        end: 9,
                      },
                      {
                        start: 10,
                        end: 11,
                      },
                      {
                        start: 8,
                        end: 12,
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                        mark: "kept",
                      },
                    ],
                  },
                  {
                    name: "dropped",
                    bars: [],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "[0, 4] starts at 0, before 2 plus the gap of 1, so drop it.",
            ask: {
              kind: "choice",
              prompt: "Keep or drop [0, 4]?",
              options: ["Keep", "Drop"],
              answer: "Drop",
              check: {
                expr: "(0, 4) in dropped",
                expected: "True",
              },
            },
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted by end",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                      },
                      {
                        start: 0,
                        end: 4,
                        mark: "active",
                      },
                      {
                        start: 5,
                        end: 7,
                      },
                      {
                        start: 3,
                        end: 9,
                      },
                      {
                        start: 10,
                        end: 11,
                      },
                      {
                        start: 8,
                        end: 12,
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                      },
                    ],
                  },
                  {
                    name: "dropped",
                    bars: [
                      {
                        start: 0,
                        end: 4,
                        mark: "dropped",
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "[5, 7] starts at 5, no earlier than 2 plus the gap of 1, so keep it.",
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted by end",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                      },
                      {
                        start: 0,
                        end: 4,
                      },
                      {
                        start: 5,
                        end: 7,
                        mark: "active",
                      },
                      {
                        start: 3,
                        end: 9,
                      },
                      {
                        start: 10,
                        end: 11,
                      },
                      {
                        start: 8,
                        end: 12,
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                      },
                      {
                        start: 5,
                        end: 7,
                        mark: "kept",
                      },
                    ],
                  },
                  {
                    name: "dropped",
                    bars: [
                      {
                        start: 0,
                        end: 4,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "[3, 9] starts at 3, before 7 plus the gap of 1, so drop it.",
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted by end",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                      },
                      {
                        start: 0,
                        end: 4,
                      },
                      {
                        start: 5,
                        end: 7,
                      },
                      {
                        start: 3,
                        end: 9,
                        mark: "active",
                      },
                      {
                        start: 10,
                        end: 11,
                      },
                      {
                        start: 8,
                        end: 12,
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                      },
                      {
                        start: 5,
                        end: 7,
                      },
                    ],
                  },
                  {
                    name: "dropped",
                    bars: [
                      {
                        start: 0,
                        end: 4,
                      },
                      {
                        start: 3,
                        end: 9,
                        mark: "dropped",
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "[10, 11] starts at 10, no earlier than 7 plus the gap of 1, so keep it.",
            ask: {
              kind: "choice",
              prompt: "Keep or drop [10, 11]?",
              options: ["Keep", "Drop"],
              answer: "Keep",
              check: {
                expr: "(10, 11) in kept",
                expected: "True",
              },
            },
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted by end",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                      },
                      {
                        start: 0,
                        end: 4,
                      },
                      {
                        start: 5,
                        end: 7,
                      },
                      {
                        start: 3,
                        end: 9,
                      },
                      {
                        start: 10,
                        end: 11,
                        mark: "active",
                      },
                      {
                        start: 8,
                        end: 12,
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                      },
                      {
                        start: 5,
                        end: 7,
                      },
                      {
                        start: 10,
                        end: 11,
                        mark: "kept",
                      },
                    ],
                  },
                  {
                    name: "dropped",
                    bars: [
                      {
                        start: 0,
                        end: 4,
                      },
                      {
                        start: 3,
                        end: 9,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "[8, 12] starts at 8, before 11 plus the gap of 1, so drop it.",
            views: [
              {
                type: "intervals",
                rows: [
                  {
                    name: "sorted by end",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                      },
                      {
                        start: 0,
                        end: 4,
                      },
                      {
                        start: 5,
                        end: 7,
                      },
                      {
                        start: 3,
                        end: 9,
                      },
                      {
                        start: 10,
                        end: 11,
                      },
                      {
                        start: 8,
                        end: 12,
                        mark: "active",
                      },
                    ],
                  },
                  {
                    name: "kept",
                    bars: [
                      {
                        start: 1,
                        end: 2,
                      },
                      {
                        start: 5,
                        end: 7,
                      },
                      {
                        start: 10,
                        end: 11,
                      },
                    ],
                  },
                  {
                    name: "dropped",
                    bars: [
                      {
                        start: 0,
                        end: 4,
                      },
                      {
                        start: 3,
                        end: 9,
                      },
                      {
                        start: 8,
                        end: 12,
                        mark: "dropped",
                      },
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
      number: 56,
      title: "Merge Intervals",
      url: "https://leetcode.com/problems/merge-intervals/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Sort by start and extend the last interval kept.",
    },
    {
      order: 2,
      number: 435,
      title: "Non-overlapping Intervals",
      url: "https://leetcode.com/problems/non-overlapping-intervals/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "Sort by end and keep the interval that finishes first.",
    },
  ],

  defence: [
    '"Why sort by start to merge and by end to keep the most?"',
    '"What does your overlap test do with two intervals that share an endpoint, and why?"',
    '"What is the time and space complexity, and which step dominates?"',
    '"Give an input where keeping the interval that starts first gives the wrong count."',
  ],
} satisfies SubconceptInput;
