// DSA-D9.1 Prefix Sum with a Hash Map: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.prefix-sums.prefix-sum-with-a-hash-map",
  code: "DSA-D9.1",
  track: "dsa",
  tier: "diamond",
  subtier: 3,
  pattern: "Prefix Sums",
  name: "Prefix Sum with a Hash Map",
  summary:
    "Count the stretches of an array that add up to a target in one pass, by keeping a running sum and a dictionary of how often each earlier running sum occurred, even when values can be negative.",
  buildsOn: [
    "dsa.array-patterns.prefix-sums",
    "dsa.arrays.complement-and-index-lookup",
    "dsa.arrays.frequency-counting",
  ],
  followedBy: [],

  triggers: [
    "number of subarrays that sum to k",
    "equal number of zeros and ones",
    "sum divisible by k",
    '"contiguous" with negative numbers',
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Write `P[i]` for the sum of the first i values, with `P[0] = 0`. The values from index i to index j - 1 add up to `P[j] - P[i]`. A stretch that sums to k is a pair of prefix sums, one earlier and one later, that differ by k.",
      },
      {
        kind: "text",
        text: "Walk the input once with a running sum and a dictionary counting each prefix sum seen so far. At each value, look up `running - k` first: its count is the number of stretches ending here that sum to k. Then record `running`. For `[6, -6, 6]` with k = 6, the lookups find 1, 0 and 2.",
      },
      {
        kind: "text",
        text: "The dictionary starts as `{0: 1}`, the empty prefix: the sum of no values.",
      },
      {
        kind: "text",
        text: "Other questions fit once the values change. Score one kind of item +1 and the other -1, and a stretch with equal numbers of each sums to 0. For a sum divisible by k, keep the running sum modulo k: equal remainders mark a stretch whose total is a multiple of k.",
      },
      {
        kind: "text",
        text: "One pass costs O(n) time on average and O(n) space, against O(n squared) for every pair of ends. A sliding window would be cheaper, but it miscounts once values can be negative. Work out why before you reach for one.",
      },
    ],
    links: [
      {
        title: "Subarray Sum Equals K",
        url: "https://www.hellointerview.com/learn/code/prefix-sum/subarray-sum-equals-k",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "restate",
        title: "Restate as two prefixes",
        statement: 'Restate "subarray sums to k" as "two prefix sums differ by k".',
        opening:
          '"Daily stock changes are [12, -7, 9, -5]. You want every run of consecutive days whose total is 14. Before any code, what question about prefix sums are you really asking?"',
        level4:
          '"I write the prefix sums with a zero in front: 0, 12, 5, 14, 9. The days from i up to j minus 1 add up to P[j] minus P[i], so a run totalling 14 is a pair i before j with P[j] minus P[i] equal to 14. Here only P[3] minus P[0] works, which is the first three days, 12 minus 7 plus 9. Checking every pair is O(n squared); keeping earlier prefix sums in a dictionary turns it into one lookup per day, O(n) time and O(n) space. The edge case is a run that starts on day 0: it needs the 0 in front. I would not use a sliding window, because the -7 and -5 mean a longer run can have a smaller total."',
        belowLevel4:
          "The player computes prefix sums but cannot say which pair of them stands for which run, or gets the end index off by one.",
      },
      {
        id: "lookup-then-store",
        title: "Look up, then store",
        statement:
          "Count earlier prefix sums in a dictionary and look up `prefix - k` at each step.",
        opening:
          '"Talk me through the loop body for counting runs that sum to k. Which comes first, the lookup or the store, and what breaks if you swap them when k is 0?"',
        level4:
          '"I add the value to the running sum, add `seen.get(running - k, 0)` to the count, and only then do `seen[running] = seen.get(running, 0) + 1`. The lookup must see only prefixes that end before the current value, because a run needs at least one value. If I store first and k is 0, every position finds itself, so the count is too high by exactly n; for any other k the swap happens to do no harm. The dictionary holds counts, not just keys, because the same prefix sum can occur at several positions and each one starts a different run. Each step is O(1) on average, so the pass is O(n) time and O(n) space."',
        belowLevel4:
          "The player stores before looking up, or keeps a set of prefix sums and undercounts when a prefix repeats.",
        followUps: [
          {
            when: "The player says a set of earlier prefix sums is enough.",
            ask: '"Your running sum has been 5 at two earlier positions and needs 5 now. How many runs end here?"',
          },
        ],
      },
      {
        id: "seed-zero",
        title: "The zero seed",
        statement: "Seed the dictionary with a zero prefix and explain what it stands for.",
        opening:
          '"Your counter returns 0 for the list [17] with k = 17, though the answer is plainly 1. What is missing, and what does it stand for?"',
        level4:
          '"The dictionary must start as {0: 1}. That entry is the empty prefix, the sum of no values, at the position before index 0. A run that starts at index 0 has total P[j] minus P[0], and P[0] is that 0, so without the seed every run that starts at the front is missed. Here the running sum is 17, I look up 0, and only the seed is there. When I want the longest run instead of a count, the dictionary stores the first index of each prefix, and the seed becomes {0: -1}, so that a run from index 0 to j has length j minus -1, which is j + 1. The seed costs nothing and keeps the loop free of a special case."',
        belowLevel4:
          "The player adds the seed from habit but cannot say which runs it accounts for, or seeds a length search with {0: 0}.",
      },
      {
        id: "transform",
        title: "Transform the input",
        statement:
          "Transform the input so that the same idea applies: map 0 to -1, or take remainders.",
        opening:
          '"A door log records each swipe as in or out. Count the runs with as many ins as outs. Then, from a list of refunds and sales, count the runs whose total is a multiple of 11. How do you bend both into the same loop?"',
        level4:
          '"For the door log I score in as +1 and out as -1. A run with as many ins as outs sums to 0, so I count earlier running sums equal to the current one, with the same {0: 1} seed. For the multiples of 11 I keep the running sum modulo 11 and look up the same remainder: two prefixes with equal remainders differ by a multiple of 11. In Python `%` always gives 0 to 10 for a positive divisor, even for a negative running sum; in a language where the remainder of a negative number is negative, I add 11 and take the remainder again, or -4 and 7 land under different keys. Both stay O(n) time; the remainder version holds at most 11 keys. Without the change of values I would be stuck with an O(n squared) check of every run."',
        belowLevel4:
          "The player tries to count ins and outs separately for every run, or forgets that a negative remainder needs normalising outside Python.",
      },
      {
        id: "window-fails",
        title: "Why not a window",
        statement: "Explain why a sliding window fails when values can be negative.",
        opening:
          '"Why not use a sliding window to count the runs that sum to k? Give me an input of your own where it goes wrong."',
        level4:
          '"A window shrinks from the left when the total is too big, which assumes that adding a value raises the total and dropping one lowers it. With a negative value that fails: [9, -8, 2] with k = 3 has the whole list as an answer, but the window drops the 9 as soon as it sees it, because 9 is already too big, and it can never take it back. Zeros break counting too, since several windows ending at one place can share a total. So the window is right only when every value is positive, and then it uses O(1) space against the dictionary\'s O(n). With negatives or zeros I use prefix sums with a dictionary, which never assumes the total moves one way."',
        belowLevel4:
          'The player says "windows need positive numbers" but cannot build a failing input or say which assumption breaks.',
      },
    ],
  },

  drills: [
    {
      id: "floor-watch",
      type: "trace",
      title: "FloorWatch over six lift trips",
      subskills: ["lookup-then-store", "restate"],
      prompt: [
        "A lift logs how many floors it moves on each trip: up is positive and down is negative. `FloorWatch(target)` is fed one trip at a time, and `push` returns how many runs of consecutive trips ending with this trip moved the lift exactly `target` floors in total.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        class FloorWatch:
            def __init__(self, target):
                self.target = target
                self.floor = 0
                self.seen = {0: 1}

            def push(self, change):
                self.floor += change
                hits = self.seen.get(self.floor - self.target, 0)
                self.seen[self.floor] = self.seen.get(self.floor, 0) + 1
                return hits


        watch = FloorWatch(2)
        out = []
        for change in [3, -1, 2, -2, 1, 1]:
            out.append(watch.push(change))
        print(out)
        print(sum(out))
      `,
      checkpoints: [
        {
          question: "What is `self.floor` just before the lookup in the fourth push?",
          answer: "`2`: 3 - 1 + 2 - 2.",
          check: { kind: "value", expr: "self.floor", expected: "2", at: { line: 9, hit: 4 } },
        },
        {
          question: "What is `self.seen` just before the lookup in the fifth push?",
          answer: "`{0: 1, 3: 1, 2: 2, 4: 1}`",
          check: {
            kind: "value",
            expr: "self.seen",
            expected: "{0: 1, 3: 1, 2: 2, 4: 1}",
            at: { line: 9, hit: 5 },
          },
        },
        {
          question: "What is printed?",
          answer: "`[0, 1, 1, 1, 0, 2]`, then `5`.",
          check: { kind: "stdout", expected: "[0, 1, 1, 1, 0, 2]\n5\n" },
        },
        {
          question:
            "The last push returns 2. Which runs of trips does it count, by index of the first and last trip?",
          answer:
            "The floor is 4 and the lookup asks for 2, which was the floor after trip 1 and after trip 3. So the runs are trips 2 to 5 (2 - 2 + 1 + 1) and trips 4 to 5 (1 + 1).",
          check: { kind: "judged" },
        },
        {
          question:
            "If `seen` were a set of floors instead of a dictionary of counts, what would the second line print?",
          answer:
            "`4`. The floor 2 was reached twice, and a set remembers it once, so the last push would count one run instead of two.",
          check: { kind: "judged" },
        },
        {
          question: "What does one `push` cost, and how many keys can `seen` hold after n pushes?",
          answer:
            "O(1) on average, one lookup and one store. At most n + 1 keys, one per distinct floor plus the seed, so O(n) space.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "stretch-list",
      type: "trace",
      title: "Listing the stretches that rise by 4",
      subskills: ["restate", "seed-zero"],
      prompt: [
        "`stretches(changes, rise)` lists every run of consecutive values, as (first index, last index), whose total is exactly `rise`. `where` maps each prefix sum to the positions where it occurred: position p stands for the sum of the first p values.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def stretches(changes, rise):
            where = {0: [0]}
            running = 0
            found = []
            for end, x in enumerate(changes):
                running += x
                for start in where.get(running - rise, []):
                    found.append((start, end))
                if running not in where:
                    where[running] = []
                where[running].append(end + 1)
            return found, where


        found, where = stretches([3, -3, 4, -1, 1], 4)
        print(found)
        print(where)
      `,
      checkpoints: [
        {
          question: "What is `running` each time line 9 runs?",
          answer: "3, 0, 4, 3 and 4.",
          check: {
            kind: "value",
            expr: "running",
            expected: "[3, 0, 4, 3, 4]",
            at: { line: 9, hit: "all" },
          },
        },
        {
          question: "How many times does line 8 run?",
          answer: "4: once for each stretch found.",
          check: { kind: "runs", line: 8, expected: 4 },
        },
        {
          question: "What is printed?",
          answer: "`[(0, 2), (2, 2), (0, 4), (2, 4)]`, then `{0: [0, 2], 3: [1, 4], 4: [3, 5]}`.",
          check: {
            kind: "stdout",
            expected: "[(0, 2), (2, 2), (0, 4), (2, 4)]\n{0: [0, 2], 3: [1, 4], 4: [3, 5]}\n",
          },
        },
        {
          question:
            "When `end` is 4, the lookup finds positions 0 and 2. Which stretches are they, and why does position p mean the stretch starts at index p?",
          answer:
            "(0, 4) and (2, 4). Position p is the sum of the first p values, indices 0 to p - 1, so subtracting it leaves the values from index p onward.",
          check: { kind: "judged" },
        },
        {
          question: "Why does the key 0 hold two positions, and which of them is the seed?",
          answer:
            "Position 0 is the seed, the empty prefix before any value. Position 2 is there because 3 - 3 brings the running sum back to 0.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "prefix-pairs",
      type: "trace",
      title: "Pairs of prefix sums that differ by 2",
      subskills: ["restate"],
      prompt: [
        "The program builds the prefix sums of `changes`, with a 0 in front, and then checks every pair of them. `prefix[-1]` is the last item of `prefix`.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        changes = [4, -3, 1, 2, -1]
        prefix = [0]
        for x in changes:
            prefix.append(prefix[-1] + x)
        print(prefix)

        pairs = []
        for j in range(len(prefix)):
            for i in range(j):
                if prefix[j] - prefix[i] == 2:
                    pairs.append((i, j))
        print(pairs)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`[0, 4, 1, 2, 4, 3]`, then `[(0, 3), (3, 4), (2, 5)]`.",
          check: { kind: "stdout", expected: "[0, 4, 1, 2, 4, 3]\n[(0, 3), (3, 4), (2, 5)]\n" },
        },
        {
          question: "Which values of `changes` does the pair (2, 5) stand for?",
          answer: "`changes[2:5]`, which is `[1, 2, -1]`, and it adds up to 2.",
          check: {
            kind: "value",
            expr: "changes[2:5]",
            expected: "[1, 2, -1]",
            accept: ["'changes[2:5]'"],
          },
        },
        {
          question: "How many times does the comparison on line 10 run?",
          answer: "15: 0 + 1 + 2 + 3 + 4 + 5, one for each earlier prefix at each j.",
          check: { kind: "runs", line: 10, expected: 15 },
        },
        {
          question:
            "For n values, how many comparisons is that, and how does a dictionary of earlier prefix sums replace the inner loop?",
          answer:
            "(n + 1) times n / 2, so O(n squared). For each j the inner loop only asks how many earlier prefixes equal `prefix[j] - 2`; a dictionary from prefix sum to count answers that in one lookup, so the whole scan is O(n).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "store-first",
      type: "predict",
      title: "FloorWatch with the store first",
      subskills: ["lookup-then-store"],
      prompt: [
        "This `FloorWatch` should count the runs of trips, ending with the current trip, that leave the lift on the floor where the run began. Two lines of `push` have been swapped.",
        "Give the output without running the code.",
      ],
      program: py`
        class FloorWatch:
            def __init__(self, target):
                self.target = target
                self.floor = 0
                self.seen = {0: 1}

            def push(self, change):
                self.floor += change
                self.seen[self.floor] = self.seen.get(self.floor, 0) + 1
                hits = self.seen.get(self.floor - self.target, 0)
                return hits


        watch = FloorWatch(0)
        print([watch.push(change) for change in [2, -2, 5, -5]])
      `,
      expected: { kind: "prints", stdout: "[1, 2, 1, 3]\n" },
      explanation: [
        "With a target of 0 the lookup asks for the current floor, and the store has just added it, so every push counts the empty run that starts and ends at this trip.",
        "Each answer is one too high: the right counts are `[0, 1, 0, 2]`. Swapping lines 9 and 10 back fixes it.",
        "With any target other than 0 the swap does no harm, because `self.floor - self.target` is never the floor just stored. That is why the bug hides until someone asks for a target of 0.",
      ],
    },
    {
      id: "no-seed",
      type: "predict",
      title: "Level stretches without the seed",
      subskills: ["seed-zero", "transform"],
      prompt: [
        'A team\'s results are a string of W and L. `level_stretches` counts the runs of consecutive games with as many wins as losses. `1 if r == "W" else -1` is 1 for a win and -1 otherwise.',
        "Give the output without running the code.",
      ],
      program: py`
        def level_stretches(results):
            seen = {}
            lead = 0
            count = 0
            for r in results:
                lead += 1 if r == "W" else -1
                count += seen.get(lead, 0)
                seen[lead] = seen.get(lead, 0) + 1
            return count


        print(level_stretches("LWWLWL"))
        print(level_stretches("WL"))
      `,
      expected: { kind: "prints", stdout: "4\n0\n" },
      explanation: [
        "`seen` starts empty, so a run that starts at the first game is never counted: its lead returns to 0, and 0 was never stored.",
        "In LWWLWL the runs from game 0 to games 1, 3 and 5 are level, and all three are missed, so the right answer is 7, not 4. WL is itself level, so the right answer is 1, not 0.",
      ],
      followUps: [
        {
          question: "Change one line so that both counts are right.",
          line: 2,
          replacement: "seen = {0: 1}",
          expected: { kind: "prints", stdout: "7\n1\n" },
        },
      ],
    },
    {
      id: "swings",
      type: "implement",
      title: "The lookup-then-store step in swings",
      subskills: ["lookup-then-store", "seed-zero"],
      prompt: [
        "A thermostat logs the change in temperature each hour, as whole degrees that may be negative. `swings(changes, k)` counts the runs of consecutive hours whose total change is exactly k degrees up or exactly k degrees down. k is never negative, and when k is 0 each run counts once.",
        "Everything is written except the body of the loop after the running sum is updated. Replace `pass` with the lookup and the store. Read `changes` once, from front to back: one test passes an iterator.",
      ],
      starter: py`
        def swings(changes, k):
            seen = {0: 1}
            level = 0
            count = 0
            for x in changes:
                level += x
                pass
            return count
      `,
      tests: [
        { call: "swings([5, -2, -3, 4, 1], 3)", expected: "2" },
        { call: "swings([2, -2, 2], 0)", expected: "2" },
        { call: "swings([], 4)", expected: "0" },
        { call: "swings([-6], 6)", expected: "1" },
        { call: "swings([1, 1, 1, 1], 2)", expected: "3" },
        { call: "swings([4, -4, 4], 4)", expected: "4" },
        { setup: "data = iter([3, -1, -1, -1, 3])", call: "swings(data, 2)", expected: "4" },
      ],
      reference: py`
        def swings(changes, k):
            seen = {0: 1}
            level = 0
            count = 0
            for x in changes:
                level += x
                count += seen.get(level - k, 0)
                if k != 0:
                    count += seen.get(level + k, 0)
                seen[level] = seen.get(level, 0) + 1
            return count
      `,
      alsoAccepted: [
        py`
          def swings(changes, k):
              seen = {0: 1}
              level = 0
              count = 0
              for x in changes:
                  level += x
                  for need in {level - k, level + k}:
                      count += seen.get(need, 0)
                  seen[level] = seen.get(level, 0) + 1
              return count
        `,
      ],
      wrong: [
        {
          why: "Stores the current level before looking up, so with k = 0 every hour counts the empty run that ends on itself.",
          code: py`
            def swings(changes, k):
                seen = {0: 1}
                level = 0
                count = 0
                for x in changes:
                    level += x
                    seen[level] = seen.get(level, 0) + 1
                    count += seen.get(level - k, 0)
                    if k != 0:
                        count += seen.get(level + k, 0)
                return count
          `,
        },
        {
          why: "Looks up only `level - k`, so it counts the runs that rise by k and misses the ones that fall by k.",
          code: py`
            def swings(changes, k):
                seen = {0: 1}
                level = 0
                count = 0
                for x in changes:
                    level += x
                    count += seen.get(level - k, 0)
                    seen[level] = seen.get(level, 0) + 1
                return count
          `,
        },
        {
          why: "Looks up both keys even when k is 0, where they are the same key, so each level run is counted twice.",
          code: py`
            def swings(changes, k):
                seen = {0: 1}
                level = 0
                count = 0
                for x in changes:
                    level += x
                    count += seen.get(level - k, 0)
                    count += seen.get(level + k, 0)
                    seen[level] = seen.get(level, 0) + 1
                return count
          `,
        },
        {
          why: "Keeps a set of levels, so a level reached twice counts once and runs are lost.",
          code: py`
            def swings(changes, k):
                seen = {0}
                level = 0
                count = 0
                for x in changes:
                    level += x
                    if level - k in seen:
                        count += 1
                    if k != 0 and level + k in seen:
                        count += 1
                    seen.add(level)
                return count
          `,
        },
      ],
    },
    {
      id: "window-on-negatives",
      type: "predict",
      title: "A sliding window that meets a negative",
      subskills: ["window-fails"],
      prompt: [
        "`window_spans` tries to list the runs of consecutive values that add up to `target`, as (first index, last index), with a sliding window. It grows the window on the right, and shrinks it on the left while the total is too big.",
        "Give the output without running the code.",
      ],
      program: py`
        def window_spans(changes, target):
            start = 0
            total = 0
            found = []
            for end in range(len(changes)):
                total += changes[end]
                while total > target and start <= end:
                    total -= changes[start]
                    start += 1
                if total == target:
                    found.append((start, end))
            return found


        print(window_spans([2, 1, 3], 3))
        print(window_spans([4, -2, 1, 2], 3))
      `,
      expected: { kind: "prints", stdout: "[(0, 1), (2, 2)]\n[]\n" },
      explanation: [
        "The first list has only positive values, and the window finds both runs, `[2, 1]` and `[3]`.",
        "The second list has two runs that add up to 3, (0, 2), which is `[4, -2, 1]`, and (2, 3), which is `[1, 2]`, and the window finds neither. At index 0 the total 4 is too big, so the 4 is dropped for good, though a later -2 would have brought the run back to 3.",
        "After that the totals are -2, -1 and 1. None is too big, so the window never shrinks, and the -2 stays inside it, hiding `[1, 2]`. A negative value means a longer window can have a smaller total, so neither growing nor shrinking moves the total one way.",
      ],
    },
    {
      id: "whole-boxes",
      type: "trace",
      title: "Runs that fill whole boxes of 5",
      subskills: ["transform"],
      prompt: [
        "A packing line logs stock changes, with returns as negative numbers. `whole_boxes(changes, size)` counts the runs of consecutive changes whose total is a multiple of `size`, so that the run could be packed in full boxes. `%` gives the remainder after division.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def whole_boxes(changes, size):
            seen = {0: 1}
            running = 0
            count = 0
            for x in changes:
                running = (running + x) % size
                count += seen.get(running, 0)
                seen[running] = seen.get(running, 0) + 1
            return count


        print(whole_boxes([-3, 8, 4, -1, 2], 5))
      `,
      checkpoints: [
        {
          question: "What is `running` after the first change?",
          answer: "`2`. In Python the remainder takes the sign of the divisor, so -3 % 5 is 2.",
          check: { kind: "value", expr: "running", expected: "2", at: { line: 7, hit: 1 } },
        },
        {
          question: "What is `running` each time line 7 runs?",
          answer: "2, 0, 4, 3 and 0.",
          check: {
            kind: "value",
            expr: "running",
            expected: "[2, 0, 4, 3, 0]",
            at: { line: 7, hit: "all" },
          },
        },
        {
          question: "What is `seen` when the function returns?",
          answer: "`{0: 3, 2: 1, 4: 1, 3: 1}`",
          check: {
            kind: "value",
            expr: "seen",
            expected: "{0: 3, 2: 1, 4: 1, 3: 1}",
            at: { line: 9 },
          },
        },
        {
          question: "What is printed?",
          answer: "`3`",
          check: { kind: "stdout", expected: "3\n" },
        },
        {
          question: "Which three runs does the count stand for?",
          answer:
            "`[-3, 8]`, which is 5; `[4, -1, 2]`, which is 5; and all five changes, which is 10. Each pair of equal remainders marks one of them.",
          check: { kind: "judged" },
        },
        {
          question:
            "In a language where the remainder of -3 by 5 is -3, what goes wrong, and how do you fix it?",
          answer:
            "-3 and 2 are the same remainder class but land under different keys, so runs are missed. Normalise with `(r % size + size) % size` before the lookup.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "longest-even",
      type: "trace",
      title: "The longest run with as much sun as rain",
      subskills: ["transform", "seed-zero"],
      prompt: [
        "`longest_even(days)` returns the length of the longest run of consecutive days with as many sunny days as rainy ones. `first` maps each running lead to the first index where it occurred.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:stateful",
      program: py`
        def longest_even(days):
            first = {0: -1}
            lead = 0
            best = 0
            for i, d in enumerate(days):
                lead += 1 if d == "sun" else -1
                if lead in first:
                    best = max(best, i - first[lead])
                else:
                    first[lead] = i
            return best


        print(longest_even(["rain", "rain", "sun", "rain", "sun", "sun", "sun"]))
      `,
      checkpoints: [
        {
          question: "What is `lead` each time line 7 runs?",
          answer: "-1, -2, -1, -2, -1, 0 and 1.",
          check: {
            kind: "value",
            expr: "lead",
            expected: "[-1, -2, -1, -2, -1, 0, 1]",
            at: { line: 7, hit: "all" },
          },
        },
        {
          question: "What is `first` when the function returns?",
          answer: "`{0: -1, -1: 0, -2: 1, 1: 6}`",
          check: {
            kind: "value",
            expr: "first",
            expected: "{0: -1, -1: 0, -2: 1, 1: 6}",
            at: { line: 11 },
          },
        },
        {
          question: "What is printed?",
          answer: "`6`: days 0 to 5, three of rain and three of sun.",
          check: { kind: "stdout", expected: "6\n" },
        },
        {
          question: "Why does `first` keep only the first index of each lead, and never update it?",
          answer:
            "The longest run ending at i starts just after the earliest position with the same lead. A later position would give a shorter run.",
          check: { kind: "judged" },
        },
        {
          question: "What would be printed with `first = {0: 0}`, and why is -1 the right seed?",
          answer:
            "`5`. The seed stands for the position before day 0, where the lead is 0; with 0 the run from day 0 to day 5 is measured as 5 - 0 instead of 5 - (-1).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "window-or-prefix",
      type: "trigger",
      title: "Eight unlabelled statements",
      subskills: ["window-fails", "transform"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A lift logs each trip as a change in floors, up or down. For a daily report, the manager wants the number of runs of consecutive trips that sum to k floors, broken down by the trip each run ends on.",
          answer: "Prefix sum with a hash map",
          subconcept: "dsa.prefix-sums.prefix-sum-with-a-hash-map",
          why: '"Runs of consecutive trips that sum to k" over values that can go down: count earlier prefix sums equal to the running sum minus k.',
        },
        {
          text: "A quiz stores each answer as 1 for right and 0 for wrong. Report how many runs of consecutive questions have an equal number of zeros and ones.",
          answer: "Prefix sum with a hash map",
          subconcept: "dsa.prefix-sums.prefix-sum-with-a-hash-map",
          why: '"Equal number of zeros and ones": score 0 as -1, and a balanced run sums to 0.',
        },
        {
          text: "A warehouse logs daily stock changes, returns included. Count the runs of days whose sum is divisible by k, the size of a crate.",
          answer: "Prefix sum with a hash map",
          subconcept: "dsa.prefix-sums.prefix-sum-with-a-hash-map",
          why: '"Sum is divisible by k": key the dictionary on the running sum modulo k.',
        },
        {
          text: "A trader's daily profit list has negative numbers in it. Say whether some contiguous run of days made exactly 500.",
          answer: "Prefix sum with a hash map",
          subconcept: "dsa.prefix-sums.prefix-sum-with-a-hash-map",
          why: '"Contiguous" with negative numbers rules out a window; a set of earlier prefix sums answers yes or no.',
        },
        {
          text: "A step tracker stores one count per day and must answer thousands of questions about the sum of the elements between day i and day j.",
          answer: "Prefix sums",
          subconcept: "dsa.array-patterns.prefix-sums",
          why: '"Sum of the elements between day i and day j", asked many times, is a plain prefix array, DSA-P3.1. No dictionary is needed, because i and j are given.',
        },
        {
          text: "Study sessions are logged as positive minute counts. Find the first and last day of the shortest subarray with at least 90 minutes in it.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"Shortest subarray with" at least a total, over positive values only, is a variable-length window, DSA-D1.2. Growing always raises the total, so shrinking is safe.',
        },
        {
          text: "A playlist is a list of artist names. Find the longest stretch of songs that uses at most k different artists.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"At most k" distinct values is a validity rule a window can keep with a count dictionary, DSA-D1.2. There is no sum to match.',
        },
        {
          text: "A shop records positive sales for each day of the year. Report the best total over every 7 consecutive days.",
          answer: "Fixed-length sliding window",
          subconcept: "dsa.array-patterns.fixed-length-sliding-window",
          why: '"Every 7 consecutive days" is a fixed window, DSA-P3.2: add the entering day, remove the leaving one.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "input", type: "sequence" },
      { id: "seen", type: "mapping" },
    ],
    programs: [
      {
        id: "spans-by-end",
        code: py`
          def spans_by_end(changes, target):
              seen = {0: 1}
              running = 0
              ends = []
              for x in changes:
                  running += x
                  need = running - target
                  ends.append(seen.get(need, 0))
                  seen[running] = seen.get(running, 0) + 1
              return ends
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              { expr: "changes", pointers: [{ name: "x", expr: "loop_index(5)" }] },
              { expr: "ends", pointers: [] },
            ],
            vars: [
              { name: "running", expr: "running" },
              { name: "need", expr: "need" },
            ],
          },
          { type: "mapping", tables: [{ kind: "dict", expr: "seen" }] },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "changes = [1, 2, -3, 3, -1, 2], target = 2",
        program: "spans-by-end",
        call: "spans_by_end([1, 2, -3, 3, -1, 2], 2)",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Seed the dictionary with the empty prefix: sum 0, seen once.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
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
                    name: "running",
                    value: null,
                  },
                  {
                    name: "need",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Start the running sum at 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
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
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Start an empty list of counts, one per end index.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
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
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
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
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The running sum becomes 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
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
                    name: "running",
                    value: 1,
                  },
                  {
                    name: "need",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "A stretch ending here sums to 2 only if an earlier prefix was -1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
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
                    name: "running",
                    value: 1,
                  },
                  {
                    name: "need",
                    value: -1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "No earlier prefix was -1, so no stretch ends here.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0],
                    pointers: [],
                    highlight: [0],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 1,
                  },
                  {
                    name: "need",
                    value: -1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Record the prefix 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 1,
                  },
                  {
                    name: "need",
                    value: -1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [1, 1],
                    ],
                    highlight: [1],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 1,
                  },
                  {
                    name: "need",
                    value: -1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [1, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The running sum becomes 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: -1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [1, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Look for an earlier prefix of 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [1, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "The prefix 1 was seen once: [2] sums to 2.",
            ask: {
              kind: "value",
              prompt: "What number does the lookup append to `ends`?",
              answer: "1",
              check: {
                expr: "ends[-1]",
                expected: "1",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1],
                    pointers: [],
                    highlight: [1],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [1, 1],
                    ],
                    highlight: [1],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Record the prefix 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [1, 1],
                      [3, 1],
                    ],
                    highlight: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take -3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [1, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The running sum drops back to 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [1, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Look for an earlier prefix of -2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: -2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [1, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "No earlier prefix was -2, so no stretch ends here.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0],
                    pointers: [],
                    highlight: [2],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: -2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [1, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The prefix 0 now has a count of 2: the seed, and the sum after 1, 2 and -3.",
            ask: {
              kind: "value",
              prompt: "What is `seen[0]` after this store?",
              answer: "2",
              check: {
                expr: "seen[0]",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: -2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 1],
                    ],
                    highlight: [0],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: -2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The running sum is 3 again.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: -2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Look for an earlier prefix of 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "The prefix 1 matches once: [2, -3, 3] sums to 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1],
                    pointers: [],
                    highlight: [3],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 1],
                    ],
                    highlight: [1],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The prefix 3 now has a count of 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                    ],
                    highlight: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take -1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The running sum becomes 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 2,
                  },
                  {
                    name: "need",
                    value: 1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Look for an earlier prefix of 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 2,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "0 was seen twice, so two stretches end here: [1, 2, -3, 3, -1] and [3, -1].",
            ask: {
              kind: "choice",
              prompt: "How many stretches that sum to 2 end at this -1?",
              options: ["0", "1", "2"],
              answer: "2",
              check: {
                expr: "ends[-1]",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1, 2],
                    pointers: [],
                    highlight: [4],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 2,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                    ],
                    highlight: [0],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Record the prefix 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1, 2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 2,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                      [2, 1],
                    ],
                    highlight: [2],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 5,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1, 2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 2,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                      [2, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The running sum becomes 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 5,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1, 2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                      [2, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Look for an earlier prefix of 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 5,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1, 2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                      [2, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "The prefix 2 was seen once: the last value on its own sums to 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 5,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1, 2, 1],
                    pointers: [],
                    highlight: [5],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                      [2, 1],
                    ],
                    highlight: [2],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Record the prefix 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: 5,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1, 2, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                      [2, 1],
                      [4, 1],
                    ],
                    highlight: [4],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "No values are left, so the loop ends.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1, 2, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                      [2, 1],
                      [4, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Return the count for each end index. They add up to 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [1, 2, -3, 3, -1, 2],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [0, 1, 0, 1, 2, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [1, 1],
                      [3, 2],
                      [2, 1],
                      [4, 1],
                    ],
                  },
                ],
              },
            ],
            returns: [0, 1, 0, 1, 2, 1],
          },
        ],
      },
      {
        id: "B",
        label: "changes = [4, -1, -3, 4], target = 4",
        program: "spans-by-end",
        call: "spans_by_end([4, -1, -3, 4], 4)",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Seed the dictionary with the empty prefix: sum 0, seen once.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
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
                    name: "running",
                    value: null,
                  },
                  {
                    name: "need",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "Start the running sum at 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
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
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Start an empty list of counts, one per end index.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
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
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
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
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The running sum becomes 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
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
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: null,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Look for an earlier prefix of 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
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
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "The seed matches: [4] on its own sums to 4.",
            ask: {
              kind: "choice",
              prompt: "Does the lookup find an earlier prefix of 0?",
              options: ["Yes", "No"],
              answer: "Yes",
              check: {
                expr: "need in seen",
                expected: "True",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1],
                    pointers: [],
                    highlight: [0],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [[0, 1]],
                    highlight: [0],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Record the prefix 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [4, 1],
                    ],
                    highlight: [4],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take -1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [4, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The running sum becomes 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [4, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Look for an earlier prefix of -1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: -1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [4, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "No earlier prefix was -1, so no stretch ends here.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0],
                    pointers: [],
                    highlight: [1],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: -1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [4, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Record the prefix 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: -1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [4, 1],
                      [3, 1],
                    ],
                    highlight: [3],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take -3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 3,
                  },
                  {
                    name: "need",
                    value: -1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [4, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The running sum drops to 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: -1,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [4, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Look for an earlier prefix of -4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: -4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [4, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "No earlier prefix was -4, so no stretch ends here.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0, 0],
                    pointers: [],
                    highlight: [2],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: -4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 1],
                      [4, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The prefix 0 now has a count of 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: -4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [4, 1],
                      [3, 1],
                    ],
                    highlight: [0],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "Take the second 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 0,
                  },
                  {
                    name: "need",
                    value: -4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [4, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "The running sum is 4 again.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: -4,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [4, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Look for an earlier prefix of 0.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [4, 1],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "0 was seen twice: the whole list and the last 4 each sum to 4.",
            ask: {
              kind: "value",
              prompt: "How many stretches that sum to 4 end at the last value?",
              answer: "2",
              check: {
                expr: "ends[-1]",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0, 0, 2],
                    pointers: [],
                    highlight: [3],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [4, 1],
                      [3, 1],
                    ],
                    highlight: [0],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "The prefix 4 now has a count of 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0, 0, 2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [4, 2],
                      [3, 1],
                    ],
                    highlight: [4],
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            caption: "No values are left, so the loop ends.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0, 0, 2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [4, 2],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Return the count for each end index.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "changes",
                    cells: [4, -1, -3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "ends",
                    cells: [1, 0, 0, 2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "running",
                    value: 4,
                  },
                  {
                    name: "need",
                    value: 0,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "dict",
                    name: "seen",
                    entries: [
                      [0, 2],
                      [4, 2],
                      [3, 1],
                    ],
                  },
                ],
              },
            ],
            returns: [1, 0, 0, 2],
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 560,
      title: "Subarray Sum Equals K",
      url: "https://leetcode.com/problems/subarray-sum-equals-k/",
      difficulty: "medium",
      lists: [],
      reason: "Counting earlier prefix sums in a dictionary.",
    },
  ],

  defence: [
    '"Why a dictionary of counts and not a set of prefix sums?"',
    '"What does the {0: 1} entry stand for, and which answers disappear without it?"',
    '"Give me an input where a sliding window gets this wrong, and say why."',
    '"What are the time and space costs, and what would they be without the dictionary?"',
  ],
} satisfies SubconceptInput;
