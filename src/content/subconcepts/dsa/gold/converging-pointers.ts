// DSA-G3.1 Converging Pointers.
import { py, type SubconceptInput } from "../../../schema";

/** The view of a `closest_sum` step: the list with both pointers, the live range, `s` and `best`. */
function ends(nums: number[], left: number, right: number, s: number | null, best: number | null) {
  return [
    {
      type: "sequence" as const,
      arrays: [
        {
          name: "nums",
          cells: nums,
          pointers: [
            { name: "left", index: left },
            { name: "right", index: right },
          ],
          range: { from: left, to: right },
        },
      ],
      vars: [
        { name: "s", value: s },
        { name: "best", value: best },
      ],
    },
  ];
}

const A = [1, 4, 6, 9, 13];
const B = [2, 3, 8, 15];

export default {
  id: "dsa.two-pointers.converging-pointers",
  code: "DSA-G3.1",
  track: "dsa",
  tier: "gold",
  subtier: 2,
  pattern: "Two Pointers",
  name: "Converging Pointers",
  summary:
    "Walk one index in from each end of a sequence, moving exactly one per step, to search sorted pairs, check symmetry or reverse in place in O(n) time and O(1) extra space.",
  buildsOn: [
    "dsa.sequences.lists-and-tuples",
    "dsa.efficiency.big-o-from-code-structure",
    "dsa.arrays.complement-and-index-lookup",
  ],
  followedBy: [
    "dsa.recursion.divide-and-conquer-sorting",
    "dsa.matrices.matrix-index-manipulation",
  ],

  triggers: ['"sorted" together with "pair"', "palindrome", "reverse in place", "from both ends"],

  primer: {
    body: [
      {
        kind: "text",
        text: "Converging pointers start one index at each end, `left = 0` and `right = len(a) - 1`, and walk towards each other while `left < right`. Each turn looks at the pair under the two pointers and moves one of them one step inward. How many turns that allows, at most, is worth working out for yourself.",
      },
      {
        kind: "text",
        text: "On sorted numbers, the pair's sum says which pointer to move. Looking for a total of 45 in `[10, 15, 30, 45]`: 10 + 45 is 55, too much, so `right` steps in, because 45 is too big even beside the smallest value left. Then 10 + 30 is 40, too little, so `left` steps in. Then 15 + 30 is 45.",
      },
      {
        kind: "text",
        text: 'Symmetry needs no sum: compare `a[left]` with `a[right]` and stop at the first mismatch. "never odd or even" reads the same both ways once its spaces are dropped. When some elements must be ignored, step the pointer past them before comparing, and keep checking that the pointers have not crossed.',
      },
      {
        kind: "text",
        text: "Reversing in place is the same walk, with a swap on every turn.",
      },
      {
        kind: "text",
        text: "The move rule leans on sorted order. On unsorted input, sort first if the original positions do not matter, or use a value-to-index dictionary from DSA-G2.3.",
      },
    ],
    links: [
      {
        title: "Two-Pointer Overview",
        url: "https://www.hellointerview.com/learn/code/two-pointers/overview",
      },
      {
        title: "Two Sum (Sorted Array)",
        url: "https://www.hellointerview.com/learn/code/two-pointers/two-sum",
      },
      {
        title: "Container With Most Water",
        url: "https://www.hellointerview.com/learn/code/two-pointers/container-with-most-water",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "ends-and-condition",
        title: "Ends and condition",
        statement: "Place one pointer at each end and state the loop condition.",
        opening:
          '"You must check whether a row of 31 bus stop codes reads the same both ways. Where do your two indices start, what is the loop condition, and what happens to the middle code?"',
        level4:
          '"left starts at 0 and right at 30, and the loop runs while left is less than right. With 31 codes the middle one, index 15, is never compared, and it does not need to be, since it mirrors itself. With less-or-equal it would be compared with itself: harmless here, but in a pair sum it would use one element twice. That is at most 15 comparisons, O(n) time and O(1) space. An empty row gives right = -1, so the loop never runs and the answer is True."',
        belowLevel4:
          "The player starts `right` at `len(a)`, or cannot say what changes between `<` and `<=`.",
      },
      {
        id: "which-moves",
        title: "Which pointer moves",
        statement: "Explain which pointer moves and why the skipped pairs can never be answers.",
        opening:
          '"Sorted [24, 37, 42, 51, 63], target 79. The ends add up to 87. Which pointer moves, and which pairs have you just ruled out?"',
        level4:
          '"87 is too big, so right moves off 63. Every other pair with 63 uses a value of at least 24, so each sums to at least 87 and none can be 79: the whole column of 63 is gone. Next 24 + 51 is 75, too small, so left moves off 24: 51 is now the largest value left, so 24 cannot reach 79 with anything. Then 37 + 51 is 88, too big, so right moves off 51, and 37 + 42 is 79. Each step discards every remaining pair of one element, which is why one pass of at most n - 1 steps is enough."',
        belowLevel4:
          "The player moves the right pointer but cannot say why the pairs it skips are safe to drop.",
        followUps: [
          {
            when: "The player says the move is a guess that happens to work.",
            ask: '"Name one pair you skipped when right moved off 63, and its sum."',
          },
        ],
      },
      {
        id: "linear-bound",
        title: "O(n) against O(n^2)",
        statement:
          "Use the sorted order to justify O(n) time and O(1) space against the O(n^2) pair check.",
        opening:
          '"A sorted list of 50,000 prices. At most how many sums does your two-pointer loop compute, and how many would checking every pair take?"',
        level4:
          '"Each turn moves one pointer one step inward, so the gap right minus left starts at 49,999 and falls by one each turn: at most 49,999 sums. Every pair is 50,000 times 49,999 over 2, which is 1,249,975,000. The loop keeps two indices and a sum, so O(1) extra space. The bound needs the sorted order, because that is what lets one comparison drop a whole row of pairs."',
        belowLevel4:
          "The player says O(n) without a reason, or counts n squared pairs for the brute force.",
      },
      {
        id: "skip-ignored",
        title: "Skipping ignored items",
        statement: "Handle skipping characters or elements that should be ignored.",
        opening:
          '"Check whether a licence plate like "AB-121-BA" is symmetric when dashes do not count. What happens if two dashes sit next to each other, or the plate is all dashes?"',
        level4:
          '"Inside the loop, if the left character is a dash I move left and go round again, else if the right one is a dash I move right and go round again, and only when neither is a dash do I compare. Going round again re-tests left < right, so two dashes in a row are skipped one turn at a time and the pointers never cross. An all-dash plate skips until the pointers meet, and the answer is True. Each turn moves a pointer, so it is still O(n) time and O(1) space, where building a dash-free copy would cost O(n) space."',
        belowLevel4:
          "The player skips at most one ignored element per turn, or compares without re-testing that the pointers have not crossed.",
      },
      {
        id: "needs-sorted",
        title: "Why sorted",
        statement: "Say why this needs sorted input and what to use when the input is not sorted.",
        opening:
          '"Prices [29, 5, 13, 9], target 22. Run the two-pointer search as it is. What goes wrong, and what do you do instead?"',
        level4:
          '"29 + 9 is 38, too big, so right moves; 29 + 13 is 42 and 29 + 5 is 34, both too big, so the pointers meet and it says no. But 13 + 9 is 22. Moving right only makes the sum smaller when the values are sorted; here it skipped the answer. I either sort first, O(n log n) time, if the original positions do not matter, or use a dictionary from value to index, O(n) time and O(n) space, which keeps the positions."',
        belowLevel4:
          "The player says two pointers work on any list, or cannot give an alternative for unsorted input.",
      },
    ],
  },

  drills: [
    {
      id: "best-under",
      type: "trace",
      title: "best_under on six prices",
      subskills: ["ends-and-condition", "which-moves"],
      prompt: [
        "A shop lets you pick two gifts from a price list sorted from cheapest to dearest. `best_under` returns the largest total of two different gifts that does not go over `budget`, or -1.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def best_under(prices, budget):
            left, right = 0, len(prices) - 1
            best = -1
            while left < right:
                pair = prices[left] + prices[right]
                if pair > budget:
                    right -= 1
                else:
                    best = max(best, pair)
                    left += 1
            return best

        print(best_under([2, 5, 7, 10, 13, 16], 20))
      `,
      checkpoints: [
        {
          question: "List the values of `pair`, in order, each time line 5 has run.",
          answer: "18, 21, 18, 20, 23.",
          check: {
            kind: "value",
            expr: "pair",
            expected: "[18, 21, 18, 20, 23]",
            at: { line: 6, hit: "all" },
          },
        },
        {
          question: "What are `left` and `right` when `pair` is 21?",
          answer: "`1` and `5`.",
          check: {
            kind: "value",
            expr: "(left, right)",
            expected: "(1, 5)",
            at: { line: 6, when: "pair == 21" },
          },
        },
        {
          question:
            "When `pair` is 21, `right` moves. Which pairs does that rule out, and why can none of them be the answer?",
          answer:
            "Every pair of 16 with a price at index 1 to 4. Each of those prices is at least 5, so each pair is at least 21, over the budget.",
          check: { kind: "judged" },
        },
        {
          question:
            "The first `pair` is 18, and `left` moves. Why can no other pair with 2 beat 18?",
          answer:
            "16 is the dearest price, so 2 + 16 is the most 2 can make with anything, and it fits.",
          check: { kind: "judged" },
        },
        {
          question: "What is printed?",
          answer: "`20`",
          check: { kind: "stdout", expected: "20\n" },
        },
        {
          question: "How many pair totals does line 5 compute?",
          answer: "5, against 15 pairs.",
          check: { kind: "runs", line: 5, expected: 5 },
        },
      ],
    },
    {
      id: "less-or-equal",
      type: "predict",
      title: "The loop condition with <=",
      subskills: ["ends-and-condition"],
      prompt: [
        "Both functions use `<=` in the loop condition.",
        "Give the output without running the code.",
      ],
      program: py`
        def has_pair(nums, total):
            lo, hi = 0, len(nums) - 1
            while lo <= hi:
                s = nums[lo] + nums[hi]
                if s == total:
                    return True
                if s < total:
                    lo += 1
                else:
                    hi -= 1
            return False

        def mirrored(row):
            lo, hi = 0, len(row) - 1
            while lo <= hi:
                if row[lo] != row[hi]:
                    return False
                lo += 1
                hi -= 1
            return True

        print(has_pair([1, 4, 6], 8))
        print(has_pair([1, 4, 6], 9))
        print(mirrored([2, 9, 2]))
      `,
      expected: { kind: "prints", stdout: "True\nFalse\nTrue\n" },
      explanation: [
        "In the first call the pointers meet on 4, and 4 + 4 is 8, so one element is used twice and the answer is wrong.",
        "In the second call no value is half of 9, so meeting does no harm and the answer, False, is right.",
        "In `mirrored` the middle 9 is compared with itself, which always matches, so `<=` costs one wasted comparison and nothing else.",
      ],
      followUps: [
        {
          question: "Change line 3 to `while lo < hi:`. What is printed now?",
          line: 3,
          replacement: "while lo < hi:",
          expected: { kind: "prints", stdout: "False\nFalse\nTrue\n" },
        },
      ],
    },
    {
      id: "count-within",
      type: "implement",
      title: "count_within(sizes, limit)",
      subskills: ["which-moves"],
      prompt: [
        "A removal trolley carries two boxes at a time and is rated for `limit` kilos. `sizes` holds the box weights sorted from lightest to heaviest.",
        "Write the body of the loop in `count_within(sizes, limit)`, which returns how many pairs of positions `i < j` have `sizes[i] + sizes[j] <= limit`. Use the two pointers given, so that the whole count takes O(n) time.",
        "When the lightest and heaviest boxes left fit together, think about how many pairs that one check settles at once.",
      ],
      starter: py`
        def count_within(sizes, limit):
            left, right = 0, len(sizes) - 1
            count = 0
            while left < right:
                break
            return count
      `,
      tests: [
        { call: "count_within([1, 2, 3, 4], 5)", expected: "4" },
        { call: "count_within([2, 2, 2], 4)", expected: "3" },
        { call: "count_within([5, 6], 10)", expected: "0" },
        { call: "count_within([], 3)", expected: "0" },
        { call: "count_within([7], 20)", expected: "0" },
        { call: "count_within([1, 3, 3, 5, 9], 8)", expected: "6" },
        { call: "count_within([2, 4, 6, 8, 10], 100)", expected: "10" },
      ],
      reference: py`
        def count_within(sizes, limit):
            left, right = 0, len(sizes) - 1
            count = 0
            while left < right:
                if sizes[left] + sizes[right] <= limit:
                    count += right - left
                    left += 1
                else:
                    right -= 1
            return count
      `,
      wrong: [
        {
          why: "Counts one pair per check, but when the lightest box fits with the heaviest it fits with every box between them too.",
          code: py`
            def count_within(sizes, limit):
                left, right = 0, len(sizes) - 1
                count = 0
                while left < right:
                    if sizes[left] + sizes[right] <= limit:
                        count += 1
                        left += 1
                    else:
                        right -= 1
                return count
          `,
        },
        {
          why: "Moves the wrong pointers. After a fit it has counted every pair of the lightest box, but drops the heaviest instead, so the next fit counts some of the lightest box's pairs again.",
          code: py`
            def count_within(sizes, limit):
                left, right = 0, len(sizes) - 1
                count = 0
                while left < right:
                    if sizes[left] + sizes[right] <= limit:
                        count += right - left
                        right -= 1
                    else:
                        left += 1
                return count
          `,
        },
        {
          why: "Uses `<` instead of `<=`, so pairs that weigh exactly the limit are left out.",
          code: py`
            def count_within(sizes, limit):
                left, right = 0, len(sizes) - 1
                count = 0
                while left < right:
                    if sizes[left] + sizes[right] < limit:
                        count += right - left
                        left += 1
                    else:
                        right -= 1
                return count
          `,
        },
      ],
    },
    {
      id: "reverse-letters",
      type: "trace",
      title: "reverse_letters on ab3c9d",
      subskills: ["skip-ignored", "ends-and-condition"],
      prompt: [
        "`reverse_letters` reverses the letters of a list of characters in place, leaving every digit where it is. `ch.isdigit()` is True when the character `ch` is a digit.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def reverse_letters(chars):
            left, right = 0, len(chars) - 1
            while left < right:
                if chars[left].isdigit():
                    left += 1
                elif chars[right].isdigit():
                    right -= 1
                else:
                    chars[left], chars[right] = chars[right], chars[left]
                    left += 1
                    right -= 1

        code = list("ab3c9d")
        reverse_letters(code)
        print("".join(code))
      `,
      checkpoints: [
        {
          question: "What is `chars` just after the first swap?",
          answer: '`["d", "b", "3", "c", "9", "a"]`',
          check: {
            kind: "value",
            expr: "chars",
            expected: '["d", "b", "3", "c", "9", "a"]',
            at: { line: 10, hit: 1 },
          },
        },
        {
          question: "What are `left` and `right` just before the second swap?",
          answer: "`1` and `3`: `right` stepped past the 9 first.",
          check: {
            kind: "value",
            expr: "(left, right)",
            expected: "(1, 3)",
            at: { line: 9, hit: 2 },
          },
        },
        {
          question: "How many swaps happen?",
          answer: "2.",
          check: { kind: "runs", line: 9, expected: 2 },
        },
        {
          question:
            "What are `left` and `right` when the loop condition is tested for the last time?",
          answer: "`2` and `2`: they meet on the 3, which is never looked at.",
          check: {
            kind: "value",
            expr: "(left, right)",
            expected: "(2, 2)",
            at: { line: 3, hit: "last" },
          },
        },
        {
          question: "What is printed?",
          answer: "`dc3b9a`",
          check: { kind: "stdout", expected: "dc3b9a\n" },
        },
        {
          question: "With `while left <= right:` on line 3, would the output change? Why?",
          answer:
            "No. The extra turn has `left == right`: a digit there is skipped, and a letter there is swapped with itself.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "symmetric",
      type: "implement",
      title: "symmetric(readings)",
      subskills: ["skip-ignored"],
      prompt: [
        "A tide gauge logs one reading per hour, with `None` where a reading was lost. Engineers want to know whether the readings that were kept rise and fall symmetrically.",
        "Write `symmetric(readings)`, which returns True if the readings that are not `None` read the same from both ends, and False otherwise. Use two pointers and O(1) extra space: do not build a copy without the gaps.",
        "A reading of 0 is a real reading.",
      ],
      starter: py`
        def symmetric(readings):
            pass
      `,
      tests: [
        { call: "symmetric([4, None, 7, 4])", expected: "True" },
        { call: "symmetric([4, 7, None, 5])", expected: "False" },
        { call: "symmetric([None, None])", expected: "True" },
        { call: "symmetric([])", expected: "True" },
        { call: "symmetric([6])", expected: "True" },
        { call: "symmetric([3, None, None, 8, 3, None])", expected: "True" },
        { call: "symmetric([0, 5, None])", expected: "False" },
        { call: "symmetric([7, 4, 7, None])", expected: "True" },
      ],
      reference: py`
        def symmetric(readings):
            left, right = 0, len(readings) - 1
            while left < right:
                if readings[left] is None:
                    left += 1
                elif readings[right] is None:
                    right -= 1
                elif readings[left] != readings[right]:
                    return False
                else:
                    left += 1
                    right -= 1
            return True
      `,
      wrong: [
        {
          why: "Skips with `not readings[left]`, which treats a reading of 0 as a gap.",
          code: py`
            def symmetric(readings):
                left, right = 0, len(readings) - 1
                while left < right:
                    if not readings[left]:
                        left += 1
                    elif not readings[right]:
                        right -= 1
                    elif readings[left] != readings[right]:
                        return False
                    else:
                        left += 1
                        right -= 1
                return True
          `,
        },
        {
          why: "Skips gaps only on the left, so a gap on the right is compared with a real reading.",
          code: py`
            def symmetric(readings):
                left, right = 0, len(readings) - 1
                while left < right:
                    if readings[left] is None:
                        left += 1
                    elif readings[left] != readings[right]:
                        return False
                    else:
                        left += 1
                        right -= 1
                return True
          `,
        },
        {
          why: "Skips at most one gap on each side per turn and then compares, so two gaps in a row reach the comparison.",
          code: py`
            def symmetric(readings):
                left, right = 0, len(readings) - 1
                while left < right:
                    if readings[left] is None:
                        left += 1
                    if readings[right] is None:
                        right -= 1
                    if readings[left] != readings[right]:
                        return False
                    left += 1
                    right -= 1
                return True
          `,
        },
      ],
    },
    {
      id: "count-checks",
      type: "trace",
      title: "Every pair against both ends",
      subskills: ["linear-bound"],
      prompt: [
        "Both functions look for two values in a sorted list that add up to `total`, and return how many pairs they checked.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def all_pairs(nums, total):
            checks = 0
            for i in range(len(nums)):
                for j in range(i + 1, len(nums)):
                    checks += 1
                    if nums[i] + nums[j] == total:
                        return checks
            return checks

        def from_ends(nums, total):
            checks = 0
            lo, hi = 0, len(nums) - 1
            while lo < hi:
                checks += 1
                s = nums[lo] + nums[hi]
                if s == total:
                    return checks
                if s < total:
                    lo += 1
                else:
                    hi -= 1
            return checks

        data = [1, 3, 4, 6, 8, 10, 13, 15]
        print(all_pairs(data, 100), from_ends(data, 100))
        print(from_ends(data, 2))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`28 7`, then `7`.",
          check: { kind: "stdout", expected: "28 7\n7\n" },
        },
        {
          question: "How many times does the comparison on line 6 run?",
          answer: "28: 7 + 6 + 5 + 4 + 3 + 2 + 1.",
          check: { kind: "runs", line: 6, expected: 28 },
        },
        {
          question:
            "In `from_ends(data, 100)`, what is `hi - lo` each time the loop condition is tested?",
          answer: "7, 6, 5, 4, 3, 2, 1, 0: one less each turn.",
          check: {
            kind: "value",
            expr: "hi - lo",
            expected: "[7, 6, 5, 4, 3, 2, 1, 0]",
            at: { line: 13, when: "total == 100", hit: "all" },
          },
        },
        {
          question:
            "For n values and no pair that works, at most how many turns can `from_ends` take, and why? Give its time and extra space.",
          answer:
            "n - 1. The gap `hi - lo` starts at n - 1 and every turn moves exactly one pointer one step, so the gap falls by one until it is 0. That is O(n) time and O(1) extra space, for three integers.",
          check: { kind: "judged" },
        },
        {
          question:
            "For n values and no pair that works, at most how many turns does `all_pairs` take, and what are its time and extra space?",
          answer: "n(n - 1) / 2 checks, so O(n squared) time and O(1) extra space.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "unsorted",
      type: "predict",
      title: "two_fit on unsorted crates",
      subskills: ["needs-sorted"],
      prompt: [
        "A lift takes exactly two crates and must be filled to `cap`. `two_fit` says whether two crates can do it.",
        "Give the output without running the code.",
      ],
      program: py`
        def two_fit(weights, cap):
            lo, hi = 0, len(weights) - 1
            while lo < hi:
                s = weights[lo] + weights[hi]
                if s == cap:
                    return True
                if s < cap:
                    lo += 1
                else:
                    hi -= 1
            return False

        print(two_fit([7, 2, 4, 1], 6))
        print(two_fit([7, 2, 4, 1], 8))
      `,
      expected: { kind: "prints", stdout: "False\nTrue\n" },
      explanation: [
        "The first call should be True, since 2 + 4 is 6. But every pair with 7 is too big, so `hi` walks all the way down to 7 and the 2 and 4 are never paired.",
        "Moving `hi` only makes the sum smaller when the list is sorted. Here it skipped the answer.",
        "The second call is right by luck: 7 + 1, the two ends, are the answer.",
      ],
      followUps: [
        {
          question:
            "Look at the changed program, where line 2 is replaced by two lines that sort the weights first. What is printed now?",
          line: 2,
          replacement: "weights = sorted(weights)\nlo, hi = 0, len(weights) - 1",
          expected: { kind: "prints", stdout: "True\nTrue\n" },
        },
      ],
    },
    {
      id: "wrong-pointer",
      type: "predict",
      title: "The pointers moved the wrong way",
      subskills: ["which-moves"],
      prompt: [
        "Two friends split a bill using two items from a sorted menu. `split_ok` is meant to say whether two items cost exactly `total`.",
        "Give the output without running the code.",
      ],
      program: py`
        def split_ok(prices, total):
            lo, hi = 0, len(prices) - 1
            while lo < hi:
                s = prices[lo] + prices[hi]
                if s == total:
                    return True
                if s < total:
                    hi -= 1
                else:
                    lo += 1
            return False

        print(split_ok([2, 5, 8, 12], 13))
        print(split_ok([2, 5, 8, 12], 20))
      `,
      expected: { kind: "prints", stdout: "False\nFalse\n" },
      explanation: [
        "Both answers should be True: 5 + 8 is 13 and 8 + 12 is 20.",
        "For 13, the first sum, 14, is too big, so `lo` moves up, which makes every later sum bigger still: 17, then 20.",
        "For 20, the first sum, 14, is too small, so `hi` moves down, which makes every later sum smaller: 10, then 7.",
        "A sum that is too big must lose its largest value, and a sum that is too small must lose its smallest.",
      ],
    },
    {
      id: "ends-or-lookup",
      type: "trigger",
      title: "Both ends or a lookup",
      subskills: ["needs-sorted", "ends-and-condition"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "Parcel weights are listed sorted from lightest to heaviest. Say whether some pair of parcels weighs exactly 30 kg together.",
          answer: "Converging pointers",
          subconcept: "dsa.two-pointers.converging-pointers",
          why: '"Sorted" together with "pair": the sum of the two ends says which end to move.',
        },
        {
          text: "A puzzle board shows a row of number tiles, some of them blank. Say whether the row is a palindrome when blank tiles are ignored.",
          answer: "Converging pointers",
          subconcept: "dsa.two-pointers.converging-pointers",
          why: '"Palindrome": compare the two ends and move both inward, stepping past blanks.',
        },
        {
          text: "A music app stores a playlist as a list. Reverse it in place, without making a second list.",
          answer: "Converging pointers",
          subconcept: "dsa.two-pointers.converging-pointers",
          why: '"Reverse it in place": swap the two ends and move both inward.',
        },
        {
          text: "Parcels sit on a belt sorted by weight, and a robot can only pick from both ends of the belt. Pack them two to a crate under a weight limit, using as few crates as possible.",
          answer: "Converging pointers",
          subconcept: "dsa.two-pointers.converging-pointers",
          why: '"From both ends" on sorted input: the heaviest parcel left either shares a crate with the lightest or goes alone.',
        },
        {
          text: "Receipts are listed in the order they were printed. Find a pair with difference equal to an overcharge, and return the indices of both receipts.",
          answer: "Complement and index lookup",
          subconcept: "dsa.arrays.complement-and-index-lookup",
          why: '"Pair with difference" on unsorted input, and "return the indices": sorting would lose the positions, so a value-to-index dictionary, DSA-G2.3.',
        },
        {
          text: "A chat filter must remove all occurrences of a banned word from a list of words, in place.",
          answer: "Read and write pointers",
          subconcept: "dsa.two-pointers.read-and-write-pointers",
          why: '"Remove all occurrences" and "in place": both pointers move the same way, one reading and one writing, DSA-G3.2.',
        },
        {
          text: "From a list of parcel weights, find three numbers that sum to exactly 50 kg.",
          answer: "Sorting and sort-first problems",
          subconcept: "dsa.recursion.divide-and-conquer-sorting",
          why: '"Three numbers that sum to" needs a sort first and a converging search inside a loop, DSA-P1.2.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "input", type: "sequence" }],
    programs: [
      {
        id: "closest-sum",
        code: py`
          def closest_sum(nums, target):
              left, right = 0, len(nums) - 1
              best = nums[left] + nums[right]
              while left < right:
                  s = nums[left] + nums[right]
                  if abs(s - target) < abs(best - target):
                      best = s
                  if s < target:
                      left += 1
                  else:
                      right -= 1
              return best
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "nums",
                pointers: [
                  { name: "left", expr: "left" },
                  { name: "right", expr: "right" },
                ],
                range: { from: "left", to: "right" },
              },
            ],
            vars: [
              { name: "s", expr: "s" },
              { name: "best", expr: "best" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "nums = [1, 4, 6, 9, 13], target = 12",
        program: "closest-sum",
        call: "closest_sum([1, 4, 6, 9, 13], 12)",
        lines: "selected",
        steps: [
          { line: 2, caption: "Put one pointer at each end.", views: ends(A, 0, 4, null, null) },
          {
            line: 3,
            caption: "The two ends give the first guess, 14.",
            views: ends(A, 0, 4, null, 14),
          },
          {
            line: 5,
            caption: "1 + 13 is 14, 2 away from 12.",
            views: ends(A, 0, 4, 14, 14),
          },
          {
            line: 11,
            caption: "14 is too big, so `right` steps in off 13.",
            ask: {
              kind: "choice",
              prompt: "Which pointer moves?",
              options: ["left", "right"],
              answer: "right",
              check: { expr: "s < target", expected: "False" },
            },
            views: ends(A, 0, 3, 14, 14),
          },
          { line: 5, caption: "1 + 9 is 10, also 2 away.", views: ends(A, 0, 3, 10, 14) },
          {
            line: 9,
            caption: "10 is too small, so `left` steps in off 1.",
            ask: {
              kind: "choice",
              prompt: "Which pointer moves?",
              options: ["left", "right"],
              answer: "left",
              check: { expr: "s < target", expected: "True" },
            },
            views: ends(A, 1, 3, 10, 14),
          },
          { line: 5, caption: "4 + 9 is 13, 1 away.", views: ends(A, 1, 3, 13, 14) },
          {
            line: 7,
            caption: "13 is closer than 14, so it becomes the best.",
            ask: {
              kind: "value",
              prompt: "What is `best` now?",
              answer: "13",
              check: { expr: "best", expected: "13" },
            },
            views: ends(A, 1, 3, 13, 13),
          },
          {
            line: 11,
            caption: "13 is too big, so `right` steps in off 9.",
            views: ends(A, 1, 2, 13, 13),
          },
          { line: 5, caption: "4 + 6 is 10, 2 away.", views: ends(A, 1, 2, 10, 13) },
          {
            line: 9,
            caption: "10 is too small, so `left` steps in. The pointers meet.",
            views: ends(A, 2, 2, 10, 13),
          },
          {
            line: 12,
            caption: "Return 13 after 4 sums, not the 10 pairs of five values.",
            returns: 13,
            views: ends(A, 2, 2, 10, 13),
          },
        ],
      },
      {
        id: "B",
        label: "nums = [2, 3, 8, 15], target = 30",
        program: "closest-sum",
        call: "closest_sum([2, 3, 8, 15], 30)",
        lines: "selected",
        steps: [
          { line: 2, caption: "Put one pointer at each end.", views: ends(B, 0, 3, null, null) },
          {
            line: 3,
            caption: "The two ends give the first guess, 17.",
            views: ends(B, 0, 3, null, 17),
          },
          { line: 5, caption: "2 + 15 is 17, 13 short.", views: ends(B, 0, 3, 17, 17) },
          {
            line: 9,
            caption: "Too small, so `left` steps in off 2.",
            views: ends(B, 1, 3, 17, 17),
          },
          { line: 5, caption: "3 + 15 is 18.", views: ends(B, 1, 3, 18, 17) },
          {
            line: 7,
            caption: "18 is closer, so it becomes the best.",
            views: ends(B, 1, 3, 18, 18),
          },
          {
            line: 9,
            caption: "Still too small, so `left` steps in again.",
            ask: {
              kind: "choice",
              prompt: "Which pointer moves?",
              options: ["left", "right"],
              answer: "left",
              check: { expr: "s < target", expected: "True" },
            },
            views: ends(B, 2, 3, 18, 18),
          },
          { line: 5, caption: "8 + 15 is 23.", views: ends(B, 2, 3, 23, 18) },
          {
            line: 7,
            caption: "23 is the closest yet.",
            views: ends(B, 2, 3, 23, 23),
          },
          {
            line: 9,
            caption: "Too small again. `right` never moved, because 15 never made a sum too big.",
            views: ends(B, 3, 3, 23, 23),
          },
          {
            line: 12,
            caption: "Return 23, the two largest values.",
            returns: 23,
            views: ends(B, 3, 3, 23, 23),
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 125,
      title: "Valid Palindrome",
      url: "https://leetcode.com/problems/valid-palindrome/",
      difficulty: "easy",
      lists: ["NC", "TI"],
      reason: "Two ends moving inward, skipping characters that do not count.",
    },
    {
      order: 2,
      number: 167,
      title: "Two Sum II - Input Array Is Sorted",
      url: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "The sorted-pair trigger, and the argument for which pointer moves.",
    },
    {
      order: 3,
      number: 11,
      title: "Container With Most Water",
      url: "https://leetcode.com/problems/container-with-most-water/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason:
        "Converging pointers on input that is not sorted, where the pointer on the shorter side is the one that moves.",
    },
  ],

  defence: [
    '"Why does moving that pointer never skip the answer?"',
    '"What are the time and space costs, and how do they compare with checking every pair?"',
    '"What does your loop do with an empty input, and with a single element?"',
    '"The input is no longer sorted. What changes?"',
  ],
} satisfies SubconceptInput;
