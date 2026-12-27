// DSA-M4.1 Reach and Partition Greedy: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.greedy.reach-and-partition-greedy",
  code: "DSA-M4.1",
  track: "dsa",
  tier: "master",
  subtier: 3,
  pattern: "Greedy",
  name: "Reach and Partition Greedy",
  summary:
    "Scan once while tracking how far the current choice can reach, and commit only when the scan forces it: at the end of the current range, when a running total goes negative, or at the last position of every label seen. Prove the rule, or fall back to DP.",
  buildsOn: [
    "dsa.array-patterns.single-pass-greedy",
    "dsa.intervals.sort-and-merge",
    "dsa.dynamic-programming.one-dimensional-dp",
  ],
  followedBy: [],

  triggers: [
    "minimum number of jumps",
    "complete the circuit",
    "as many parts as possible",
    "cover the whole range",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A reach greedy scans with two marks: `end`, the last index the committed moves surely reach, and `far`, the best reach of any index up to `end`. Arriving at `end`, it commits a move and sets `end` to `far`; if `far` is no further, it is stuck. With absolute reaches `[1, 2, 4, 4, 4]`, moves are committed at indices 0, 1 and 2.",
      },
      {
        kind: "text",
        text: "A running-total greedy keeps a candidate start and its total. When the total drops below zero at index j, every start from the candidate to j fails, so the next candidate is j + 1: with gains `[1, -3, 2, 2]`, the scan restarts at 2. Why the skipped starts fail is yours to work out.",
      },
      {
        kind: "text",
        text: "To cut a sequence into the most parts with each label in one part, record each label's last index. Then scan, stretching the part's end to the last index of each label met, and cut on reaching it: `a b a c` starts with the part `a b a`.",
      },
      {
        kind: "text",
        text: "A greedy rule needs an argument. Stays ahead: after k steps the greedy is as far along as any plan. Exchange: a best answer can be turned, one choice at a time, into the greedy one without loss. When a counterexample beats the rule, or hidden costs appear, use DP.",
      },
    ],
    links: [
      {
        title: "Gas Station",
        url: "https://www.hellointerview.com/learn/code/greedy/gas-station",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "reach-commit",
        title: "Commit at the range end",
        statement: "Track the farthest reach and commit when the current range is used up.",
        opening:
          '"From index i you may move to any index up to `top[i]`, and `top = [1, 3, 3, 4, 6, 6, 6]`. How many moves to the last index, and at which indices do you commit them?"',
        level4:
          '"Four moves, committed at indices 0, 1, 3 and 4. I keep `end`, the last index my committed moves are sure to reach, and `far`, the best reach of any index up to `end`. Every index updates `far`; when I arrive at `end`, I must take another move, so I commit and set `end` to `far`. Waiting until `end` is what makes it right: by then I have seen every index the current moves could land on, so the next move starts from the best of them. It is one pass, O(n) time and O(1) space. The edge case is a stall: if `far` is still no further than `end` when I reach it, nothing gets past, so I return a failure. The alternative is BFS over indices by number of moves, which gives the same answer but touches every edge, O(n times the reach)."',
        belowLevel4:
          "The player commits a move whenever `far` grows, or always jumps to the farthest index instead of the index that reaches farthest.",
        followUps: [
          {
            when: "The player commits a move every time `far` improves.",
            ask: '"Count the commits your rule makes on `[1, 3, 3, 4, 6, 6, 6]`. Can two improvements inside one range need two moves?"',
          },
        ],
      },
      {
        id: "reset-start",
        title: "Reset the start",
        statement:
          "Reset the starting candidate when a running total drops below zero, and justify the reset.",
        opening:
          '"Net gains along a line of pads are `[-1, 4, -6, 2, 3]`. Which start does the scan end on, and why may it skip index 2 without testing it?"',
        level4:
          '"It resets at index 0 and again at index 2, and ends on start 3. The candidate 1 had a total of 4 going into index 2 and still dropped below zero there. Any start between the candidate and the failing index throws away a prefix whose total was not negative, so it reaches index 2 with less, and fails there or sooner. That is why the next candidate is the failing index plus one. It is one pass, O(n), against O(n squared) for testing every start. Edge cases: if the last reset is at the final index, no start works; and on a loop I also need the overall total to be at least zero, because the reset argument only covers the stretch after the candidate."',
        belowLevel4:
          "The player resets to `start + 1` and rescans, or cannot say why the starts in between are safe to skip.",
        followUps: [
          {
            when: "The player says the scan must try every start to be sure.",
            ask: '"Start 1 carried 4 into index 2 and failed. What does start 2 carry into index 2?"',
          },
        ],
      },
      {
        id: "last-positions",
        title: "Last positions",
        statement: "Precompute last positions to decide where a part can end.",
        opening:
          '"Split `z y z x w x v` into as many parts as possible so that each letter sits in one part. Where are the cuts?"',
        level4:
          '"After the second z, after the second x, and after v: `z y z`, `x w x`, `v`. First I record the last index of each letter in one pass. Then I scan and stretch the current end to the last index of every letter I meet; when the scan reaches that end, every letter in the part has finished, so I cut. The first cut is the earliest any valid split can make, so cutting there leaves the most room for the rest. It is O(n) time and O(k) space for k distinct letters. Without the table I would search ahead for each letter, which is O(n squared). A sequence where the first letter also comes last gives one part, which is correct."',
        belowLevel4:
          "The player cuts where the current letter last appears and forgets that an earlier letter in the part may run further.",
      },
      {
        id: "proof",
        title: "Prove the rule",
        statement: 'Give an exchange argument or a "stays ahead" argument for the rule.',
        opening:
          '"Prove that committing at `end` and moving `end` to `far` uses the fewest moves. Then prove that cutting as soon as the scan reaches the part\'s end gives the most parts."',
        level4:
          '"For moves, stays ahead: by induction, after k moves the greedy `end` is at least as far as any index another plan can stand on after k moves. It holds at 0; if some plan stands at p after k + 1 moves, it came from an index q reached after k moves, q is at most the greedy `end`, so the greedy `far` covers p. So if any plan reaches the last index in k moves, the greedy does too. For parts, exchange: in any valid split the first part must contain every index up to the greedy end, so its first cut is there or later. Moving that cut back to the greedy end keeps the split valid and the count the same, and the same step applies to the rest. A rule with no such argument I test on small cases against brute force before trusting it."',
        belowLevel4:
          'The player says "it is greedy so it is optimal", or checks a few examples and calls that a proof.',
        followUps: [
          {
            when: "The player gives examples instead of an argument.",
            ask: '"What would a counterexample have to look like? Show why one cannot exist."',
          },
        ],
      },
      {
        id: "dp-fallback",
        title: "Fall back to DP",
        statement: "Fall back to DP when no safe greedy rule is found.",
        opening:
          '"Same moves, but a move longer than 3 indices now costs 3, and a move of 3 or fewer costs 1. You want the cheapest route to the last index. Do you keep the greedy?"',
        level4:
          '"No. The reach rule counts moves, and here a long move costs three short ones, so the fewest moves need not be the cheapest. I look for a counterexample first: with `top = [5, 1, 2, 5, 4, 5]` the greedy takes one long move from 0 to 5 for 3, while 0 to 3 and 3 to 5 cost 1 each. Then DP: `best[i]` is the smallest `best[j]` plus the cost of the move from j to i, over earlier j that reach i, with `best[0] = 0` and unreachable indices left as None so they never win. That is O(n squared), or O(n times k) if a move spans at most k indices. If every move cost the same, the greedy would be safe again, because cost would just count moves."',
        belowLevel4:
          "The player keeps the greedy rule because it worked for the unweighted version, or cannot name the DP state.",
      },
    ],
  },

  drills: [
    {
      id: "relay-legs",
      type: "trace",
      title: "fewest_legs on relay posts",
      subskills: ["reach-commit"],
      prompt: [
        "A parcel is relayed along a row of posts. From post `i`, one rider can carry it to any post from `i + 1` up to post `reach[i]`. `fewest_legs` returns the fewest riders needed to get it from post 0 to the last post, or `None` if it cannot get there.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def fewest_legs(reach):
            last = len(reach) - 1
            legs = 0
            end = 0
            far = 0
            for i in range(last):
                far = max(far, reach[i])
                if i == end:
                    if far <= i:
                        return None
                    legs += 1
                    end = far
            return legs


        print(fewest_legs([2, 4, 1, 5, 6, 5, 8, 8, 8]))
        print(fewest_legs([1, 3, 2, 3, 6, 6, 6]))
      `,
      checkpoints: [
        {
          question: "In the first call, give `(end, far, legs)` after each index's turn.",
          answer:
            "`(2, 2, 1)`, `(2, 4, 1)`, `(4, 4, 2)`, `(4, 5, 2)`, `(6, 6, 3)`, `(6, 6, 3)`, `(8, 8, 4)`, `(8, 8, 4)`.",
          check: {
            kind: "value",
            expr: "(end, far, legs)",
            expected:
              "[(2, 2, 1), (2, 4, 1), (4, 4, 2), (4, 5, 2), (6, 6, 3), (6, 6, 3), (8, 8, 4), (8, 8, 4)]",
            at: { line: 6, when: "reach[0] == 2 and loop_index(6) >= 1", hit: "all" },
          },
        },
        {
          question: "At which indices does the first call commit a leg?",
          answer: "0, 2, 4 and 6.",
          check: {
            kind: "value",
            expr: "i",
            expected: "[0, 2, 4, 6]",
            at: { line: 11, when: "reach[0] == 2", hit: "all" },
          },
        },
        {
          question: "At which index does the second call give up?",
          answer: "3: the scan arrives at `end` 3 and `far` is still 3.",
          check: { kind: "value", expr: "i", expected: "3", at: { line: 10 } },
        },
        {
          question: "What is printed?",
          answer: "`4`, then `None`.",
          check: { kind: "stdout", expected: "4\nNone\n" },
        },
        {
          question:
            "At index 3 of the first call `far` grows to 5, but no leg is committed until index 4. Why wait?",
          answer:
            "Index 3 is still inside the range the committed legs cover, and index 4 might reach further still. Committing at `end` means the next leg starts from the best of every post it could start from.",
          check: { kind: "judged" },
        },
        {
          question: "How many times does line 7 run in the first call?",
          answer: "8, once per post but the last. The scan is O(n) time and O(1) extra space.",
          check: { kind: "runs", line: 7, when: "reach[0] == 2", expected: 8 },
        },
      ],
    },
    {
      id: "longest-hop",
      type: "predict",
      title: "Always take the longest hop",
      subskills: ["reach-commit", "proof"],
      prompt: [
        "`reach[i]` is the furthest post reachable from post `i`. `longest_hop` always jumps as far as it can from each post; `fewest_legs` scans each leg for the best next reach.",
        "Give the output without running the code.",
      ],
      program: py`
        def longest_hop(reach):
            pos, legs = 0, 0
            while pos < len(reach) - 1:
                if reach[pos] <= pos:
                    return None
                pos = reach[pos]
                legs += 1
            return legs


        def fewest_legs(reach):
            last = len(reach) - 1
            legs, end, far = 0, 0, 0
            for i in range(last):
                far = max(far, reach[i])
                if i == end:
                    if far <= i:
                        return None
                    legs += 1
                    end = far
            return legs


        a = [2, 5, 3, 4, 5, 6]
        b = [3, 2, 5, 3, 6, 8, 7, 8, 8]
        print(longest_hop(a), fewest_legs(a))
        print(longest_hop(b), fewest_legs(b))
      `,
      expected: { kind: "prints", stdout: "4 2\nNone 3\n" },
      explanation: [
        "On `a`, the longest hop from post 0 lands on post 2, which reaches only 3, then 4, then 5: four legs. Stopping at post 1, which reaches 5, needs two.",
        "On `b`, the longest hop from post 0 lands on post 3, which reaches no further than itself, so the rule is stuck, while three legs through posts 2 and 5 get there.",
        "The rule judges a post by how far this leg goes, not by how far the next leg can go from it.",
      ],
      followUps: [
        {
          question:
            "Replace line 6 so the walk lands on the post in range that reaches farthest, or on the last post when it is in range.",
          line: 6,
          replacement:
            "if reach[pos] >= len(reach) - 1:\n    pos = len(reach) - 1\nelse:\n    pos = max(range(pos + 1, reach[pos] + 1), key=lambda j: reach[j])",
          expected: { kind: "prints", stdout: "2 2\n3 3\n" },
        },
      ],
    },
    {
      id: "battery-walk",
      type: "trace",
      title: "first_safe_start along charging pads",
      subskills: ["reset-start"],
      prompt: [
        "A robot walks a line of pads from left to right and ends at the last pad. `gain[i]` is the charge it gains at pad `i` minus the charge it spends leaving it. It starts empty at some pad `s`, and `s` is safe if its charge never drops below zero on the way to the end. `first_safe_start` returns the smallest safe start, or `None`.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def first_safe_start(gain):
            start = 0
            charge = 0
            for i in range(len(gain)):
                charge += gain[i]
                if charge < 0:
                    start = i + 1
                    charge = 0
            return start if start < len(gain) else None


        print(first_safe_start([3, -4, 2, 1, -5, 4, -1, 2]))
        print(first_safe_start([1, -2, 3, -4]))
      `,
      checkpoints: [
        {
          question: "In the first call, give `start` after each index's turn.",
          answer: "0, 2, 2, 2, 5, 5, 5, 5.",
          check: {
            kind: "value",
            expr: "start",
            expected: "[0, 2, 2, 2, 5, 5, 5, 5]",
            at: { line: 4, when: "gain[0] == 3 and loop_index(4) >= 1", hit: "all" },
          },
        },
        {
          question: "What is `charge` when the first call's loop ends?",
          answer: "5: 4, then 3, then 5 from pad 5 on.",
          check: {
            kind: "value",
            expr: "charge",
            expected: "5",
            at: { line: 9, when: "gain[0] == 3" },
          },
        },
        {
          question: "How many times does line 7 run across both calls?",
          answer: "4: twice in each call.",
          check: { kind: "runs", line: 7, expected: 4 },
        },
        {
          question: "What is printed?",
          answer: "`5`, then `None`.",
          check: { kind: "stdout", expected: "5\nNone\n" },
        },
        {
          question:
            "The first reset happens at index 1, and start 1 is never tried. Why can start 1 not be safe?",
          answer:
            "From start 0 the charge going into pad 1 was 3, and pad 1 still took it below zero. Starting at pad 1 brings 0 into pad 1 instead of 3, so it drops below zero there too.",
          check: { kind: "judged" },
        },
        {
          question:
            "The second reset, at index 4, skips starts 3 and 4. Say in general why every start between the candidate and the failing index can be skipped.",
          answer:
            "From the candidate, the total before each later pad was never negative, or a reset would have happened sooner. A start in between drops that non-negative part, so it reaches the failing pad with no more charge than the candidate had, and fails there or earlier.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "every-start",
      type: "predict",
      title: "Where each start fails",
      subskills: ["reset-start", "proof"],
      prompt: [
        "`first_drop` walks the pads from start `s` and returns the first index where the charge goes below zero, or `None` if it never does. The loop below tries every start.",
        "Give the output without running the code.",
      ],
      program: py`
        def first_drop(gain, s):
            charge = 0
            for i in range(s, len(gain)):
                charge += gain[i]
                if charge < 0:
                    return i
            return None


        gain = [2, 1, -4, 3, -1, -3, 5, 1]
        for s in range(len(gain)):
            print(s, first_drop(gain, s))
      `,
      expected: { kind: "prints", stdout: "0 2\n1 2\n2 2\n3 5\n4 4\n5 5\n6 None\n7 None\n" },
      explanation: [
        "Starts 0, 1 and 2 all fail at index 2. Starts 3, 4 and 5 all fail by index 5, start 4 even sooner because pad 4 loses charge.",
        "That is the reset rule seen from outside: once start 0 fails at index 2, nothing up to index 2 can do better, and once start 3 fails at index 5, nothing up to 5 can. The reset scan tries only 0, 3 and 6 and answers 6.",
        "Trying every start costs O(n squared) steps; the reset scan is one pass.",
      ],
    },
    {
      id: "batch-cuts",
      type: "trace",
      title: "batch_ends on a parcel belt",
      subskills: ["last-positions", "proof"],
      prompt: [
        "Parcels on a belt carry a destination code. The belt is cut into as many consecutive batches as possible so that all parcels for one destination land in the same batch. `batch_ends` returns the index where each batch ends.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def batch_ends(codes):
            last = {}
            for i, code in enumerate(codes):
                last[code] = i
            ends = []
            end = 0
            for i, code in enumerate(codes):
                end = max(end, last[code])
                if i == end:
                    ends.append(i)
            return ends


        belt = ["ber", "osl", "ber", "rom", "lis", "rom", "vie", "lis", "ams"]
        print(batch_ends(belt))
      `,
      checkpoints: [
        {
          question: "What is `last` once the first loop has finished?",
          answer: '`{"ber": 2, "osl": 1, "rom": 5, "lis": 7, "vie": 6, "ams": 8}`',
          check: {
            kind: "value",
            expr: "last",
            expected: '{"ber": 2, "osl": 1, "rom": 5, "lis": 7, "vie": 6, "ams": 8}',
            at: { line: 5 },
          },
        },
        {
          question: "What is `end` once index 3 has updated it?",
          answer: "5, the last index of `rom`.",
          check: { kind: "value", expr: "end", expected: "5", at: { line: 9, when: "i == 3" } },
        },
        {
          question: "What is printed?",
          answer: "`[2, 7, 8]`",
          check: { kind: "stdout", expected: "[2, 7, 8]\n" },
        },
        {
          question:
            "Index 5 is where `rom` appears for the last time, yet no cut is made after it. What is `end` when `i` is 5?",
          answer:
            "`lis` came in at index 4 and appears again at index 7, so `end` is already 7. A cut at 5 would split the `lis` parcels.",
          check: { kind: "value", expr: "end", expected: "7", at: { line: 9, when: "i == 5" } },
        },
        {
          question:
            "Argue that cutting as soon as `i` reaches `end` never gives fewer batches than cutting later.",
          answer:
            "Every code in the first batch runs on to its last index, so any valid split must keep everything up to the greedy `end` in its first batch. Its first cut is there or later. Moving that cut back to the greedy `end` keeps the split valid and the count the same, and the same step repeats on what is left.",
          check: { kind: "judged" },
        },
        {
          question: "What does the whole function cost for n parcels and k distinct codes?",
          answer:
            "Two passes, so O(n) time, and O(k) space for `last`. Searching ahead for each code's last parcel instead would be O(n squared).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "overwrite-end",
      type: "predict",
      title: "batch_ends with the end overwritten",
      subskills: ["last-positions"],
      prompt: ["Give the output without running the code."],
      program: py`
        def batch_ends(codes):
            last = {}
            for i, code in enumerate(codes):
                last[code] = i
            ends = []
            end = 0
            for i, code in enumerate(codes):
                end = last[code]
                if i == end:
                    ends.append(i)
            return ends


        print(batch_ends("tuvutw"))
      `,
      expected: { kind: "prints", stdout: "[2, 3, 4, 5]\n" },
      explanation: [
        "Line 8 sets `end` to the last index of the current letter only, so it forgets that `t`, met first, runs to index 4.",
        "At index 2, `v` ends where it starts, and the function cuts there although `t` and `u` are still open. The right answer is two batches, ending at 4 and 5.",
      ],
      followUps: [
        {
          question: "Change line 8 so that the function returns the right batches.",
          line: 8,
          replacement: "end = max(end, last[code])",
          expected: { kind: "prints", stdout: "[4, 5]\n" },
        },
      ],
    },
    {
      id: "lamp-commit",
      type: "implement",
      title: "The commit step in fewest_lamps",
      subskills: ["reach-commit"],
      prompt: [
        "A street runs from point 0 to point `length`. Each lamp in `lamps` is a pair `(left, right)` and lights every point from `left` to `right`, both included. Lit stretches join if one starts at or before the point where the last one ends. `fewest_lamps(length, lamps)` returns the fewest lamps that light the whole street, or -1 if the lamps cannot.",
        "`reach[p]` already holds the farthest point lit by a lamp that starts at `p`, and the loop keeps `far` up to date. Replace `pass` with the commit step.",
      ],
      starter: py`
        def fewest_lamps(length, lamps):
            reach = [0] * (length + 1)
            for left, right in lamps:
                if left <= length:
                    reach[left] = max(reach[left], right)
            count = 0
            end = 0
            far = 0
            for p in range(length):
                far = max(far, reach[p])
                if p == end:
                    pass
            return count
      `,
      tests: [
        { call: "fewest_lamps(10, [(0, 4), (2, 7), (3, 5), (6, 10)])", expected: "3" },
        { call: "fewest_lamps(10, [(0, 3), (4, 10)])", expected: "-1" },
        { call: "fewest_lamps(6, [(1, 6)])", expected: "-1" },
        { call: "fewest_lamps(8, [(0, 8), (0, 2), (2, 8)])", expected: "1" },
        {
          call: "fewest_lamps(9, [(0, 2), (1, 5), (2, 4), (4, 7), (5, 9), (7, 9)])",
          expected: "3",
        },
        { call: "fewest_lamps(12, [(3, 12), (0, 3), (0, 1), (1, 6), (6, 12)])", expected: "2" },
        { call: "fewest_lamps(10, [(0, 4), (3, 20)])", expected: "2" },
        { call: "fewest_lamps(0, [])", expected: "0" },
      ],
      reference: py`
        def fewest_lamps(length, lamps):
            reach = [0] * (length + 1)
            for left, right in lamps:
                if left <= length:
                    reach[left] = max(reach[left], right)
            count = 0
            end = 0
            far = 0
            for p in range(length):
                far = max(far, reach[p])
                if p == end:
                    if far <= p:
                        return -1
                    count += 1
                    end = far
            return count
      `,
      wrong: [
        {
          why: "Counts a lamp every time the reach improves, so two improvements inside one lit stretch cost two lamps.",
          code: py`
            def fewest_lamps(length, lamps):
                reach = [0] * (length + 1)
                for left, right in lamps:
                    if left <= length:
                        reach[left] = max(reach[left], right)
                count = 0
                end = 0
                far = 0
                for p in range(length):
                    if reach[p] > far:
                        far = reach[p]
                        count += 1
                    if p == end:
                        if far <= p:
                            return -1
                        end = far
                return count
          `,
        },
        {
          why: "Never checks for a gap, so a street with a dark stretch still gets a count.",
          code: py`
            def fewest_lamps(length, lamps):
                reach = [0] * (length + 1)
                for left, right in lamps:
                    if left <= length:
                        reach[left] = max(reach[left], right)
                count = 0
                end = 0
                far = 0
                for p in range(length):
                    far = max(far, reach[p])
                    if p == end:
                        count += 1
                        end = far
                return count
          `,
        },
        {
          why: "Commits to the lamp that starts exactly at `end` instead of the best lamp seen in the range, which is the longest-hop mistake.",
          code: py`
            def fewest_lamps(length, lamps):
                reach = [0] * (length + 1)
                for left, right in lamps:
                    if left <= length:
                        reach[left] = max(reach[left], right)
                count = 0
                end = 0
                far = 0
                for p in range(length):
                    far = max(far, reach[p])
                    if p == end:
                        if reach[p] <= p:
                            return -1
                        count += 1
                        end = reach[p]
                return count
          `,
        },
      ],
    },
    {
      id: "stays-ahead",
      type: "trace",
      title: "Every plan against the greedy ends",
      subskills: ["proof"],
      prompt: [
        "From post `i`, a rider can reach up to post `reach[i]`. `every_plan` keeps the set of every post some plan can stand on after each leg, and records the farthest. `greedy_ends` records `end` after each committed leg.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def every_plan(reach):
            at = {0}
            farthest = [0]
            while max(at) < len(reach) - 1:
                at = {j for p in at for j in range(p + 1, reach[p] + 1)}
                farthest.append(max(at))
            return farthest


        def greedy_ends(reach):
            ends = [0]
            end = 0
            far = 0
            for i in range(len(reach) - 1):
                far = max(far, reach[i])
                if i == end:
                    end = far
                    ends.append(end)
            return ends


        reach = [1, 3, 5, 4, 7, 6, 8, 8, 8]
        print(every_plan(reach))
        print(greedy_ends(reach))
      `,
      checkpoints: [
        {
          question: "What is `at` after two legs?",
          answer: "`{2, 3}`",
          check: { kind: "value", expr: "at", expected: "{2, 3}", at: { line: 6, hit: 2 } },
        },
        {
          question: "What is `at` after three legs?",
          answer: "`{3, 4, 5}`",
          check: { kind: "value", expr: "at", expected: "{3, 4, 5}", at: { line: 6, hit: 3 } },
        },
        {
          question: "What is printed?",
          answer: "`[0, 1, 3, 5, 7, 8]` twice.",
          check: { kind: "stdout", expected: "[0, 1, 3, 5, 7, 8]\n[0, 1, 3, 5, 7, 8]\n" },
        },
        {
          question: "State the claim the two lines illustrate, for every number of legs k.",
          answer:
            "After k legs, the greedy `end` is at least as far as any post any plan can stand on after k legs.",
          check: { kind: "judged" },
        },
        {
          question:
            "Prove the claim by induction on k, and say why it shows the greedy uses the fewest legs.",
          answer:
            "It holds for k = 0. A plan standing on p after k + 1 legs came from some q it stood on after k legs, so q is at most the greedy `end`; the greedy scan has seen q, so its `far` is at least `reach[q]`, which is at least p. If any plan reaches the last post in k legs, the greedy `end` after k legs is there too.",
          check: { kind: "judged" },
        },
        {
          question: "Why is `every_plan` a check and not a solution?",
          answer:
            "Its set can hold up to n posts each leg and each post spreads to up to n more, so it can cost O(n squared) per leg, where the greedy is one O(n) pass.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "toll-posts",
      type: "trace",
      title: "cheapest route when posts charge a toll",
      subskills: ["dp-fallback"],
      prompt: [
        "From post `i`, a rider can reach up to post `reach[i]`, and each post charges `toll[i]` when a rider lands on it. `cheapest` returns the smallest total toll from post 0 to the last post.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def cheapest(reach, toll):
            n = len(reach)
            best = [None] * n
            best[0] = 0
            for i in range(1, n):
                for j in range(i):
                    if best[j] is not None and reach[j] >= i:
                        cost = best[j] + toll[i]
                        if best[i] is None or cost < best[i]:
                            best[i] = cost
            return best[-1]


        print(cheapest([2, 4, 3, 5, 5, 5], [0, 9, 1, 2, 8, 1]))
      `,
      checkpoints: [
        {
          question: "What is `best` just before the function returns?",
          answer: "`[0, 9, 1, 3, 11, 4]`",
          check: {
            kind: "value",
            expr: "best",
            expected: "[0, 9, 1, 3, 11, 4]",
            at: { line: 11 },
          },
        },
        {
          question: "Which earlier post sets the final value of `best[3]`?",
          answer: "Post 2: 1 + 2 = 3 beats 9 + 2 from post 1.",
          check: {
            kind: "value",
            expr: "j",
            expected: "2",
            at: { line: 10, when: "i == 3", hit: "last" },
          },
        },
        {
          question: "What is printed?",
          answer: "`4`, through posts 2 and 3.",
          check: { kind: "stdout", expected: "4\n" },
        },
        {
          question: "How many times does line 7 run?",
          answer: "15: 1 + 2 + 3 + 4 + 5.",
          check: { kind: "runs", line: 7, expected: 15 },
        },
        {
          question:
            "For n posts, at most how many times does line 7 run, and how does that Big-O cost compare with a single linear scan?",
          answer:
            "n(n - 1) / 2, so O(n squared) time and O(n) space, against one O(n) pass. If a leg can cover at most k posts, j only needs the k posts before i, which gives O(n k).",
          check: { kind: "judged" },
        },
        {
          question:
            "The route through posts 1 and 4 uses the fewest legs. What does it cost, and what does that tell you about the greedy rule?",
          answer:
            "9 + 8 + 1 = 18, against 4. The reach rule sees only how far a post reaches, not its toll, so it walks straight into the dear posts. With no safe greedy rule, try every earlier post: DP.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "greedy-or-dp",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["reach-commit", "reset-start", "last-positions", "dp-fallback"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A parcel moves along a row of drop boxes. From each box a courier can take it to any box up to that box's posted limit. Find the minimum number of jumps from the first box to the last.",
          answer: "Reach and partition greedy",
          subconcept: "dsa.greedy.reach-and-partition-greedy",
          why: '"Minimum number of jumps" over ranges: track the farthest reach and commit a jump when the current range is used up. Every jump costs the same, so the greedy is safe.',
        },
        {
          text: "A night bus loops through its stops, taking fares at each and paying for fuel between them. The operator wants to know which stop the day should start from so the cash box never goes negative and the bus can complete the circuit.",
          answer: "Reach and partition greedy",
          subconcept: "dsa.greedy.reach-and-partition-greedy",
          why: '"Complete the circuit" with a running total: reset the start when the total drops below zero, and check the total over the whole loop.',
        },
        {
          text: "A film crew wants the day's scene list split into as many parts as possible, so that every actor's scenes fall inside one part.",
          answer: "Reach and partition greedy",
          subconcept: "dsa.greedy.reach-and-partition-greedy",
          why: '"As many parts as possible" with each label in one part: record each actor\'s last scene, then cut when the scan reaches the current end.',
        },
        {
          text: "Volunteers each offer to marshal one stretch of a 40 km charity walk. Pick the fewest volunteers who cover the whole range of the route, or say it cannot be done.",
          answer: "Reach and partition greedy",
          subconcept: "dsa.greedy.reach-and-partition-greedy",
          why: '"Cover the whole range" with the fewest stretches is the reach scan over start points: commit to the stretch that reaches farthest when the covered part runs out.',
        },
        {
          text: "The same volunteers now each ask for a different fee. Cover the whole range of the walk for the least total fee.",
          answer: "Decision DP on a sequence",
          accept: ["One-dimensional DP"],
          subconcept: "dsa.dynamic-programming.decision-dp-on-a-sequence",
          why: "Fees break the reach rule: the stretch that reaches farthest may cost the most. With no safe greedy rule, take the cheapest cover of each point from every earlier choice, DSA-M3.1.",
        },
        {
          text: "Each stepping stone shows how far ahead you may leap. Can you reach the far bank at all?",
          answer: "Single-pass greedy",
          accept: ["Reach and partition greedy"],
          subconcept: "dsa.array-patterns.single-pass-greedy",
          why: '"Can you reach" asks only yes or no, so one running farthest reach is enough, DSA-P3.3. No jumps are counted.',
        },
        {
          text: "A ticket machine must give change in the fewest coins, using coins worth 1, 5 and 6.",
          answer: "Decision DP on a sequence",
          accept: ["One-dimensional DP"],
          subconcept: "dsa.dynamic-programming.decision-dp-on-a-sequence",
          why: '"Fewest coins": taking the biggest coin first fails, since 10 is 5 + 5 but the greedy gives 6 + 1 + 1 + 1 + 1. DP over amounts, DSA-M3.1.',
        },
        {
          text: "Each tile of a garden path charges a fee, and you may step one or two tiles at a time. Find the minimum cost to reach the gate.",
          answer: "One-dimensional DP",
          subconcept: "dsa.dynamic-programming.one-dimensional-dp",
          why: '"Minimum cost to reach" with a choice of step size: each tile looks back at the two before it, DSA-D10.1.',
        },
        {
          text: "A hall has talk slots that overlap. Find the minimum number to remove so that no two talks left clash.",
          answer: "Interval merging and scheduling",
          subconcept: "dsa.intervals.sort-and-merge",
          why: '"Minimum number to remove" among overlapping intervals: sort by end and keep the one that finishes first, DSA-D2.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "posts", type: "sequence" }],
    programs: [
      {
        id: "legs",
        code: py`
          def fewest_legs(reach):
              last = len(reach) - 1
              legs = 0
              end = 0
              far = 0
              for i in range(last):
                  far = max(far, reach[i])
                  if i == end:
                      if far <= i:
                          return None
                      legs += 1
                      end = far
              return legs
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "reach",
                pointers: [
                  { name: "i", expr: "loop_index(6)" },
                  { name: "end", expr: "end" },
                  { name: "far", expr: "far" },
                ],
                range: { from: "0", to: "end" },
              },
            ],
            vars: [{ name: "legs", expr: "legs" }],
          },
        ],
      },
      {
        id: "reset",
        code: py`
          def first_safe_start(gain):
              start = 0
              charge = 0
              for i in range(len(gain)):
                  charge += gain[i]
                  if charge < 0:
                      start = i + 1
                      charge = 0
              return start if start < len(gain) else None
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "gain",
                pointers: [
                  { name: "start", expr: "start" },
                  { name: "i", expr: "loop_index(4)" },
                ],
              },
            ],
            vars: [{ name: "charge", expr: "charge" }],
          },
        ],
      },
      {
        id: "parts",
        code: py`
          def part_ends(labels):
              last = {}
              for i, x in enumerate(labels):
                  last[x] = i
              ends = []
              end = 0
              for i, x in enumerate(labels):
                  end = max(end, last[x])
                  if i == end:
                      ends.append(i)
              return ends
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "labels",
                pointers: [
                  { name: "i", expr: "loop_index(7)" },
                  { name: "end", expr: "end if loop_index(7) is not None else None" },
                ],
              },
              { expr: "ends" },
            ],
            vars: [{ name: "last[x]", expr: "last[x] if loop_index(7) is not None else None" }],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "reach = [1, 4, 3, 2, 6, 7, 7, 7]",
        program: "legs",
        call: "fewest_legs([1, 4, 3, 2, 6, 7, 7, 7])",
        lines: "selected",
        steps: [
          {
            line: 5,
            caption: "Nothing is committed yet: `end` and `far` both start at index 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                      {
                        name: "end",
                        index: 0,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Read index 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 0,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Index 0 reaches index 1, so `far` is 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 0,
                      },
                      {
                        name: "far",
                        index: 1,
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
                    name: "legs",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "The scan stands on `end`, so it must commit the first leg.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 0,
                      },
                      {
                        name: "far",
                        index: 1,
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
                    name: "legs",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "`end` moves to 1, the farthest the first leg reaches.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 1,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Read index 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 1,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Index 1 reaches 4, so `far` is 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 1,
                      },
                      {
                        name: "far",
                        index: 4,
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
                    name: "legs",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Index 1 is `end` again: commit a second leg.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 1,
                      },
                      {
                        name: "far",
                        index: 4,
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
                    name: "legs",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "`end` moves to 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Read index 2.",
            ask: {
              kind: "choice",
              prompt: "Will the scan commit a leg at index 2?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "i == end",
                expected: "False",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Index 2 reaches only 3, so `far` stays 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Read index 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Index 3 reaches 2, behind it, so `far` stays 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Read index 4, which is `end`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Index 4 reaches 6.",
            ask: {
              kind: "value",
              prompt: "What is `far` once index 4 is read?",
              answer: "6",
              check: {
                expr: "far",
                expected: "6",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                      {
                        name: "far",
                        index: 6,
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
                    name: "legs",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption:
              "The scan stands on `end` 4: commit the third leg, from the best post seen in the range.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                      {
                        name: "end",
                        index: 4,
                      },
                      {
                        name: "far",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 4,
                    },
                    highlight: [4],
                  },
                ],
                vars: [
                  {
                    name: "legs",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "`end` moves to 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                      {
                        name: "far",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "legs",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Read index 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 5,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                      {
                        name: "far",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "legs",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Index 5 reaches 7, the last index.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 5,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                      {
                        name: "far",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "legs",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Read index 6, which is `end`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 6,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                      {
                        name: "far",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "legs",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Index 6 also reaches 7, so `far` stays 7.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 6,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                      {
                        name: "far",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 6,
                    },
                  },
                ],
                vars: [
                  {
                    name: "legs",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "At `end` 6, commit the fourth leg.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 6,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                      {
                        name: "far",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 0,
                      to: 6,
                    },
                    highlight: [6],
                  },
                ],
                vars: [
                  {
                    name: "legs",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "`end` is 7, the last index, so no more legs are needed.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 6,
                      },
                      {
                        name: "end",
                        index: 7,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The scan has read every index but the last.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                      {
                        name: "end",
                        index: 7,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Return 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [1, 4, 3, 2, 6, 7, 7, 7],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                      {
                        name: "end",
                        index: 7,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 4,
                  },
                ],
              },
            ],
            returns: 4,
          },
        ],
      },
      {
        id: "B",
        label: "reach = [2, 1, 2, 4, 4], stuck",
        program: "legs",
        call: "fewest_legs([2, 1, 2, 4, 4])",
        lines: "selected",
        steps: [
          {
            line: 5,
            caption: "Nothing is committed yet.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [2, 1, 2, 4, 4],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                      {
                        name: "end",
                        index: 0,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Read index 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [2, 1, 2, 4, 4],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 0,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Index 0 reaches 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [2, 1, 2, 4, 4],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 0,
                      },
                      {
                        name: "far",
                        index: 2,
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
                    name: "legs",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "At `end`, commit the first leg.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [2, 1, 2, 4, 4],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 0,
                      },
                      {
                        name: "far",
                        index: 2,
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
                    name: "legs",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "`end` moves to 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [2, 1, 2, 4, 4],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Read index 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [2, 1, 2, 4, 4],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Index 1 reaches only 1, so `far` stays 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [2, 1, 2, 4, 4],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Read index 2, which is `end`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [2, 1, 2, 4, 4],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Index 2 reaches 2, itself, so `far` stays 2.",
            ask: {
              kind: "choice",
              prompt: "Can any leg get past index 2?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "far <= i",
                expected: "True",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [2, 1, 2, 4, 4],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption:
              "The scan stands on `end` 2 and `far` is still 2: nothing gets past, so return None.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "reach",
                    cells: [2, 1, 2, 4, 4],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                      {
                        name: "far",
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
                    name: "legs",
                    value: 1,
                  },
                ],
              },
            ],
            returns: null,
          },
        ],
      },
      {
        id: "C",
        label: "gain = [2, -3, 4, -2, -3, 1, 2]",
        program: "reset",
        call: "first_safe_start([2, -3, 4, -2, -3, 1, 2])",
        lines: "selected",
        steps: [
          {
            line: 3,
            caption: "The first candidate is pad 0, with no charge.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Read pad 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Pad 0 adds 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Read pad 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Pad 1 takes 3, so the charge is -1.",
            ask: {
              kind: "value",
              prompt: "What is `charge` after pad 1?",
              answer: "-1",
              check: {
                expr: "charge",
                expected: "-1",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 0,
                      },
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: -1,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption:
              "Start 0 has failed at pad 1, and so has start 1: the next candidate is pad 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    highlight: [1],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: -1,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "The charge restarts at 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Read pad 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Pad 2 adds 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Read pad 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Pad 3 takes 2, so the charge is 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Read pad 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Pad 4 takes 3, so the charge is -1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 2,
                      },
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: -1,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Starts 2, 3 and 4 all fail by pad 4, so the candidate becomes pad 5.",
            ask: {
              kind: "choice",
              prompt: "Which pad is the next candidate?",
              options: ["3", "4", "5"],
              answer: "5",
              check: {
                expr: "start",
                expected: "5",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 5,
                      },
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                    highlight: [4],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: -1,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "The charge restarts at 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 5,
                      },
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Read pad 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 5,
                      },
                      {
                        name: "i",
                        index: 5,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Pad 5 adds 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 5,
                      },
                      {
                        name: "i",
                        index: 5,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Read pad 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 5,
                      },
                      {
                        name: "i",
                        index: 6,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Pad 6 adds 2, and the charge never dropped below zero from pad 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 5,
                      },
                      {
                        name: "i",
                        index: 6,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Every pad has been read.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 5,
                      },
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Return 5, the smallest safe start.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "gain",
                    cells: [2, -3, 4, -2, -3, 1, 2],
                    pointers: [
                      {
                        name: "start",
                        index: 5,
                      },
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "charge",
                    value: 3,
                  },
                ],
              },
            ],
            returns: 5,
          },
        ],
      },
      {
        id: "D",
        label: "labels = c a c b d b e",
        program: "parts",
        call: 'part_ends(["c", "a", "c", "b", "d", "b", "e"])',
        lines: "selected",
        steps: [
          {
            line: 6,
            caption: "Every label's last index is recorded. The first part's end starts at 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                      {
                        name: "end",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Read `c`, which last appears at 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "The part must run at least to index 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Read `a`, which last appears at 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Index 1 is inside the part, so `end` stays 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Read the last `c`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`end` stays 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption:
              "`i` equals `end`: every label in the part has finished, so cut after index 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                    ],
                    highlight: [2],
                  },
                  {
                    name: "ends",
                    cells: [2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Read `b`, which last appears at 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                      {
                        name: "end",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 5,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`end` jumps to 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 5,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Read `d`, which last appears at 4.",
            ask: {
              kind: "choice",
              prompt: "Will the scan cut after index 4?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "max(end, last[x]) == i",
                expected: "False",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`end` stays 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Read the last `b`.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 5,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 5,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`end` stays 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 5,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 5,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Cut after index 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 5,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                    highlight: [5],
                  },
                  {
                    name: "ends",
                    cells: [2, 5],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 5,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Read `e`, which appears only here.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 6,
                      },
                      {
                        name: "end",
                        index: 5,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [2, 5],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 6,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "`end` is 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 6,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [2, 5],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 6,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Cut after index 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: 6,
                      },
                      {
                        name: "end",
                        index: 6,
                      },
                    ],
                    highlight: [6],
                  },
                  {
                    name: "ends",
                    cells: [2, 5, 6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: 6,
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Every label has been read.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                      {
                        name: "end",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [2, 5, 6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Return [2, 5, 6]: three parts.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "labels",
                    cells: ["c", "a", "c", "b", "d", "b", "e"],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                      {
                        name: "end",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [2, 5, 6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "last[x]",
                    value: null,
                  },
                ],
              },
            ],
            returns: [2, 5, 6],
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 45,
      title: "Jump Game II",
      url: "https://leetcode.com/problems/jump-game-ii/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Committing a jump when the current range is used up.",
    },
    {
      order: 2,
      number: 134,
      title: "Gas Station",
      url: "https://leetcode.com/problems/gas-station/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Resetting the start when the running total goes negative.",
    },
  ],

  defence: [
    '"Why is it safe to commit only when the scan reaches the end of the current range?"',
    '"What is the time and space cost, and what would brute force over every choice cost?"',
    '"Give me an input where your scan gets stuck, and say what it returns."',
    '"The interviewer adds a cost to every landing. Does your rule survive, and what replaces it if not?"',
  ],
} satisfies SubconceptInput;
