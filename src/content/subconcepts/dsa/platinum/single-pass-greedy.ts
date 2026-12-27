// DSA-P3.3 Single-Pass Greedy: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.array-patterns.single-pass-greedy",
  code: "DSA-P3.3",
  track: "dsa",
  tier: "platinum",
  subtier: 3,
  pattern: "Array Patterns",
  name: "Single-Pass Greedy",
  summary:
    "Walk the input once, keep one small piece of state and a best answer so far, and update both with one comparison per element. Know why the local choice is safe, and how to break a rule that is not.",
  buildsOn: [
    "dsa.values-and-control-flow.loops-and-accumulators",
    "dsa.efficiency.big-o-from-code-structure",
    "dsa.recursion.divide-and-conquer-sorting",
  ],
  followedBy: [
    "dsa.greedy.reach-and-partition-greedy",
    "dsa.intervals.sort-and-merge",
    "dsa.dynamic-programming.decision-dp-on-a-sequence",
  ],

  triggers: ["largest", "so far", "maximum profit", "can you reach", "as many as possible"],

  primer: {
    body: [
      {
        kind: "text",
        text: "A single-pass greedy reads each element once and keeps two things: the state the rule needs, and the best answer so far. Each element updates the state, then one comparison decides whether the best changes. The pass is O(n) time and O(1) extra space.",
      },
      {
        kind: "text",
        text: 'The starting value of the best must be a real candidate or something every real candidate beats. Starting a running maximum at 0 quietly assumes some element is at least 0. The first element, or `float("-inf")`, makes no such assumption. Decide what an empty input should return before you pick.',
      },
      {
        kind: "text",
        text: "State the rule in one sentence, naming the one value it reads. For the longest run of a repeated letter in `aabbbab`: extend the run if this letter equals the last, otherwise start a new run of 1; the state is the current run's length.",
      },
      {
        kind: "text",
        text: "A greedy rule is only right if no later element can make an earlier choice regret it. To trust a rule, argue that any best answer can be changed, step by step, into the one the rule builds without getting worse.",
      },
      {
        kind: "text",
        text: "To distrust a rule, look for a tiny input where it fails. Try two or three elements whose sizes do not divide each other. One failure sinks the rule: try another, or explore every option with dynamic programming.",
      },
    ],
    links: [
      {
        title: "Greedy Algorithms Overview",
        url: "https://www.hellointerview.com/learn/code/greedy/overview",
      },
      {
        title: "Best Time to Buy and Sell Stock",
        url: "https://www.hellointerview.com/learn/code/greedy/best-time-to-buy-and-sell-stock",
      },
      {
        title: "Jump Game",
        url: "https://www.hellointerview.com/learn/code/greedy/jump-game",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "running-best",
        title: "Running best",
        statement: "Keep a running best and update it with one comparison per element.",
        opening:
          '"Readings arrive one at a time: 13, 27, 21, 27, 40. Say the best after each one, how many comparisons you make, and what you would return if two readings tie for the best."',
        level4:
          '"I start the best at the first reading, 13, then compare each new one with it: 27 beats 13, 21 does not, 27 only ties, 40 beats 27. The best goes 13, 27, 27, 27, 40, after four comparisons, one per reading after the first. With a strict `>`, a tie keeps the earlier reading, which is what I want if the question says the first time. It is O(n) time and O(1) space, and it works on a stream because it never looks back. Sorting first would also find it, but costs O(n log n) and needs all the readings at once."',
        belowLevel4:
          "The player stores every value and calls `max` at the end, or cannot say which tie wins.",
      },
      {
        id: "initial-value",
        title: "The starting value",
        statement:
          "Choose the initial value of the running best so that it is correct for negative numbers and a single element.",
        opening:
          '"A diver logs depths below sea level as negative numbers, such as `[-41, -18, -66]`. Your shallowest-depth function starts its best at 0. What does it return, and what do you start it at instead?"',
        level4:
          "\"It returns 0, a depth that was never logged, because every reading is below 0 and none beats it. I start at the first reading, -41, or at `float('-inf')`, so the answer is -18. With one reading, the loop changes nothing and the answer is that reading. With no readings, starting from the first one raises an error and `-inf` returns minus infinity, so I decide that case on purpose and say it. Starting at 0 is only right when 0 is a real candidate, like a balance before any payments, or the empty choice in a problem that allows it.\"",
        belowLevel4: "The player starts at 0 out of habit, or cannot name an input that breaks it.",
        followUps: [
          {
            when: "The player says 0 is fine because it is the smallest number.",
            ask: '"Run your code by hand on `[-41]`. What does it return?"',
          },
        ],
      },
      {
        id: "greedy-choice",
        title: "The greedy choice",
        statement:
          "State the greedy choice in one sentence and the one piece of state it depends on.",
        opening:
          '"Charging posts along a straight road give 17, 6, 22 and 9 units of charge, and the hops after them cost 11, 14, 19 and 8. You start at the first post with an empty battery. Can you reach the end? Give the rule in one sentence and the one value it tracks."',
        level4:
          '"The rule: at each post add its charge, pay for the next hop, and stop as soon as the battery would go below zero. The one value is the battery level. Here it goes 17 minus 11 is 6, then 6 plus 6 minus 14 is minus 2, so I cannot reach the end: the second hop fails."',
        belowLevel4:
          "The player describes the loop line by line but cannot say the rule in one sentence, or tracks several values when one is enough.",
      },
      {
        id: "why-safe",
        title: "Why the local choice is safe",
        statement:
          "Give an argument for why the local choice never rules out the best overall answer.",
        opening:
          '"A bus has 19 seats and groups of 11, 4, 7, 2 and 9 people want to ride, each group together or not at all. You seat as many groups as possible by taking the smallest first. Why is that never worse than any other choice?"',
        level4:
          '"Sorted, the groups are 2, 4, 7, 9 and 11. Smallest first takes 2, 4 and 7, which is 13 seats, and 9 more would make 22, so three groups. The argument: take any best seating. If it skips a small group and seats a bigger one, swapping them keeps the count and never uses more seats. Repeating the swap turns any best seating into the smallest-first one without losing a group, so smallest first is also best. It costs O(n log n) for the sort and O(n) for the pass. If the goal were the most people rather than the most groups, the swap would lose people, and the rule would no longer be safe."',
        belowLevel4:
          'The player says "it is greedy so it is optimal", or shows that it works on one example instead of arguing for every input.',
      },
      {
        id: "counterexample",
        title: "Breaking a greedy rule",
        statement: "Produce a small counterexample for a greedy rule that does not work.",
        opening:
          '"A friend says: to fill a 22-litre tank with the fewest bucketfuls, always use the biggest bucket that still fits. The buckets hold 16, 11 and 1 litres. Is the rule safe?"',
        level4:
          '"No. Biggest first takes 16, then 1 six times: seven bucketfuls. Two 11s fill it in two. The rule fails because taking 16 leaves 6, which only the small bucket fits. To find a counterexample fast, I pick sizes that do not divide each other and a target that a middle size fills exactly. With buckets of 10, 5 and 1 the rule happens to work, so one passing example proves nothing. The safe method tries every last bucket for every amount, a table of amount times buckets, O(amount times k)."',
        belowLevel4: "The player tries a few inputs where the rule works and concludes it is safe.",
      },
    ],
  },

  drills: [
    {
      id: "float-needed",
      type: "trace",
      title: "The float a till needs",
      subskills: ["running-best", "initial-value"],
      prompt: [
        "A market stall opens with some cash in the till. Each change is money taken (positive) or paid out (negative). `float_needed(changes)` returns the least starting cash that keeps the till from ever going below zero.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def float_needed(changes):
            balance = 0
            lowest = 0
            for c in changes:
                balance += c
                if balance < lowest:
                    lowest = balance
            return -lowest

        print(float_needed([20, -35, 10, -15, 30, -25]))
      `,
      checkpoints: [
        {
          question: "Give `(balance, lowest)` after each turn of the loop.",
          answer: "(20, 0), (-15, -15), (-5, -15), (-20, -20), (10, -20) and (-15, -20).",
          check: {
            kind: "value",
            expr: "(balance, lowest)",
            expected: "[(20, 0), (-15, -15), (-5, -15), (-20, -20), (10, -20), (-15, -20)]",
            at: { line: 4, when: "loop_index(4) >= 1", hit: "all" },
          },
        },
        {
          question: "How many times does `lowest` change, on line 7?",
          answer: "Twice: at -15 and at -20.",
          check: { kind: "runs", line: 7, expected: 2 },
        },
        {
          question: "What is printed?",
          answer: "`20`: the till dips to 20 below its starting cash after the fourth change.",
          check: { kind: "stdout", expected: "20\n" },
        },
        {
          question: "`lowest` starts at 0, not at the first balance. Why is 0 right here?",
          answer:
            "The moment before any change is real: the till holds its starting cash. If every balance stays above 0, no float is needed and 0 is the answer.",
          check: { kind: "judged" },
        },
        {
          question: "In one sentence, what is the rule, and which value does it track?",
          answer:
            "Add each change to the running balance and remember the lowest balance seen; the tracked value is the balance.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "best-starts-at-zero",
      type: "predict",
      title: "A running maximum that starts at 0",
      subskills: ["initial-value"],
      prompt: [
        "`warmest(temps)` is meant to return the highest temperature in a non-empty list.",
        "Give the output without running the code.",
      ],
      program: py`
        def warmest(temps):
            best = 0
            for t in temps:
                if t > best:
                    best = t
            return best

        print(warmest([-7, -3, -12]))
        print(warmest([4]))
        print(warmest([-2]))
      `,
      expected: { kind: "prints", stdout: "0\n4\n0\n" },
      explanation: [
        "`best` starts at 0, and in a winter list no temperature is above 0, so `best` never changes and 0 comes back, a temperature nobody recorded.",
        "A single positive reading works only because it beats 0. A single negative reading fails the same way.",
      ],
      followUps: [
        {
          question: "Change line 2 so that every call returns a temperature from its list.",
          line: 2,
          replacement: "best = temps[0]",
          expected: { kind: "prints", stdout: "-3\n4\n-2\n" },
        },
        {
          question: "Change line 2 to start from minus infinity instead. What is printed?",
          line: 2,
          replacement: 'best = float("-inf")',
          expected: { kind: "prints", stdout: "-3\n4\n-2\n" },
        },
      ],
    },
    {
      id: "biggest-coin-first",
      type: "predict",
      title: "The biggest coin first",
      subskills: ["counterexample"],
      prompt: [
        "This rule pays an amount by taking the biggest coin that still fits, again and again. `coins` is sorted from largest to smallest, and each value can be used any number of times.",
        "Give the output without running the code.",
      ],
      program: py`
        def biggest_first(coins, amount):
            used = []
            for c in coins:
                while amount >= c:
                    amount -= c
                    used.append(c)
            return used

        print(biggest_first([4, 3, 1], 6))
        print(biggest_first([5, 2, 1], 9))
      `,
      expected: { kind: "prints", stdout: "[4, 1, 1]\n[5, 2, 2]\n" },
      explanation: [
        "For 6 the rule takes 4 and is left with 2, which only 1s can pay: three coins. Two 3s pay 6 with two coins, so the rule is not safe for these coins.",
        "For 9 with 5, 2 and 1 the rule happens to find the fewest coins. One example where a rule works proves nothing; one where it fails is enough to reject it.",
      ],
      followUps: [
        {
          question: "Change line 10 to pay 8 with coins `[5, 4, 1]`. What is printed?",
          line: 10,
          replacement: "print(biggest_first([5, 4, 1], 8))",
          expected: { kind: "prints", stdout: "[4, 1, 1]\n[5, 1, 1, 1]\n" },
        },
      ],
    },
    {
      id: "peak-day",
      type: "implement",
      title: "peak_day(readings)",
      subskills: ["running-best", "initial-value"],
      prompt: [
        "A meter gives at least one reading per day. Write `peak_day(readings)`, which returns a tuple `(reading, position)`: the highest reading, and its position counting from 0. If the highest reading appears more than once, give its first position.",
        "`readings` may be an iterator, so read it once, from front to back, with one comparison per reading. Readings may be negative.",
      ],
      starter: py`
        def peak_day(readings):
            pass
      `,
      tests: [
        { call: "peak_day(iter([3, 9, 4, 9]))", expected: "(9, 1)" },
        { call: "peak_day(iter([-8, -2, -5]))", expected: "(-2, 1)" },
        { call: "peak_day(iter([-4]))", expected: "(-4, 0)" },
        { call: "peak_day([6, 6])", expected: "(6, 0)" },
        { call: "peak_day(iter([0, -1]))", expected: "(0, 0)" },
      ],
      reference: py`
        def peak_day(readings):
            best = float("-inf")
            best_day = None
            for day, r in enumerate(readings):
                if r > best:
                    best, best_day = r, day
            return best, best_day
      `,
      alsoAccepted: [
        py`
          def peak_day(readings):
              best = None
              best_day = None
              for day, r in enumerate(readings):
                  if best is None or r > best:
                      best, best_day = r, day
              return best, best_day
        `,
      ],
      wrong: [
        {
          why: "Starts the best at 0, so a list of negative readings returns 0, which was never read.",
          code: py`
            def peak_day(readings):
                best = 0
                best_day = 0
                for day, r in enumerate(readings):
                    if r > best:
                        best, best_day = r, day
                return best, best_day
          `,
        },
        {
          why: "Uses `>=`, so a later reading that only ties takes over and the last position comes back.",
          code: py`
            def peak_day(readings):
                best = float("-inf")
                best_day = None
                for day, r in enumerate(readings):
                    if r >= best:
                        best, best_day = r, day
                return best, best_day
          `,
        },
        {
          why: "Reads the input twice, with `max` and then `index`, which an iterator cannot do.",
          code: py`
            def peak_day(readings):
                best = max(readings)
                return best, readings.index(best)
          `,
        },
        {
          why: "Starts from `readings[0]`, which an iterator does not allow, so it raises `TypeError`.",
          code: py`
            def peak_day(readings):
                best = readings[0]
                best_day = 0
                for day, r in enumerate(readings):
                    if r > best:
                        best, best_day = r, day
                return best, best_day
          `,
        },
      ],
    },
    {
      id: "most-parcels",
      type: "implement",
      title: "most_parcels(weights, capacity)",
      subskills: ["greedy-choice", "why-safe"],
      prompt: [
        "A courier's van can carry a total weight of `capacity`. Write `most_parcels(weights, capacity)`, which returns the largest number of parcels the van can carry at once.",
        "Do not change the caller's list. Sorting is allowed.",
      ],
      starter: py`
        def most_parcels(weights, capacity):
            pass
      `,
      tests: [
        { call: "most_parcels([5, 3, 3], 6)", expected: "2" },
        { call: "most_parcels([7, 2, 4, 1], 7)", expected: "3" },
        { call: "most_parcels([9], 8)", expected: "0" },
        { call: "most_parcels([], 10)", expected: "0" },
        { call: "most_parcels([2, 2, 2], 6)", expected: "3" },
        {
          setup: "w = [4, 1, 3]\nmost_parcels(w, 4)",
          call: "w",
          expected: "[4, 1, 3]",
        },
      ],
      reference: py`
        def most_parcels(weights, capacity):
            count = 0
            for w in sorted(weights):
                if w > capacity:
                    break
                capacity -= w
                count += 1
            return count
      `,
      wrong: [
        {
          why: "Takes the heaviest parcels first, which fills the van with fewer parcels.",
          code: py`
            def most_parcels(weights, capacity):
                count = 0
                for w in sorted(weights, reverse=True):
                    if w <= capacity:
                        capacity -= w
                        count += 1
                return count
          `,
        },
        {
          why: "Takes the parcels in the order given, so an early heavy parcel crowds out lighter ones.",
          code: py`
            def most_parcels(weights, capacity):
                count = 0
                for w in weights:
                    if w <= capacity:
                        capacity -= w
                        count += 1
                return count
          `,
        },
        {
          why: "Stops when a parcel exactly fills what is left, with `>=` where the parcel still fits.",
          code: py`
            def most_parcels(weights, capacity):
                count = 0
                for w in sorted(weights):
                    if w >= capacity:
                        break
                    capacity -= w
                    count += 1
                return count
          `,
        },
        {
          why: "Sorts the caller's list in place, so the caller's order is lost.",
          code: py`
            def most_parcels(weights, capacity):
                weights.sort()
                count = 0
                for w in weights:
                    if w > capacity:
                        break
                    capacity -= w
                    count += 1
                return count
          `,
        },
      ],
    },
    {
      id: "smallest-frame-that-fits",
      type: "trace",
      title: "Riders and bike frames",
      subskills: ["why-safe", "greedy-choice"],
      prompt: [
        "Each rider needs a bike frame at least their size, and each frame goes to one rider. `matched(riders, frames)` seats as many riders as possible: the smallest rider first, on the smallest frame that fits.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def matched(riders, frames):
            riders = sorted(riders)
            frames = sorted(frames)
            j = 0
            count = 0
            for need in riders:
                while j < len(frames) and frames[j] < need:
                    j += 1
                if j == len(frames):
                    break
                count += 1
                j += 1
            return count

        print(matched([7, 4, 9, 5], [6, 4, 8, 3, 5]))
      `,
      checkpoints: [
        {
          question: "Give `(rider, frame)` for each rider who gets a frame, smallest rider first.",
          answer: "Rider 4 gets frame 4, rider 5 gets frame 5, and rider 7 gets frame 8.",
          check: {
            kind: "value",
            expr: "(need, frames[j])",
            expected: "[(4, 4), (5, 5), (7, 8)]",
            accept: ["[4, 5, 8]", "{4: 4, 5: 5, 7: 8}", "[(4, 4), (5, 5), (7, 8), (9, None)]"],
            at: { line: 11, hit: "all" },
          },
        },
        {
          question: "How many frames are passed over on line 8?",
          answer: "Two: frame 3, too small for rider 4, and frame 6, too small for rider 7.",
          check: { kind: "runs", line: 8, expected: 2 },
        },
        {
          question: "What is printed?",
          answer: "`3`: rider 9 finds no frame left.",
          check: { kind: "stdout", expected: "3\n" },
        },
        {
          question: "State the greedy choice in one sentence, and the one value it moves.",
          answer:
            "Give the smallest waiting rider the smallest frame that fits; the value is `j`, the first frame not yet used or passed over.",
          check: { kind: "judged" },
        },
        {
          question:
            "Why is it safe to give rider 4 the smallest frame that fits, rather than a bigger one?",
          answer:
            "Take any best matching. If it gives rider 4 a bigger frame, swap that frame with frame 4: every rider still fits, because whoever had frame 4 fits the bigger one too, and the count does not drop. So the greedy choice is part of some best answer.",
          check: { kind: "judged" },
        },
        {
          question: "Why can a frame passed over on line 8 never be useful later?",
          answer:
            "Riders come in increasing size, so a frame too small for this rider is too small for every rider after it.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "biggest-climb",
      type: "trace",
      title: "The biggest unbroken climb",
      subskills: ["running-best", "why-safe"],
      prompt: [
        "A hiker logs altitude in metres at each checkpoint. `biggest_climb(alts)` returns the most height gained in one unbroken uphill stretch.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def biggest_climb(alts):
            climb = 0
            best = 0
            for i in range(1, len(alts)):
                if alts[i] > alts[i - 1]:
                    climb += alts[i] - alts[i - 1]
                else:
                    climb = 0
                if climb > best:
                    best = climb
            return best

        print(biggest_climb([120, 150, 140, 160, 210, 205, 260, 300]))
      `,
      checkpoints: [
        {
          question: "Give `(climb, best)` after each turn of the loop.",
          answer: "(30, 30), (0, 30), (20, 30), (70, 70), (0, 70), (55, 70) and (95, 95).",
          check: {
            kind: "value",
            expr: "(climb, best)",
            expected: "[(30, 30), (0, 30), (20, 30), (70, 70), (0, 70), (55, 70), (95, 95)]",
            at: { line: 4, when: "loop_index(4) >= 1", hit: "all" },
          },
        },
        {
          question: "How many times does `best` change?",
          answer: "Three: when `i` is 1, 4 and 7.",
          check: { kind: "runs", line: 10, expected: 3 },
        },
        {
          question: "What is printed?",
          answer: "`95`, the climb from 205 to 300.",
          check: { kind: "stdout", expected: "95\n" },
        },
        {
          question:
            "When the path drops from 210 to 205, `climb` is thrown away. Why can that never lose the answer?",
          answer:
            "The 70 metres already climbed are saved in `best`, and the next stretch cannot include them, because a drop breaks the stretch. Nothing about the old climb helps any later stretch.",
          check: { kind: "judged" },
        },
        {
          question:
            "Why may `best` start at 0 here, unlike a maximum-element loop over a list that can hold negative numbers?",
          answer:
            "A climb is never negative, and a walk with no uphill step really has a biggest climb of 0. Here 0 is a real answer, not a guess.",
          check: { kind: "judged" },
        },
        {
          question:
            "What does `biggest_climb([500])` return, and how many times does the loop body run?",
          answer: "0, and the body never runs, because `range(1, 1)` is empty.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "biggest-first-join",
      type: "predict",
      title: "Joining the biggest number first",
      subskills: ["counterexample", "greedy-choice"],
      prompt: [
        "This rule makes the largest possible number by writing the given numbers side by side, biggest number first. `str(n)` turns a number into its digits as a string.",
        "Give the output without running the code.",
      ],
      program: py`
        def join_biggest_first(nums):
            out = ""
            for n in sorted(nums, reverse=True):
                out += str(n)
            return out

        print(join_biggest_first([9, 34, 5]))
        print(join_biggest_first([7, 61, 8]))
      `,
      expected: { kind: "prints", stdout: "3495\n6187\n" },
      explanation: [
        "Sorted from biggest, `[9, 34, 5]` is 34, 9, 5, so the result is 3495. Putting 9 first gives 9534, which is larger.",
        "The rule compares the numbers, but the joined result depends on which digits come first. A small counterexample, a one-digit number beside a bigger two-digit one, is enough to reject it.",
        "Ordering by the digits as text fixes both of these lists, but `[3, 30]` still comes out as 303 instead of 330, so that rule fails too.",
      ],
      followUps: [
        {
          question:
            "Change line 3 to order the numbers by their digits as text, biggest first. What is printed?",
          line: 3,
          replacement: "for n in sorted(nums, key=str, reverse=True):",
          expected: { kind: "prints", stdout: "9534\n8761\n" },
        },
      ],
    },
    {
      id: "one-pass-or-explore",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["greedy-choice", "counterexample"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "From a day of meter readings, report the largest reading and the first time it was seen.",
          answer: "Single-pass greedy",
          subconcept: "dsa.array-patterns.single-pass-greedy",
          why: '"Largest" over one pass: a running maximum with one comparison per reading.',
        },
        {
          text: "A leaderboard shows, after every game, the best score so far.",
          answer: "Single-pass greedy",
          subconcept: "dsa.array-patterns.single-pass-greedy",
          why: '"So far" means the best is updated as each game arrives and never revisited.',
        },
        {
          text: "A pop-up stall knows its profit or loss for each hour of the day ahead, and may pack up for good after any hour. Find the maximum profit.",
          answer: "Single-pass greedy",
          subconcept: "dsa.array-patterns.single-pass-greedy",
          why: '"Maximum profit" with one choice, when to stop: keep the running total as state and the best total so far.',
        },
        {
          text: "Monthly savings and bills are listed for a year. Starting with nothing, can you reach December without ever going overdrawn?",
          answer: "Single-pass greedy",
          subconcept: "dsa.array-patterns.single-pass-greedy",
          why: '"Can you reach" the end, with a running balance as the one piece of state: fail the moment it goes below zero.',
        },
        {
          text: "A hall has one stage and a fixed number of minutes. Book as many acts as possible, each with its own length.",
          answer: "Single-pass greedy",
          subconcept: "dsa.array-patterns.single-pass-greedy",
          why: '"As many acts as possible" under one limit: sort, then take the shortest act that still fits.',
        },
        {
          text: "Pay 63 pence with the fewest coins when the coins are worth 1, 15 and 25 pence.",
          answer: "Decision DP on a sequence",
          accept: ["Knapsack DP", "One-dimensional DP"],
          subconcept: "dsa.dynamic-programming.decision-dp-on-a-sequence",
          why: '"Fewest coins" with sizes that do not divide each other: biggest first gives 25, 25 and thirteen 1s, but four 15s and three 1s use fewer, so every option must be explored, DSA-M3.1.',
        },
        {
          text: "Leaflet houses along a street to reach the most residents in total, but you cannot take two adjacent houses.",
          answer: "One-dimensional DP",
          accept: ["Decision DP on a sequence"],
          subconcept: "dsa.dynamic-programming.one-dimensional-dp",
          why: '"Cannot take two adjacent": taking the biggest house can rule out two neighbours worth more, so each house is a take-or-skip decision, DSA-D10.1.',
        },
        {
          text: "Choose which parcels to load for the most total value, with a limited capacity of 45 kilos.",
          answer: "Knapsack DP",
          subconcept: "dsa.dynamic-programming.knapsack-dp",
          why: '"Limited capacity" with a value to maximise, not a count: no single sort order is safe, so it is a take-or-skip table, DSA-M3.4.',
        },
        {
          text: "Sprinklers along a lawn each water a stretch around themselves. Turn on the fewest sprinklers that cover the whole range of the lawn.",
          answer: "Reach and partition greedy",
          subconcept: "dsa.greedy.reach-and-partition-greedy",
          why: '"Cover the whole range" is greedy, but it commits to a sprinkler only when the stretch covered so far runs out, DSA-M4.1. A single running best is not enough.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "temps", type: "sequence" }],
    programs: [
      {
        id: "longest-rise",
        code: py`
          def longest_rise(temps):
              run = 1
              best = 1
              for i in range(1, len(temps)):
                  if temps[i] > temps[i - 1]:
                      run += 1
                  else:
                      run = 1
                  if run > best:
                      best = run
              return best
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "temps",
                pointers: [{ name: "i", expr: "i" }],
                range: { from: "i - run + 1", to: "i" },
              },
            ],
            vars: [
              { name: "run", expr: "run" },
              { name: "best", expr: "best" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "temps = [3, 5, 6, 2, 4, 7, 9, 1]",
        program: "longest-rise",
        call: "longest_rise([3, 5, 6, 2, 4, 7, 9, 1])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start the current run at 1: the first reading on its own.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "The best starts at 1 too, so a single reading gives 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Move to index 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 1,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            result: {
              expr: "temps[i] > temps[i - 1]",
              value: true,
            },
            caption: "5 > 3: the rise continues.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 1,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Extend the run to 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "run > best",
              value: true,
            },
            caption: "A run of 2 beats the best of 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "New best: 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Move to index 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            result: {
              expr: "temps[i] > temps[i - 1]",
              value: true,
            },
            caption: "6 > 5: still rising.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Extend the run to 3.",
            ask: {
              kind: "value",
              prompt: "What is `run` now?",
              answer: "3",
              check: {
                expr: "run",
                expected: "3",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 3,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "run > best",
              value: true,
            },
            caption: "3 beats 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 3,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "New best: 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 3,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Move to index 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 3,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            result: {
              expr: "temps[i] > temps[i - 1]",
              value: false,
            },
            caption: "2 is not above 6: the rise breaks.",
            ask: {
              kind: "choice",
              prompt: "Does the run extend or restart?",
              options: ["Extend", "Restart"],
              answer: "Restart",
              check: {
                expr: "temps[i] > temps[i - 1]",
                expected: "False",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 3,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Restart the run at 1: only the 2 is in it.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 3,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "run > best",
              value: false,
            },
            caption: "1 does not beat 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 3,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Move to index 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 4,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            result: {
              expr: "temps[i] > temps[i - 1]",
              value: true,
            },
            caption: "4 > 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 4,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Extend the run to 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "run > best",
              value: false,
            },
            caption: "2 does not beat 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Move to index 5.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            result: {
              expr: "temps[i] > temps[i - 1]",
              value: true,
            },
            caption: "7 > 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Extend the run to 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 3,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "run > best",
              value: false,
            },
            caption: "3 only ties the best, so the best stays.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 3,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Move to index 6.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 3,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            result: {
              expr: "temps[i] > temps[i - 1]",
              value: true,
            },
            caption: "9 > 7.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 3,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Extend the run to 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 4,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "run > best",
              value: true,
            },
            caption: "4 beats 3.",
            ask: {
              kind: "choice",
              prompt: "Does the best change on this step?",
              options: ["Yes", "No"],
              answer: "Yes",
              check: {
                expr: "run > best",
                expected: "True",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 4,
                  },
                  {
                    name: "best",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "New best: 4, the run 2, 4, 7, 9.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 6,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 6,
                    },
                    highlight: [6],
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 4,
                  },
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Move to index 7.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 4,
                      to: 7,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 4,
                  },
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            result: {
              expr: "temps[i] > temps[i - 1]",
              value: false,
            },
            caption: "1 is not above 9.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 4,
                      to: 7,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 4,
                  },
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Restart the run at 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 7,
                      to: 7,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "run > best",
              value: false,
            },
            caption: "1 does not beat 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 7,
                      to: 7,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "No readings are left.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 7,
                      to: 7,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Return 4.",
            returns: 4,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [3, 5, 6, 2, 4, 7, 9, 1],
                    pointers: [
                      {
                        name: "i",
                        index: 7,
                      },
                    ],
                    range: {
                      from: 7,
                      to: 7,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 4,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "temps = [4, 4, 9, 2, 8]",
        program: "longest-rise",
        call: "longest_rise([4, 4, 9, 2, 8])",
        lines: "all",
        steps: [
          {
            line: 2,
            caption: "Start the current run at 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            caption: "The best starts at 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Move to index 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 1,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            result: {
              expr: "temps[i] > temps[i - 1]",
              value: false,
            },
            caption: "4 is not above 4: an equal reading is not a rise.",
            ask: {
              kind: "choice",
              prompt: "Does the run extend or restart?",
              options: ["Extend", "Restart"],
              answer: "Restart",
              check: {
                expr: "temps[i] > temps[i - 1]",
                expected: "False",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 1,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Restart the run at 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 1,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "run > best",
              value: false,
            },
            caption: "1 does not beat 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                    range: {
                      from: 1,
                      to: 1,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Move to index 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            result: {
              expr: "temps[i] > temps[i - 1]",
              value: true,
            },
            caption: "9 > 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Extend the run to 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "run > best",
              value: true,
            },
            caption: "2 beats 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "New best: 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Move to index 3.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            result: {
              expr: "temps[i] > temps[i - 1]",
              value: false,
            },
            caption: "2 is not above 9.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Restart the run at 1.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 3,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "run > best",
              value: false,
            },
            caption: "1 does not beat 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                    range: {
                      from: 3,
                      to: 3,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "Move to index 4.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 4,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 5,
            result: {
              expr: "temps[i] > temps[i - 1]",
              value: true,
            },
            caption: "8 > 2.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                    range: {
                      from: 4,
                      to: 4,
                    },
                  },
                ],
                vars: [
                  {
                    name: "run",
                    value: 1,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            caption: "Extend the run to 2.",
            ask: {
              kind: "value",
              prompt: "What is `run` now?",
              answer: "2",
              check: {
                expr: "run",
                expected: "2",
              },
            },
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            result: {
              expr: "run > best",
              value: false,
            },
            caption: "2 only ties the best, so the best stays.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 4,
            caption: "No readings are left.",
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Return 2.",
            returns: 2,
            views: [
              {
                type: "sequence",
                arrays: [
                  {
                    name: "temps",
                    cells: [4, 4, 9, 2, 8],
                    pointers: [
                      {
                        name: "i",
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
                    name: "run",
                    value: 2,
                  },
                  {
                    name: "best",
                    value: 2,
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
      number: 121,
      title: "Best Time to Buy and Sell Stock",
      url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
      difficulty: "easy",
      lists: ["NC", "TI"],
      reason: "A running minimum and a best answer in one pass.",
    },
    {
      order: 2,
      number: 53,
      title: "Maximum Subarray",
      url: "https://leetcode.com/problems/maximum-subarray/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Deciding at each element whether to extend or restart.",
    },
    {
      order: 3,
      number: 55,
      title: "Jump Game",
      url: "https://leetcode.com/problems/jump-game/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Tracking the farthest reach.",
    },
  ],

  defence: [
    '"What exactly does your state hold after the i-th element, and what does your best hold?"',
    '"What does your code return for a single element, and for an input where every value is negative?"',
    '"Why can one pass never miss the best answer here?"',
    '"I change the rule slightly. Give me the smallest input you can find where the new rule fails."',
  ],
} satisfies SubconceptInput;
