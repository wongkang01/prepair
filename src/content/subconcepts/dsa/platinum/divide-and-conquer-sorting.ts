// DSA-P1.2 Sorting and Sort-First Problems: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.recursion.divide-and-conquer-sorting",
  code: "DSA-P1.2",
  track: "dsa",
  tier: "platinum",
  subtier: 1,
  pattern: "Recursion",
  name: "Sorting and Sort-First Problems",
  summary:
    "Sort in O(n log n) by dividing the work: merge sort splits and merges, quicksort partitions and recurses. When only the values matter, sort first so that a converging pair search, run inside a loop, finds pairs and triples.",
  buildsOn: [
    "dsa.recursion.recursion-fundamentals",
    "dsa.searching-and-sorting.elementary-sorting",
    "dsa.two-pointers.converging-pointers",
  ],
  followedBy: [
    "dsa.intervals.sort-and-merge",
    "dsa.array-patterns.heap-basics",
    "dsa.array-patterns.single-pass-greedy",
  ],

  triggers: [
    "sort without the built-in",
    "O(n log n)",
    "split in half",
    "three numbers that sum to",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Merge sort splits the list in half, sorts each half with the same function, then merges the halves. The merge keeps a pointer in each half, copies the smaller front value, and copies the leftovers when one half runs out: `[2, 9]` and `[4, 5]` give 2, 4, 5, 9.",
      },
      {
        kind: "text",
        text: "Quicksort partitions around a pivot: smaller values go to its left and the rest to its right. The pivot is then in its final place, and each side is sorted the same way. Merge sort works after its recursive calls; quicksort, before them.",
      },
      {
        kind: "text",
        text: "In the recursion tree, each level holds all n values, so a level costs O(n), and halving gives about log2 n levels. When a pivot keeps landing at one end instead, the tree is n levels deep.",
      },
      {
        kind: "text",
        text: "A stable sort keeps equal keys in their input order. Merge sort is stable if the merge takes from the left half on a tie, and it needs O(n) extra memory. In-place quicksort needs only its call stack, but its swaps can reorder equal keys.",
      },
      {
        kind: "text",
        text: "When only the values matter, not their positions, sort first: the converging pair search from Gold then replaces a nested loop. For three values, fix one and run the pair search on the values after it, skipping any value equal to the one before it.",
      },
    ],
    links: [],
    references: [
      {
        title: "3-Sum",
        url: "https://www.hellointerview.com/learn/code/two-pointers/3-sum",
      },
      {
        title: "Triangle Numbers",
        url: "https://www.hellointerview.com/learn/code/two-pointers/valid-triangle-number",
      },
    ],
  },

  rubric: {
    subskills: [
      {
        id: "merge-sort",
        title: "Merge sort and the merge",
        statement:
          "Describe merge sort as split, sort each half, merge, and write the merge with two pointers.",
        opening:
          '"Merge `[3, 8, 20]` with `[1, 8, 23, 29]` out loud, pointer by pointer. Which 8 goes first, and why does it matter?"',
        level4:
          '"Merge sort splits the list at the middle, sorts each half with a recursive call, and merges. For the merge I keep i in the left list and j in the right. 3 against 1: take 1, move j. 3 against 8: take 3. Then 8 against 8: I take the left one on a tie, with `<=`, so equal values keep their input order and the sort is stable. Then the right 8, then 20, 23 and 29 as the comparisons go. When one list runs out I copy the rest of the other. The merge is O(m + n) time with a new list of that size; the full sort is O(n log n) with O(n) extra memory."',
        belowLevel4:
          "The player describes the split but cannot write the merge loop, or forgets to copy the leftover values when one list runs out.",
      },
      {
        id: "quicksort",
        title: "Quicksort and partition",
        statement: "Describe quicksort as partition around a pivot, then sort each side.",
        opening:
          '"Run quicksort on `[50, 20, 80, 35, 90, 45]` with the last element as the pivot. What does the list look like after the first partition, and what happens next?"',
        level4:
          '"The pivot is 45. I keep a write position w at the start and scan the others: 20 and 35 are smaller, so they are swapped to the front, giving 20, 35 in positions 0 and 1. Then I swap the pivot into position 2: `[20, 35, 45, 50, 90, 80]`. 45 is now where it will stay. Next I sort `[20, 35]` and `[50, 90, 80]` the same way, and nothing needs merging afterwards. The partition is O(n) per level with O(1) extra space; with good pivots the whole sort is O(n log n)."',
        belowLevel4:
          "The player cannot say where the pivot ends up after one partition, or thinks quicksort merges the two sides afterwards.",
      },
      {
        id: "recursion-tree",
        title: "Reading off n log n",
        statement:
          "Describe the recursion tree and read off O(n log n) from its depth and the work per level.",
        opening:
          '"Merge sort runs on 1,024 numbers. How many levels of merging does its recursion tree have, how much work is each level, and what is the total?"',
        level4:
          '"1,024 is 2 to the 10th, so the halving goes 1,024, 512 and so on down to 1: ten levels of merging above the single values. Every level holds all 1,024 values split across its sub-lists, so each level places 1,024 values, O(n). Ten levels times 1,024 is about 10,000 placements, which is n log2 n, so O(n log n). Insertion sort on the same list could need about half a million comparisons. The tree has 2n - 1 calls, and the stack is only about 11 frames deep."',
        belowLevel4:
          "The player says n log n by heart but cannot say where the n and the log n come from.",
      },
      {
        id: "worst-case",
        title: "Quicksort worst case",
        statement: "State the quicksort worst case and the input that triggers it.",
        opening:
          '"Your quicksort takes the first element as the pivot. Someone sorts 10,000 prices that are already in descending order. What happens?"',
        level4:
          '"The first element is the largest, so every other value goes to its left and the right side is empty. Each partition only removes the pivot, so the sizes go 10,000, 9,999 and so on: about 10,000 times 9,999 over 2, roughly 50 million comparisons, O(n squared). The recursion is also about 10,000 deep, so in Python a recursive version raises RecursionError first. Sorted input and sorted backwards do this with a first or last pivot, and so does all-equal input when the partition sends every equal value to one side, as a `<` comparison does. A random pivot or the median of the first, middle and last values makes it unlikely, and merge sort never has this case."',
        belowLevel4:
          "The player says the worst case is O(n squared) but cannot name the input, or names random input.",
        followUps: [
          {
            when: "The player says sorted input is the best case for quicksort.",
            ask: '"Partition `[1, 2, 3, 4]` around its first element. How big is each side?"',
          },
        ],
      },
      {
        id: "stability-and-space",
        title: "Stability and extra space",
        statement: "Compare the two on stability and extra space.",
        opening:
          '"Library loans are already sorted by borrower. You now sort them by due date, and loans due on the same day must stay in borrower order. Merge sort or in-place quicksort, and what does each cost in extra memory?"',
        level4:
          '"Merge sort, because it is stable: the merge takes from the left half on a tie, so loans due the same day keep their borrower order. It needs O(n) extra memory for the merged lists. In-place quicksort needs only the call stack, O(log n) with good pivots and O(n) at worst, but its swaps jump values past equal ones, so it is not stable. Python\'s own sort is stable and O(n log n), so outside an interview I would use `sorted` with a key."',
        belowLevel4:
          "The player cannot say what stable means with an example, or says quicksort needs no memory at all.",
      },
      {
        id: "sort-first",
        title: "Sort first, then search",
        statement:
          "Recognise when sorting first makes a pair or triple search possible, and reuse the converging pair search inside a loop with duplicate skipping.",
        opening:
          '"Say whether any four numbers in a list of 1,000 add up to exactly 250. Walk me through your plan and its cost."',
        level4:
          '"Only the values matter, not where they were, so I may sort: O(n log n). Then I fix the first value with one loop and the second with a loop inside it, and run the converging pair search on what is left. If the sum is too small, the low pointer moves up; if too large, the high pointer moves down. That is O(n cubed), against O(n to the 4th) for four nested loops. If I had to list every distinct group, I would also skip a fixed value equal to the one before it, and move a pointer past repeats after a match. If the question wanted the original indices, sorting would lose them, so I would keep (value, index) pairs."',
        belowLevel4:
          "The player sorts when positions are needed, or reaches for a set of pairs instead of the pointer search.",
      },
    ],
  },

  drills: [
    {
      id: "merge-sort-levels",
      type: "trace",
      title: "Merge sort on eight numbers",
      subskills: ["merge-sort", "recursion-tree"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:recursion",
      program: py`
        def merge_sort(nums):
            if len(nums) <= 1:
                return nums
            mid = len(nums) // 2
            left = merge_sort(nums[:mid])
            right = merge_sort(nums[mid:])
            out = []
            i = j = 0
            while i < len(left) and j < len(right):
                if left[i] <= right[j]:
                    out.append(left[i])
                    i += 1
                else:
                    out.append(right[j])
                    j += 1
            out.extend(left[i:])
            out.extend(right[j:])
            return out

        print(merge_sort([38, 12, 71, 5, 44, 19, 60, 27]))
      `,
      checkpoints: [
        {
          question: "Which sub-lists of four are split on line 4, in order?",
          answer: "`[38, 12, 71, 5]`, then `[44, 19, 60, 27]`.",
          check: {
            kind: "value",
            expr: "nums",
            expected: "[[38, 12, 71, 5], [44, 19, 60, 27]]",
            at: { line: 4, when: "len(nums) == 4", hit: "all" },
          },
        },
        {
          question: "Which sub-lists of two are split, in order?",
          answer: "`[38, 12]`, `[71, 5]`, `[44, 19]` and `[60, 27]`.",
          check: {
            kind: "value",
            expr: "nums",
            expected: "[[38, 12], [71, 5], [44, 19], [60, 27]]",
            at: { line: 4, when: "len(nums) == 2", hit: "all" },
          },
        },
        {
          question: "How many calls reach the base case on line 3?",
          answer: "8, one for each single value.",
          check: { kind: "runs", line: 3, expected: 8 },
        },
        {
          question: "What does the call for `[38, 12, 71, 5]` return?",
          answer: "`[5, 12, 38, 71]`",
          check: {
            kind: "value",
            expr: "out",
            expected: "[5, 12, 38, 71]",
            at: { line: 18, when: "len(nums) == 4", hit: 1 },
          },
        },
        {
          question: "How many times does the comparison on line 10 run in the whole sort?",
          answer:
            "17: 4 at the bottom level, 6 for the two merges of four, and 7 for the last merge.",
          check: { kind: "runs", line: 10, expected: 17 },
        },
        {
          question: "What is printed?",
          answer: "`[5, 12, 19, 27, 38, 44, 60, 71]`",
          check: { kind: "stdout", expected: "[5, 12, 19, 27, 38, 44, 60, 71]\n" },
        },
        {
          question:
            "How many levels of merging are there, and how many values are placed into `out` on each level?",
          answer:
            "3 levels, because 8 halves to 4, 2 and 1. Each level places all 8 values, so 24 placements in all: n times log2 n.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "one-outer-turn",
      type: "trace",
      title: "first_triple: one fixed value and two pointers",
      subskills: ["sort-first"],
      prompt: [
        "`first_triple(nums, target)` returns the first three values it finds, smallest first, that add up to `target`, or `None`.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def first_triple(nums, target):
            nums = sorted(nums)
            for i in range(len(nums) - 2):
                lo, hi = i + 1, len(nums) - 1
                while lo < hi:
                    s = nums[i] + nums[lo] + nums[hi]
                    if s == target:
                        return (nums[i], nums[lo], nums[hi])
                    if s < target:
                        lo += 1
                    else:
                        hi -= 1
            return None

        print(first_triple([22, 13, 17, 8, 6, 26, 16], 37))
      `,
      checkpoints: [
        {
          question: "What is `nums` once line 2 has run?",
          answer: "`[6, 8, 13, 16, 17, 22, 26]`",
          check: {
            kind: "value",
            expr: "nums",
            expected: "[6, 8, 13, 16, 17, 22, 26]",
            at: { line: 2, moment: "after" },
          },
        },
        {
          question: "While `i` is 0, which pairs `(lo, hi)` are tried on line 6, in order?",
          answer: "`(1, 6)`, `(1, 5)`, `(2, 5)`, `(2, 4)` and `(3, 4)`.",
          check: {
            kind: "value",
            expr: "(lo, hi)",
            expected: "[(1, 6), (1, 5), (2, 5), (2, 4), (3, 4)]",
            at: { line: 6, when: "i == 0", hit: "all" },
          },
        },
        {
          question:
            "While `i` is 0, what are the sums `s` for the pairs `(lo, hi)` tried on line 6, in order?",
          answer: "40, 36, 41, 36 and 39.",
          check: {
            kind: "value",
            expr: "s",
            expected: "[40, 36, 41, 36, 39]",
            at: { line: 7, when: "i == 0", hit: "all" },
          },
        },
        {
          question: "Why does the loop move on to `i` equal to 1?",
          answer:
            "After the sum 39, `hi` moves down to 3, which meets `lo`. Every pair for the fixed value 6 has been ruled out.",
          check: { kind: "judged" },
        },
        {
          question: "How many sums does line 6 compute in the whole run?",
          answer: "9: five for the fixed value 6 and four for 8.",
          check: { kind: "runs", line: 6, expected: 9 },
        },
        {
          question: "What is printed?",
          answer: "`(8, 13, 16)`",
          check: { kind: "stdout", expected: "(8, 13, 16)\n" },
        },
        {
          question: "Why is this function allowed to sort the list?",
          answer:
            "It returns values, not positions, so losing the original order costs nothing. Sorting is what tells each pointer which way to move.",
          check: { kind: "judged" },
        },
        {
          question:
            "Suppose the task were to list every distinct triple, and the list held two 6s. What goes wrong when `i` moves from the first 6 to the second, and what is the fix?",
          answer:
            "The pair search runs again for the same fixed value and finds the same triples a second time. Skip `i` when `nums[i]` equals `nums[i - 1]`.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "one-partition",
      type: "predict",
      title: "One partition around the first value",
      subskills: ["quicksort", "worst-case"],
      prompt: [
        "`partition_first` partitions `nums[lo..hi]` around its first value and returns where that value ends up.",
        "Give the output without running the code.",
      ],
      program: py`
        def partition_first(nums, lo, hi):
            pivot = nums[lo]
            w = lo + 1
            for r in range(lo + 1, hi + 1):
                if nums[r] < pivot:
                    nums[w], nums[r] = nums[r], nums[w]
                    w += 1
            nums[lo], nums[w - 1] = nums[w - 1], nums[lo]
            return w - 1

        data = [6, 9, 3, 8, 1, 7, 4]
        p = partition_first(data, 0, len(data) - 1)
        print(p, data)
      `,
      expected: { kind: "prints", stdout: "3 [4, 3, 1, 6, 9, 7, 8]\n" },
      explanation: [
        "The pivot is 6. Scanning from position 1, the values below 6 are 3, 1 and 4, and each is swapped to the next write position, giving `[6, 3, 1, 4, 9, 7, 8]` with `w` at 4.",
        "The last swap puts 6 at position 3, after the three smaller values. The sides are not sorted yet; that is the job of the two recursive calls.",
      ],
      followUps: [
        {
          question: "Change line 11 so that `data` is `[1, 3, 4, 6, 7, 8, 9]`. What is printed?",
          line: 11,
          replacement: "data = [1, 3, 4, 6, 7, 8, 9]",
          expected: { kind: "prints", stdout: "0 [1, 3, 4, 6, 7, 8, 9]\n" },
        },
      ],
    },
    {
      id: "no-skip",
      type: "predict",
      title: "Distinct pairs without the skip",
      subskills: ["sort-first"],
      prompt: [
        "`pairs(nums, target)` is meant to list each distinct pair of values that adds up to `target` once. The line that skips repeated values is missing.",
        "Give the output without running the code.",
      ],
      program: py`
        def pairs(nums, target):
            nums = sorted(nums)
            out = []
            lo, hi = 0, len(nums) - 1
            while lo < hi:
                s = nums[lo] + nums[hi]
                if s < target:
                    lo += 1
                elif s > target:
                    hi -= 1
                else:
                    out.append((nums[lo], nums[hi]))
                    lo += 1
                    hi -= 1
            return out

        print(pairs([5, 1, 9, 5, 1, 9, 5, 7, 3], 10))
      `,
      expected: { kind: "prints", stdout: "[(1, 9), (1, 9), (3, 7), (5, 5)]\n" },
      explanation: [
        "Sorted, the list is `[1, 1, 3, 5, 5, 5, 7, 9, 9]`. After the first `(1, 9)` both pointers move one step and land on another 1 and another 9, so the same pair is found again.",
        "`(5, 5)` comes out once only because the pointers cross straight after it.",
      ],
      followUps: [
        {
          question:
            "Replace line 14 so that, after a match, `lo` also moves past every value equal to the one just used.",
          line: 14,
          replacement: "hi -= 1\nwhile lo < hi and nums[lo] == nums[lo - 1]:\n    lo += 1",
          expected: { kind: "prints", stdout: "[(1, 9), (3, 7), (5, 5)]\n" },
        },
      ],
    },
    {
      id: "merge-records",
      type: "implement",
      title: "merge_records(a, b), stable",
      subskills: ["merge-sort", "stability-and-space"],
      prompt: [
        "Two lists of `(name, score)` records are each sorted by score, low to high. Write `merge_records(a, b)`, which returns one list of all the records sorted by score.",
        "When scores tie, every record from `a` comes before every record from `b`, and records from the same list keep their order. Do not use `sorted` or `sort`.",
      ],
      starter: py`
        def merge_records(a, b):
            pass
      `,
      forbidden: ["sorted", "sort"],
      tests: [
        {
          call: 'merge_records([("ann", 2), ("bo", 5)], [("cy", 3)])',
          expected: '[("ann", 2), ("cy", 3), ("bo", 5)]',
        },
        {
          call: 'merge_records([("dan", 4), ("eve", 4)], [("fay", 4)])',
          expected: '[("dan", 4), ("eve", 4), ("fay", 4)]',
        },
        {
          call: 'merge_records([("gus", 1), ("hal", 6)], [("ivy", 1), ("jo", 6)])',
          expected: '[("gus", 1), ("ivy", 1), ("hal", 6), ("jo", 6)]',
        },
        { call: 'merge_records([], [("kim", 7)])', expected: '[("kim", 7)]' },
        { call: 'merge_records([("lu", 3)], [])', expected: '[("lu", 3)]' },
      ],
      reference: py`
        def merge_records(a, b):
            out = []
            i = j = 0
            while i < len(a) and j < len(b):
                if a[i][1] <= b[j][1]:
                    out.append(a[i])
                    i += 1
                else:
                    out.append(b[j])
                    j += 1
            out.extend(a[i:])
            out.extend(b[j:])
            return out
      `,
      alsoAccepted: [
        py`
          def merge_records(a, b):
              out = []
              i = j = 0
              for _ in range(len(a) + len(b)):
                  if j == len(b) or (i < len(a) and a[i][1] <= b[j][1]):
                      out.append(a[i])
                      i += 1
                  else:
                      out.append(b[j])
                      j += 1
              return out
        `,
      ],
      wrong: [
        {
          why: "Takes from `b` on a tie with `<`, so equal scores come out in the wrong order and the merge is not stable.",
          code: py`
            def merge_records(a, b):
                out = []
                i = j = 0
                while i < len(a) and j < len(b):
                    if a[i][1] < b[j][1]:
                        out.append(a[i])
                        i += 1
                    else:
                        out.append(b[j])
                        j += 1
                out.extend(a[i:])
                out.extend(b[j:])
                return out
          `,
        },
        {
          why: "Compares whole records, so the names decide the order before the scores do.",
          code: py`
            def merge_records(a, b):
                out = []
                i = j = 0
                while i < len(a) and j < len(b):
                    if a[i] <= b[j]:
                        out.append(a[i])
                        i += 1
                    else:
                        out.append(b[j])
                        j += 1
                out.extend(a[i:])
                out.extend(b[j:])
                return out
          `,
        },
        {
          why: "Stops when either list runs out and never copies what is left of the other.",
          code: py`
            def merge_records(a, b):
                out = []
                i = j = 0
                while i < len(a) and j < len(b):
                    if a[i][1] <= b[j][1]:
                        out.append(a[i])
                        i += 1
                    else:
                        out.append(b[j])
                        j += 1
                return out
          `,
        },
      ],
    },
    {
      id: "sorted-is-worst",
      type: "trace",
      title: "Quicksort on sorted and shuffled input",
      subskills: ["worst-case", "quicksort"],
      prompt: [
        "This quicksort partitions each range around its first value, then sorts each side in place.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: py`
        def quicksort(nums, lo, hi):
            if lo >= hi:
                return
            pivot = nums[lo]
            w = lo + 1
            for r in range(lo + 1, hi + 1):
                if nums[r] < pivot:
                    nums[w], nums[r] = nums[r], nums[w]
                    w += 1
            nums[lo], nums[w - 1] = nums[w - 1], nums[lo]
            quicksort(nums, lo, w - 2)
            quicksort(nums, w, hi)

        a = [1, 2, 3, 4, 5, 6, 7, 8]
        quicksort(a, 0, 7)
        b = [5, 2, 7, 1, 8, 4, 6, 3]
        quicksort(b, 0, 7)
        print(a == b)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`True`: both lists end up as 1 to 8.",
          check: { kind: "stdout", expected: "True\n" },
        },
        {
          question: "How many times does the comparison on line 7 run while sorting `a`?",
          answer: "28: 7 + 6 + 5 + 4 + 3 + 2 + 1, because each pivot is the smallest value left.",
          check: { kind: "runs", line: 7, when: "nums is a", expected: 28 },
        },
        {
          question: "How many times does the comparison on line 7 run while sorting `b`?",
          answer: "13. The first pivot, 5, splits the rest into 4 and 3 values.",
          check: { kind: "runs", line: 7, when: "nums is b", expected: 13 },
        },
        {
          question:
            "How many `quicksort` frames are on the stack at the deepest point while sorting `a`?",
          answer: "8: each call removes only its pivot, so the ranges go 0..7, 1..7 and so on.",
          check: {
            kind: "value",
            expr: 'call_stack().count("quicksort")',
            expected: "8",
            at: { line: 3, when: "nums is a", hit: "deepest" },
          },
        },
        {
          question:
            "How many `quicksort` frames are on the stack at the deepest point while sorting `b`?",
          answer: "4.",
          check: {
            kind: "value",
            expr: 'call_stack().count("quicksort")',
            expected: "4",
            at: { line: 3, when: "nums is b", hit: "deepest" },
          },
        },
        {
          question:
            "For n values already in order, how many comparisons does this quicksort make, and which other inputs do the same?",
          answer:
            "n(n - 1) / 2, so O(n squared), with a stack n deep. Values in reverse order and all-equal values also leave one side empty every time. A random pivot, or the median of the first, middle and last values, avoids it in practice.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "equal-scores",
      type: "predict",
      title: "Quicksort on records with equal scores",
      subskills: ["stability-and-space"],
      prompt: [
        "This quicksort partitions each range around its first value, and sorts `(name, score)` records by score.",
        "Give the output without running the code.",
      ],
      program: py`
        def quicksort(recs, lo, hi):
            if lo >= hi:
                return
            pivot = recs[lo][1]
            w = lo + 1
            for r in range(lo + 1, hi + 1):
                if recs[r][1] < pivot:
                    recs[w], recs[r] = recs[r], recs[w]
                    w += 1
            recs[lo], recs[w - 1] = recs[w - 1], recs[lo]
            quicksort(recs, lo, w - 2)
            quicksort(recs, w, hi)

        recs = [("ana", 2), ("ben", 1), ("cal", 1), ("dev", 3)]
        quicksort(recs, 0, len(recs) - 1)
        print([name for name, score in recs])
      `,
      expected: { kind: "prints", stdout: "['cal', 'ben', 'ana', 'dev']\n" },
      explanation: [
        "The first partition keeps ben and cal in place, then swaps the pivot ana with cal, the last of the smaller values. That jump puts cal in front of ben.",
        "ben and cal have the same score, so the second call never swaps them back. A stable sort would give ben, cal, ana, dev; merge sort with a `<=` merge does.",
      ],
    },
    {
      id: "count-the-work",
      type: "trace",
      title: "Work per level for sixteen values",
      subskills: ["recursion-tree", "stability-and-space"],
      prompt: [
        "This merge sort places one value into `out` on each turn of the loop on line 9.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:recursion",
      program: py`
        def merge_sort(nums):
            if len(nums) <= 1:
                return nums
            mid = len(nums) // 2
            left = merge_sort(nums[:mid])
            right = merge_sort(nums[mid:])
            out = []
            i = j = 0
            for _ in range(len(nums)):
                if j == len(right) or (i < len(left) and left[i] <= right[j]):
                    out.append(left[i])
                    i += 1
                else:
                    out.append(right[j])
                    j += 1
            return out

        data = [15, 3, 9, 12, 1, 7, 14, 6, 11, 2, 16, 8, 4, 13, 5, 10]
        print(merge_sort(data) == list(range(1, 17)))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`True`",
          check: { kind: "stdout", expected: "True\n" },
        },
        {
          question: "How many calls to `merge_sort` are made?",
          answer: "31: 1 + 2 + 4 + 8 + 16.",
          check: { kind: "runs", line: 2, expected: 31 },
        },
        {
          question: "How many values are placed by the calls whose `nums` has four values?",
          answer: "16: four such calls, four values each.",
          check: { kind: "runs", line: 10, when: "len(nums) == 4", expected: 16 },
        },
        {
          question: "How many values are placed by the top call?",
          answer: "16.",
          check: { kind: "runs", line: 10, when: "len(nums) == 16", expected: 16 },
        },
        {
          question: "How many values are placed in the whole sort?",
          answer: "64: 16 on each of the 4 levels of merging.",
          check: { kind: "runs", line: 10, expected: 64 },
        },
        {
          question:
            "Give the total work for n values in Big-O, and say where each factor comes from.",
          answer:
            "O(n log n): every level places all n values, and halving gives log2 n levels. Here that is 16 times 4.",
          check: { kind: "judged" },
        },
        {
          question:
            "The top call holds `left`, `right` and `out` at once. How much extra memory does this sort need, and how does in-place quicksort compare?",
          answer:
            "O(n): the top call alone holds two halves and a merged list of n values. In-place quicksort needs only its call stack, O(log n) with good pivots and O(n) at worst.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "sort-first-allowed",
      type: "trigger",
      title: "Eight unlabelled statements",
      subskills: ["sort-first", "merge-sort"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "From a day's temperature readings, say whether any three numbers that sum to exactly 100 can be picked.",
          answer: "Sort first, then a pair search inside a loop",
          subconcept: "dsa.recursion.divide-and-conquer-sorting",
          why: '"Three numbers that sum to", with only the values asked for: sort, fix one value, and run the converging pair search on the rest, O(n squared).',
        },
        {
          text: "A device has no sorting library. Sort two million log lines by timestamp without the built-in sort, in O(n log n).",
          answer: "Divide-and-conquer sorting",
          subconcept: "dsa.recursion.divide-and-conquer-sorting",
          why: '"Without the built-in sort" with "O(n log n)": merge sort, or quicksort with a sensible pivot.',
        },
        {
          text: "A list is too big for one machine to sort, so split it in half, have two machines sort a half each, and combine their results into one sorted list.",
          answer: "Divide-and-conquer sorting",
          subconcept: "dsa.recursion.divide-and-conquer-sorting",
          why: '"Split it in half", sort each half, then combine: the combining step is the merge.',
        },
        {
          text: "Return the indices of two readings in an unsorted list that add up to the target.",
          answer: "Complement and index lookup",
          subconcept: "dsa.arrays.complement-and-index-lookup",
          why: '"Return the indices" rules out sorting first, because sorting loses the positions. A dictionary from value to index does it in one pass, DSA-G2.3.',
        },
        {
          text: "Bus fares arrive sorted, cheapest first. Say whether a pair of fares together uses up a travel pass's credit.",
          answer: "Converging pointers",
          subconcept: "dsa.two-pointers.converging-pointers",
          why: '"Sorted" together with "pair": the input is already sorted, so the pair search runs at once, DSA-G3.1.',
        },
        {
          text: "From a million exam scores, report the k-th largest.",
          answer: "Heaps and top k",
          subconcept: "dsa.array-patterns.heap-basics",
          why: '"K-th largest": a heap of size k is O(n log k), DSA-P3.4. Sorting everything works but does more than needed.',
        },
        {
          text: "Sort a team by score, keeping players with equal scores in their stable sign-up order.",
          answer: "Built-in sort with a key",
          subconcept: "dsa.searching-and-sorting.elementary-sorting",
          why: '"Stable": Python\'s `sorted` is stable, so one call with a key does it, DSA-G1.3. Nothing forbids the built-in here.',
        },
        {
          text: "Combine the booked time slots in a calendar wherever they are overlapping.",
          answer: "Interval merging",
          subconcept: "dsa.intervals.sort-and-merge",
          why: '"Overlapping" ranges: sort by start, then sweep and merge, DSA-D2.1. Sorting first is part of it, but the sweep is the pattern.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "calls", type: "tree" },
      { id: "lists", type: "sequence" },
    ],
    programs: [
      {
        id: "merge-sort",
        code: py`
          def merge_sort(nums):
              if len(nums) <= 1:
                  return nums
              mid = len(nums) // 2
              left = merge_sort(nums[:mid])
              right = merge_sort(nums[mid:])
              out = []
              i = j = 0
              while i < len(left) and j < len(right):
                  if left[i] <= right[j]:
                      out.append(left[i])
                      i += 1
                  else:
                      out.append(right[j])
                      j += 1
              return out + left[i:] + right[j:]

          result = merge_sort(data)
        `,
        bind: [
          { type: "tree", shape: "calls", function: "merge_sort", expr: "nums" },
          {
            type: "sequence",
            arrays: [{ expr: "nums" }, { expr: "left" }, { expr: "right" }],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "data = [5, 8, 2, 9, 1, 6]",
        program: "merge-sort",
        setup: "data = [5, 8, 2, 9, 1, 6]",
        lines: "selected",
        steps: [
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Start with the whole list [5, 8, 2, 9, 1, 6]: the root of the tree.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 8, 2, 9, 1, 6],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the left half, [5, 8, 2]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 8, 2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the left half, [5]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 3,
              },
            ],
            caption: "[5] has one value, so it returns as it is.",
            returns: [5],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the right half, [8, 2]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [8, 2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the left half, [8]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [8],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 3,
              },
            ],
            caption: "[8] has one value, so it returns as it is.",
            returns: [8],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [8],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the right half, [2]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 3,
              },
            ],
            caption: "[2] has one value, so it returns as it is.",
            returns: [2],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    mark: "active",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 16,
              },
            ],
            caption: "Merge [8] and [2] into [2, 8].",
            returns: [2, 8],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [8, 2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [8],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [2],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 16,
              },
            ],
            caption: "Merge [5] and [2, 8] into [2, 5, 8].",
            ask: {
              kind: "value",
              prompt: "What does this call return once it merges its halves?",
              answer: "[2, 5, 8]",
              check: {
                expr: "returning",
                expected: "[2, 5, 8]",
              },
            },
            returns: [2, 5, 8],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    note: [2, 5, 8],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 8, 2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [5],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [2, 8],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the right half, [9, 1, 6]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    note: [2, 5, 8],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [9, 1, 6],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [9, 1, 6],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the left half, [9]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    note: [2, 5, 8],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [9, 1, 6],
                    children: ["c8"],
                    mark: "active",
                  },
                  {
                    id: "c8",
                    value: [9],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [9],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 3,
              },
            ],
            caption: "[9] has one value, so it returns as it is.",
            returns: [9],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    note: [2, 5, 8],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [9, 1, 6],
                    children: ["c8"],
                    mark: "active",
                  },
                  {
                    id: "c8",
                    value: [9],
                    children: [],
                    note: [9],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [9],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the right half, [1, 6]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    note: [2, 5, 8],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [9, 1, 6],
                    children: ["c8", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c8",
                    value: [9],
                    children: [],
                    note: [9],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [1, 6],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [1, 6],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the left half, [1]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    note: [2, 5, 8],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [9, 1, 6],
                    children: ["c8", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c8",
                    value: [9],
                    children: [],
                    note: [9],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [1, 6],
                    children: ["c10"],
                    mark: "active",
                  },
                  {
                    id: "c10",
                    value: [1],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [1],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 3,
              },
            ],
            caption: "[1] has one value, so it returns as it is.",
            returns: [1],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    note: [2, 5, 8],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [9, 1, 6],
                    children: ["c8", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c8",
                    value: [9],
                    children: [],
                    note: [9],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [1, 6],
                    children: ["c10"],
                    mark: "active",
                  },
                  {
                    id: "c10",
                    value: [1],
                    children: [],
                    note: [1],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [1],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the right half, [6]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    note: [2, 5, 8],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [9, 1, 6],
                    children: ["c8", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c8",
                    value: [9],
                    children: [],
                    note: [9],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [1, 6],
                    children: ["c10", "c11"],
                    mark: "active",
                  },
                  {
                    id: "c10",
                    value: [1],
                    children: [],
                    note: [1],
                    mark: "done",
                  },
                  {
                    id: "c11",
                    value: [6],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 3,
              },
            ],
            caption: "[6] has one value, so it returns as it is.",
            returns: [6],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    note: [2, 5, 8],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [9, 1, 6],
                    children: ["c8", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c8",
                    value: [9],
                    children: [],
                    note: [9],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [1, 6],
                    children: ["c10", "c11"],
                    mark: "active",
                  },
                  {
                    id: "c10",
                    value: [1],
                    children: [],
                    note: [1],
                    mark: "done",
                  },
                  {
                    id: "c11",
                    value: [6],
                    children: [],
                    note: [6],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [6],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 16,
              },
            ],
            caption: "Merge [1] and [6] into [1, 6].",
            returns: [1, 6],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    note: [2, 5, 8],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [9, 1, 6],
                    children: ["c8", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c8",
                    value: [9],
                    children: [],
                    note: [9],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [1, 6],
                    children: ["c10", "c11"],
                    note: [1, 6],
                    mark: "done",
                  },
                  {
                    id: "c10",
                    value: [1],
                    children: [],
                    note: [1],
                    mark: "done",
                  },
                  {
                    id: "c11",
                    value: [6],
                    children: [],
                    note: [6],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [1, 6],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [1],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [6],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 16,
              },
            ],
            caption: "Merge [9] and [1, 6] into [1, 6, 9].",
            returns: [1, 6, 9],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    note: [2, 5, 8],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [9, 1, 6],
                    children: ["c8", "c9"],
                    note: [1, 6, 9],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: [9],
                    children: [],
                    note: [9],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [1, 6],
                    children: ["c10", "c11"],
                    note: [1, 6],
                    mark: "done",
                  },
                  {
                    id: "c10",
                    value: [1],
                    children: [],
                    note: [1],
                    mark: "done",
                  },
                  {
                    id: "c11",
                    value: [6],
                    children: [],
                    note: [6],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [9, 1, 6],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [9],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [1, 6],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 16,
              },
            ],
            caption: "Merge [2, 5, 8] and [1, 6, 9] into [1, 2, 5, 6, 8, 9].",
            ask: {
              kind: "value",
              prompt: "What does the top call return?",
              answer: "[1, 2, 5, 6, 8, 9]",
              check: {
                expr: "returning",
                expected: "[1, 2, 5, 6, 8, 9]",
              },
            },
            returns: [1, 2, 5, 6, 8, 9],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [5, 8, 2, 9, 1, 6],
                    children: ["c2", "c7"],
                    note: [1, 2, 5, 6, 8, 9],
                    mark: "done",
                  },
                  {
                    id: "c2",
                    value: [5, 8, 2],
                    children: ["c3", "c4"],
                    note: [2, 5, 8],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [5],
                    children: [],
                    note: [5],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [8, 2],
                    children: ["c5", "c6"],
                    note: [2, 8],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [8],
                    children: [],
                    note: [8],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [9, 1, 6],
                    children: ["c8", "c9"],
                    note: [1, 6, 9],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: [9],
                    children: [],
                    note: [9],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [1, 6],
                    children: ["c10", "c11"],
                    note: [1, 6],
                    mark: "done",
                  },
                  {
                    id: "c10",
                    value: [1],
                    children: [],
                    note: [1],
                    mark: "done",
                  },
                  {
                    id: "c11",
                    value: [6],
                    children: [],
                    note: [6],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [5, 8, 2, 9, 1, 6],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [2, 5, 8],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [1, 6, 9],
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
        label: "data = [7, 3, 7, 0, 2]",
        program: "merge-sort",
        setup: "data = [7, 3, 7, 0, 2]",
        lines: "selected",
        steps: [
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Start with the whole list [7, 3, 7, 0, 2]: the root of the tree.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [7, 3, 7, 0, 2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the left half, [7, 3]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [7, 3],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the left half, [7]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [7],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 3,
              },
            ],
            caption: "[7] has one value, so it returns as it is.",
            returns: [7],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [7],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the right half, [3]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [3],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 3,
              },
            ],
            caption: "[3] has one value, so it returns as it is.",
            returns: [3],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    mark: "active",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [3],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 16,
              },
            ],
            caption: "Merge [7] and [3] into [3, 7].",
            returns: [3, 7],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    note: [3, 7],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [7, 3],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [7],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [3],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the right half, [7, 0, 2]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    note: [3, 7],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [7, 0, 2],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [7, 0, 2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the left half, [7]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    note: [3, 7],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [7, 0, 2],
                    children: ["c6"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: [7],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [7],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 3,
              },
            ],
            caption: "[7] has one value, so it returns as it is.",
            returns: [7],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    note: [3, 7],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [7, 0, 2],
                    children: ["c6"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [7],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the right half, [0, 2]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    note: [3, 7],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [7, 0, 2],
                    children: ["c6", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [0, 2],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [0, 2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the left half, [0]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    note: [3, 7],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [7, 0, 2],
                    children: ["c6", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [0, 2],
                    children: ["c8"],
                    mark: "active",
                  },
                  {
                    id: "c8",
                    value: [0],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [0],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 5,
              },
              {
                function: "merge_sort",
                line: 3,
              },
            ],
            caption: "[0] has one value, so it returns as it is.",
            returns: [0],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    note: [3, 7],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [7, 0, 2],
                    children: ["c6", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [0, 2],
                    children: ["c8"],
                    mark: "active",
                  },
                  {
                    id: "c8",
                    value: [0],
                    children: [],
                    note: [0],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [0],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 1,
            event: "call",
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 1,
              },
            ],
            caption: "Call on the right half, [2]: one new node.",
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    note: [3, 7],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [7, 0, 2],
                    children: ["c6", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [0, 2],
                    children: ["c8", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c8",
                    value: [0],
                    children: [],
                    note: [0],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [2],
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 3,
              },
            ],
            caption: "[2] has one value, so it returns as it is.",
            returns: [2],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    note: [3, 7],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [7, 0, 2],
                    children: ["c6", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [0, 2],
                    children: ["c8", "c9"],
                    mark: "active",
                  },
                  {
                    id: "c8",
                    value: [0],
                    children: [],
                    note: [0],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 16,
              },
            ],
            caption: "Merge [0] and [2] into [0, 2].",
            returns: [0, 2],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    note: [3, 7],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [7, 0, 2],
                    children: ["c6", "c7"],
                    mark: "active",
                  },
                  {
                    id: "c6",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [0, 2],
                    children: ["c8", "c9"],
                    note: [0, 2],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: [0],
                    children: [],
                    note: [0],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [0, 2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [0],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [2],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 6,
              },
              {
                function: "merge_sort",
                line: 16,
              },
            ],
            caption: "Merge [7] and [0, 2] into [0, 2, 7].",
            returns: [0, 2, 7],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2", "c5"],
                    mark: "active",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    note: [3, 7],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [7, 0, 2],
                    children: ["c6", "c7"],
                    note: [0, 2, 7],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [0, 2],
                    children: ["c8", "c9"],
                    note: [0, 2],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: [0],
                    children: [],
                    note: [0],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [7, 0, 2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [7],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [0, 2],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            stack: [
              {
                function: "<module>",
                line: 18,
              },
              {
                function: "merge_sort",
                line: 16,
              },
            ],
            caption: "Merge [3, 7] and [0, 2, 7] into [0, 2, 3, 7, 7].",
            ask: {
              kind: "choice",
              prompt:
                "Each half holds a 7, and the two tie in this merge. Which one is placed first?",
              options: ["The 7 from the left half", "The 7 from the right half"],
              answer: "The 7 from the left half",
              check: {
                expr: "left[1] <= right[2]",
                expected: "True",
              },
            },
            returns: [0, 2, 3, 7, 7],
            views: [
              {
                type: "tree",
                root: "c1",
                nodes: [
                  {
                    id: "c1",
                    value: [7, 3, 7, 0, 2],
                    children: ["c2", "c5"],
                    note: [0, 2, 3, 7, 7],
                    mark: "done",
                  },
                  {
                    id: "c2",
                    value: [7, 3],
                    children: ["c3", "c4"],
                    note: [3, 7],
                    mark: "done",
                  },
                  {
                    id: "c3",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c4",
                    value: [3],
                    children: [],
                    note: [3],
                    mark: "done",
                  },
                  {
                    id: "c5",
                    value: [7, 0, 2],
                    children: ["c6", "c7"],
                    note: [0, 2, 7],
                    mark: "done",
                  },
                  {
                    id: "c6",
                    value: [7],
                    children: [],
                    note: [7],
                    mark: "done",
                  },
                  {
                    id: "c7",
                    value: [0, 2],
                    children: ["c8", "c9"],
                    note: [0, 2],
                    mark: "done",
                  },
                  {
                    id: "c8",
                    value: [0],
                    children: [],
                    note: [0],
                    mark: "done",
                  },
                  {
                    id: "c9",
                    value: [2],
                    children: [],
                    note: [2],
                    mark: "done",
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "nums",
                    cells: [7, 3, 7, 0, 2],
                    pointers: [],
                  },
                  {
                    name: "left",
                    cells: [3, 7],
                    pointers: [],
                  },
                  {
                    name: "right",
                    cells: [0, 2, 7],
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
      number: 912,
      title: "Sort an Array",
      url: "https://leetcode.com/problems/sort-an-array/",
      difficulty: "medium",
      lists: [],
      reason: "Merge sort written out in full.",
    },
    {
      order: 2,
      number: 15,
      title: "3Sum",
      url: "https://leetcode.com/problems/3sum/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason:
        "Sorting as the step that makes the problem possible: fix one element, reuse the pair search from Gold, and skip duplicates.",
    },
  ],

  exercises: [
    {
      id: "merge",
      kind: "code",
      title: "merge(a, b)",
      subskills: ["merge-sort"],
      statement: [
        "`a` and `b` are lists of numbers, each sorted from low to high. Write `merge(a, b)`, which returns a new list of all their values, sorted, in O(len(a) + len(b)) time.",
        "Do not use `sorted` or `sort`.",
      ],
      starter: py`
        def merge(a, b):
            pass
      `,
      forbidden: ["sorted", "sort"],
      tests: [
        { call: "merge([1, 4, 9], [2, 3, 10])", expected: "[1, 2, 3, 4, 9, 10]" },
        { call: "merge([], [5, 6])", expected: "[5, 6]" },
        { call: "merge([7], [])", expected: "[7]" },
        { call: "merge([2, 2], [2])", expected: "[2, 2, 2]" },
        { call: "merge([1, 2, 3], [4, 5])", expected: "[1, 2, 3, 4, 5]" },
        { call: "merge([], [])", expected: "[]" },
      ],
      reference: py`
        def merge(a, b):
            out = []
            i = j = 0
            while i < len(a) and j < len(b):
                if a[i] <= b[j]:
                    out.append(a[i])
                    i += 1
                else:
                    out.append(b[j])
                    j += 1
            out.extend(a[i:])
            out.extend(b[j:])
            return out
      `,
      alsoAccepted: [],
      wrong: [
        {
          why: "Never copies the values left in one list when the other runs out.",
          code: py`
            def merge(a, b):
                out = []
                i = j = 0
                while i < len(a) and j < len(b):
                    if a[i] <= b[j]:
                        out.append(a[i])
                        i += 1
                    else:
                        out.append(b[j])
                        j += 1
                return out
          `,
        },
        {
          why: "Copies the leftovers of `a` but forgets those of `b`.",
          code: py`
            def merge(a, b):
                out = []
                i = j = 0
                while i < len(a) and j < len(b):
                    if a[i] <= b[j]:
                        out.append(a[i])
                        i += 1
                    else:
                        out.append(b[j])
                        j += 1
                out.extend(a[i:])
                return out
          `,
        },
        {
          why: "Moves both pointers after every comparison, so the larger of each pair is lost.",
          code: py`
            def merge(a, b):
                out = []
                i = j = 0
                while i < len(a) and j < len(b):
                    out.append(min(a[i], b[j]))
                    i += 1
                    j += 1
                out.extend(a[i:])
                out.extend(b[j:])
                return out
          `,
        },
      ],
    },
    {
      id: "merge-sort",
      kind: "code",
      title: "merge_sort(nums)",
      subskills: ["merge-sort", "recursion-tree"],
      statement: [
        "Write `merge_sort(nums)`, which returns a new sorted list and leaves `nums` unchanged, in O(n log n) time.",
        "Do not use `sorted` or `sort`. You may write a merge helper.",
      ],
      starter: py`
        def merge_sort(nums):
            pass
      `,
      forbidden: ["sorted", "sort"],
      tests: [
        { call: "merge_sort([5, 2, 8, 1])", expected: "[1, 2, 5, 8]" },
        { call: "merge_sort([])", expected: "[]" },
        { call: "merge_sort([3])", expected: "[3]" },
        { call: "merge_sort([4, 1, 4, 1, 0])", expected: "[0, 1, 1, 4, 4]" },
        {
          setup: "nums = [3, 1, 2]\nout = merge_sort(nums)",
          call: "(out, nums)",
          expected: "([1, 2, 3], [3, 1, 2])",
        },
        {
          setup: "big = list(range(3000, 0, -1))",
          call: "merge_sort(big) == list(range(1, 3001))",
          expected: "True",
        },
      ],
      reference: py`
        def merge_sort(nums):
            if len(nums) <= 1:
                return nums[:]
            mid = len(nums) // 2
            left = merge_sort(nums[:mid])
            right = merge_sort(nums[mid:])
            out = []
            i = j = 0
            while i < len(left) and j < len(right):
                if left[i] <= right[j]:
                    out.append(left[i])
                    i += 1
                else:
                    out.append(right[j])
                    j += 1
            out.extend(left[i:])
            out.extend(right[j:])
            return out
      `,
      alsoAccepted: [],
      wrong: [
        {
          why: "Has `len(nums) == 1` as the only base case, so the empty list splits into empty lists forever and raises `RecursionError`.",
          code: py`
            def merge_sort(nums):
                if len(nums) == 1:
                    return nums[:]
                mid = len(nums) // 2
                left = merge_sort(nums[:mid])
                right = merge_sort(nums[mid:])
                out = []
                i = j = 0
                while i < len(left) and j < len(right):
                    if left[i] <= right[j]:
                        out.append(left[i])
                        i += 1
                    else:
                        out.append(right[j])
                        j += 1
                out.extend(left[i:])
                out.extend(right[j:])
                return out
          `,
        },
        {
          why: "Splits with `nums[mid + 1:]`, so the middle value is dropped at every level.",
          code: py`
            def merge_sort(nums):
                if len(nums) <= 1:
                    return nums[:]
                mid = len(nums) // 2
                left = merge_sort(nums[:mid])
                right = merge_sort(nums[mid + 1:])
                out = []
                i = j = 0
                while i < len(left) and j < len(right):
                    if left[i] <= right[j]:
                        out.append(left[i])
                        i += 1
                    else:
                        out.append(right[j])
                        j += 1
                out.extend(left[i:])
                out.extend(right[j:])
                return out
          `,
        },
        {
          why: "Writes the merged values back into `nums`, so the caller's list changes.",
          code: py`
            def merge_sort(nums):
                if len(nums) <= 1:
                    return nums
                mid = len(nums) // 2
                left = merge_sort(nums[:mid])
                right = merge_sort(nums[mid:])
                out = []
                i = j = 0
                while i < len(left) and j < len(right):
                    if left[i] <= right[j]:
                        out.append(left[i])
                        i += 1
                    else:
                        out.append(right[j])
                        j += 1
                out.extend(left[i:])
                out.extend(right[j:])
                nums[:] = out
                return nums
          `,
        },
      ],
    },
    {
      id: "partition-last",
      kind: "code",
      title: "partition(nums, lo, hi)",
      subskills: ["quicksort"],
      statement: [
        "Write `partition(nums, lo, hi)`, which rearranges `nums[lo]` to `nums[hi]` in place around the pivot `nums[hi]`, the last value of that range, and returns the pivot's new position `p`.",
        "Afterwards every value in `nums[lo:p]` is at most the pivot, every value in `nums[p + 1:hi + 1]` is at least the pivot, and nothing outside `lo..hi` has moved.",
      ],
      starter: py`
        def partition(nums, lo, hi):
            pass
      `,
      tests: [
        {
          setup: "nums = [7, 2, 9, 4, 1, 8, 5]\np = partition(nums, 0, 6)",
          call: "(p, nums[p], max(nums[:p]) < 5 < min(nums[p + 1:]), sorted(nums))",
          expected: "(3, 5, True, [1, 2, 4, 5, 7, 8, 9])",
        },
        {
          setup: "nums = [9, 6, 1, 7, 3, 8, 0]\np = partition(nums, 2, 5)",
          call: "(p, nums[p], nums[:2], nums[6:], sorted(nums[2:5]))",
          expected: "(5, 8, [9, 6], [0], [1, 3, 7])",
        },
        {
          setup: "nums = [4, 4, 2, 4]\np = partition(nums, 0, 3)",
          call: "nums[p] == 4 and all(x <= 4 for x in nums[:p]) and all(x >= 4 for x in nums[p + 1:])",
          expected: "True",
        },
        {
          setup: "nums = [3, 5, 1]\np = partition(nums, 2, 2)",
          call: "(p, nums)",
          expected: "(2, [3, 5, 1])",
        },
      ],
      reference: py`
        def partition(nums, lo, hi):
            pivot = nums[hi]
            w = lo
            for r in range(lo, hi):
                if nums[r] < pivot:
                    nums[w], nums[r] = nums[r], nums[w]
                    w += 1
            nums[w], nums[hi] = nums[hi], nums[w]
            return w
      `,
      alsoAccepted: [],
      wrong: [
        {
          why: "Leaves out the final swap, so the pivot never moves to position `w`.",
          code: py`
            def partition(nums, lo, hi):
                pivot = nums[hi]
                w = lo
                for r in range(lo, hi):
                    if nums[r] < pivot:
                        nums[w], nums[r] = nums[r], nums[w]
                        w += 1
                return w
          `,
        },
        {
          why: "Partitions around the first value of the range instead of the last.",
          code: py`
            def partition(nums, lo, hi):
                pivot = nums[lo]
                w = lo + 1
                for r in range(lo + 1, hi + 1):
                    if nums[r] < pivot:
                        nums[w], nums[r] = nums[r], nums[w]
                        w += 1
                nums[lo], nums[w - 1] = nums[w - 1], nums[lo]
                return w - 1
          `,
        },
        {
          why: "Scans from 0 instead of `lo`, so values before the range are moved too.",
          code: py`
            def partition(nums, lo, hi):
                pivot = nums[hi]
                w = 0
                for r in range(0, hi):
                    if nums[r] < pivot:
                        nums[w], nums[r] = nums[r], nums[w]
                        w += 1
                nums[w], nums[hi] = nums[hi], nums[w]
                return w
          `,
        },
      ],
    },
    {
      id: "quicksort-in-place",
      kind: "code",
      title: "quicksort(nums) in place",
      subskills: ["quicksort", "worst-case"],
      statement: [
        "Write `quicksort(nums)`, which sorts `nums` in place and returns `None`. Partition around the last value of each range, and recurse on each side.",
        "Do not use `sorted` or `sort`. You may write helpers.",
      ],
      starter: py`
        def quicksort(nums):
            pass
      `,
      forbidden: ["sorted", "sort"],
      tests: [
        {
          setup: "nums = [5, 3, 8, 1, 9, 2]\nout = quicksort(nums)",
          call: "(out, nums)",
          expected: "(None, [1, 2, 3, 5, 8, 9])",
        },
        {
          setup: "nums = [2, 7, 2, 7, 2]\nquicksort(nums)",
          call: "nums",
          expected: "[2, 2, 2, 7, 7]",
        },
        { setup: "nums = []\nquicksort(nums)", call: "nums", expected: "[]" },
        { setup: "nums = [1, 2, 3]\nquicksort(nums)", call: "nums", expected: "[1, 2, 3]" },
        {
          setup: "nums = [6, 5, 4, 3, 2, 1, 0]\nquicksort(nums)",
          call: "nums",
          expected: "[0, 1, 2, 3, 4, 5, 6]",
        },
      ],
      reference: py`
        def partition(nums, lo, hi):
            pivot = nums[hi]
            w = lo
            for r in range(lo, hi):
                if nums[r] < pivot:
                    nums[w], nums[r] = nums[r], nums[w]
                    w += 1
            nums[w], nums[hi] = nums[hi], nums[w]
            return w


        def sort_range(nums, lo, hi):
            if lo >= hi:
                return
            p = partition(nums, lo, hi)
            sort_range(nums, lo, p - 1)
            sort_range(nums, p + 1, hi)


        def quicksort(nums):
            sort_range(nums, 0, len(nums) - 1)
      `,
      alsoAccepted: [],
      wrong: [
        {
          why: "Recurses on `lo..p` instead of `lo..p - 1`, so when the pivot is the largest value the same range comes back forever and raises `RecursionError`.",
          code: py`
            def partition(nums, lo, hi):
                pivot = nums[hi]
                w = lo
                for r in range(lo, hi):
                    if nums[r] < pivot:
                        nums[w], nums[r] = nums[r], nums[w]
                        w += 1
                nums[w], nums[hi] = nums[hi], nums[w]
                return w


            def sort_range(nums, lo, hi):
                if lo >= hi:
                    return
                p = partition(nums, lo, hi)
                sort_range(nums, lo, p)
                sort_range(nums, p + 1, hi)


            def quicksort(nums):
                sort_range(nums, 0, len(nums) - 1)
          `,
        },
        {
          why: "Builds and returns a new sorted list, so the caller's list is unchanged and the result is not `None`.",
          code: py`
            def quicksort(nums):
                if len(nums) <= 1:
                    return nums
                pivot = nums[-1]
                smaller = [x for x in nums[:-1] if x < pivot]
                larger = [x for x in nums[:-1] if x >= pivot]
                return quicksort(smaller) + [pivot] + quicksort(larger)
          `,
        },
        {
          why: "Sorts only the left side of each pivot and never recurses on the right.",
          code: py`
            def partition(nums, lo, hi):
                pivot = nums[hi]
                w = lo
                for r in range(lo, hi):
                    if nums[r] < pivot:
                        nums[w], nums[r] = nums[r], nums[w]
                        w += 1
                nums[w], nums[hi] = nums[hi], nums[w]
                return w


            def sort_range(nums, lo, hi):
                if lo >= hi:
                    return
                p = partition(nums, lo, hi)
                sort_range(nums, lo, p - 1)


            def quicksort(nums):
                sort_range(nums, 0, len(nums) - 1)
          `,
        },
      ],
    },
  ],

  defence: [
    '"Why is your sort O(n log n), and is that the worst case or the average?"',
    '"Is your sort stable, and how much extra memory does it use?"',
    '"Which input makes your quicksort slowest, and how would you protect against it?"',
    '"You sorted the input first. What did that cost, and why was it allowed here?"',
  ],
} satisfies SubconceptInput;
