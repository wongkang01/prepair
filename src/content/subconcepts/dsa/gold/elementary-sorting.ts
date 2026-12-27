// DSA-G1.3 Elementary Sorting.
import { py, type SubconceptInput } from "../../../schema";

/** A bubble sort step: `j` on the left cell of the pair, the finished tail shaded from `doneFrom`. */
function bubble(
  cells: number[],
  j: number | null,
  end: number,
  doneFrom: number | null,
  compared = false,
) {
  return [
    {
      type: "sequence" as const,
      arrays: [
        {
          name: "nums",
          cells,
          pointers: [{ name: "j", index: j }],
          range: doneFrom === null ? null : { from: doneFrom, to: cells.length - 1 },
          highlight: compared && j !== null ? [j, j + 1] : [],
        },
      ],
      vars: [{ name: "end", value: end }],
    },
  ];
}

/** An insertion sort step: `i` on the value being placed, `j` on where it is now, 0..sortedTo shaded. */
function insertion(cells: number[], i: number, j: number, sortedTo: number, compared = false) {
  return [
    {
      type: "sequence" as const,
      arrays: [
        {
          name: "nums",
          cells,
          pointers: [
            { name: "i", index: i },
            { name: "j", index: j },
          ],
          range: { from: 0, to: sortedTo },
          highlight: compared ? [j - 1, j] : [],
        },
      ],
    },
  ];
}

export default {
  id: "dsa.searching-and-sorting.elementary-sorting",
  code: "DSA-G1.3",
  track: "dsa",
  tier: "gold",
  subtier: 1,
  pattern: "Searching and Sorting",
  name: "Elementary Sorting",
  summary:
    "Trace selection, insertion and bubble sort pass by pass, know which part of the list each one has finished and what input makes it fast or slow, and reach for Python's stable `sorted` when sorting first turns a question into one scan.",
  buildsOn: [
    "dsa.python-in-depth.comprehensions-and-iteration-tools",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: ["dsa.recursion.divide-and-conquer-sorting"],

  triggers: ["arrange in order", "after sorting", "k-th after ordering", "stable"],

  primer: {
    body: [
      {
        kind: "text",
        text: "Selection sort finds the smallest value in the unsorted part and swaps it to the front of that part. Insertion sort takes the next value and moves it left past every larger value before it. Bubble sort walks the list comparing neighbours and swaps each pair that is out of order, so the largest remaining value drifts to the end; it can stop after a pass with no swaps.",
      },
      {
        kind: "text",
        text: "On `[4, 1, 3]`, one pass of selection sort gives `[1, 4, 3]`, and one pass of bubble sort gives `[1, 3, 4]`.",
      },
      {
        kind: "text",
        text: "Each of the three keeps a region of the list that is sorted and grows it by one value per pass. Which region that is, and whether its values can still move, differs between them. All three are O(n²) in the worst case, but on input that is nearly sorted already they behave very differently.",
      },
      {
        kind: "text",
        text: "In real code, call `sorted(items, key=...)`, which returns a new list, or `items.sort(key=...)`, which sorts in place and returns `None`. Python's sort is O(n log n) and stable: items with equal keys keep their input order, so sorting `['bb', 'a', 'cc']` by `len` gives `['a', 'bb', 'cc']`.",
      },
      {
        kind: "text",
        text: "After sorting, equal values sit side by side and the k-th smallest sits at index k - 1, so many questions shrink to one scan.",
      },
    ],
    links: [],
    references: [
      {
        title: "Python how-to: Sorting Techniques",
        url: "https://docs.python.org/3/howto/sorting.html",
      },
    ],
  },

  rubric: {
    subskills: [
      {
        id: "trace-passes",
        title: "Trace each pass",
        statement:
          "Trace selection sort, insertion sort and bubble sort and show the list after each pass.",
        opening:
          '"Run selection sort on `[47, 14, 82, 29]` and give the list after each pass. Then do the same with insertion sort."',
        level4:
          '"Selection sort: `[14, 47, 82, 29]`, then `[14, 29, 82, 47]`, then `[14, 29, 47, 82]`. Each pass scans what is left for the smallest and swaps it into the next slot. Insertion sort: `[14, 47, 82, 29]`, then the same again because 82 is already bigger than 47, then `[14, 29, 47, 82]` once 29 moves left past 82 and 47. Both make three passes for four items. Selection always does all six comparisons, while insertion stopped early on the second pass, which is why insertion wins on nearly sorted input."',
        belowLevel4:
          "The player can describe each sort in words but loses track of the list when tracing, or mixes up which sort swaps and which shifts.",
      },
      {
        id: "invariants",
        title: "Invariants",
        statement: "State the invariant of each: which part of the list is already sorted.",
        opening:
          '"After three passes over a list of ten numbers, what do you know about the first three cells under selection sort, the first four under insertion sort, and the last three under bubble sort?"',
        level4:
          '"Selection sort: the first three cells hold the three smallest values in their final places, and they never move again. Insertion sort: the first four cells are sorted among themselves, but they are only the first four values of the input, so a later small value can push them right. Bubble sort: the last three cells hold the three largest values in their final places. That is why selection sort cannot stop early but bubble sort can stop after a pass with no swaps, and the invariant is what I would check if a trace looked wrong."',
        belowLevel4:
          'The player says "the front is sorted" for all three and cannot say which sort guarantees final positions.',
      },
      {
        id: "best-worst",
        title: "Best and worst case",
        statement: "Give the best and worst case of each and the input that causes it.",
        opening:
          '"Which input of 17 items makes insertion sort do the most swaps, how many is that, and which input makes it do the least?"',
        level4:
          '"Reversed order is the worst: item i moves left past all i items before it, so the swaps are 0 + 1 + ... + 16, which is 136, n(n - 1) / 2 and O(n²). Already sorted is the best: each item is compared once with its left neighbour and stays, so 16 comparisons and no swaps, O(n). Bubble sort with the no-swaps check is also O(n) on sorted input. Selection sort makes 136 comparisons whatever the input, because it scans the whole unsorted part on every pass, so it has no good case."',
        belowLevel4:
          "The player says all three are O(n²) and stops, or cannot name the input that makes one of them fast.",
        followUps: [
          {
            when: "The player says selection sort is O(n) on sorted input.",
            ask: '"On a sorted list of four, how many comparisons does its first pass make before it swaps the first value with itself?"',
          },
        ],
      },
      {
        id: "sorted-key",
        title: "sorted with a key",
        statement: "Use `sorted` with a key, and say that Python's sort is stable and O(n log n).",
        opening:
          '"You have `(river, length)` pairs. Sort them by length, longest first, keeping rivers of equal length in their original order. What do you write, and what does it cost?"',
        level4:
          '"`sorted(pairs, key=lambda p: p[1], reverse=True)`. The key picks the length. Python\'s sort is stable, and `reverse=True` keeps that stability, so equal lengths stay in input order; `key=lambda p: -p[1]` without `reverse` gives the same result. It is O(n log n) and returns a new list, so the original is untouched. `pairs.sort(...)` would sort in place and return `None`. Sorting by length and then by name is a tuple key, or two stable sorts with the name first."',
        belowLevel4:
          "The player writes a sort by hand, or does not know whether equal keys keep their order, or expects `list.sort` to return the list.",
      },
      {
        id: "sort-first",
        title: "Sort first",
        statement: "Recognise when sorting first turns a hard question into a single scan.",
        opening:
          '"You have each guest\'s arrival time at a party, in no order. Did any two guests arrive within 90 seconds of each other? How do you approach it?"',
        level4:
          '"Comparing every pair is O(n²). If I sort the times, the closest two arrivals are neighbours, so one scan over adjacent pairs answers it: O(n log n) for the sort and O(n) for the scan. The catch is that sorting loses the original order, so if I needed to say which guest was which I would sort pairs of time and name. With a single guest there is no pair, so the answer is no."',
        belowLevel4:
          "The player reaches for nested loops, or sorts but then still compares every pair.",
      },
    ],
  },

  drills: [
    {
      id: "insertion-passes",
      type: "trace",
      title: "Insertion sort on a hand of five",
      subskills: ["trace-passes"],
      prompt: [
        "This insertion sort saves the value it is placing in `card`, shifts every larger value one cell right, and then drops `card` into the gap.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def insertion_sort(cards):
            for i in range(1, len(cards)):
                card = cards[i]
                j = i - 1
                while j >= 0 and cards[j] > card:
                    cards[j + 1] = cards[j]
                    j -= 1
                cards[j + 1] = card

        hand = [6, 2, 9, 4, 1]
        insertion_sort(hand)
        print(hand)
      `,
      checkpoints: [
        {
          question: "Give the list after each pass, once line 8 has run.",
          answer: "`[2, 6, 9, 4, 1]`, `[2, 6, 9, 4, 1]`, `[2, 4, 6, 9, 1]`, `[1, 2, 4, 6, 9]`.",
          check: {
            kind: "value",
            expr: "list(cards)",
            expected: "[[2, 6, 9, 4, 1], [2, 6, 9, 4, 1], [2, 4, 6, 9, 1], [1, 2, 4, 6, 9]]",
            at: { line: 8, moment: "after", hit: "all" },
          },
        },
        {
          question: "On the last pass, what is in `cards` just before line 8 runs?",
          answer:
            "`[2, 2, 4, 6, 9]`: every value has moved one right, and the 1 is held in `card`.",
          check: {
            kind: "value",
            expr: "cards",
            expected: "[2, 2, 4, 6, 9]",
            at: { line: 8, when: "i == 4" },
          },
        },
        {
          question: "How many times does line 6 run in total?",
          answer: "7: 1 for the 2, 0 for the 9, 2 for the 4 and 4 for the 1.",
          check: { kind: "runs", line: 6, expected: 7 },
        },
        {
          question: "Why does the second pass shift nothing?",
          answer:
            "9 is already larger than 6, the last value of the sorted part, so the `while` test fails at once.",
          check: { kind: "judged" },
        },
        {
          question: "What is printed?",
          answer: "`[1, 2, 4, 6, 9]`",
          check: { kind: "stdout", expected: "[1, 2, 4, 6, 9]\n" },
        },
      ],
    },
    {
      id: "selection-passes",
      type: "trace",
      title: "Selection sort on [3, 8, 5, 9, 4]",
      subskills: ["trace-passes", "invariants"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        def selection_sort(nums):
            n = len(nums)
            for i in range(n - 1):
                smallest = i
                for j in range(i + 1, n):
                    if nums[j] < nums[smallest]:
                        smallest = j
                nums[i], nums[smallest] = nums[smallest], nums[i]

        data = [3, 8, 5, 9, 4]
        selection_sort(data)
        print(data)
      `,
      checkpoints: [
        {
          question: "What is `smallest` each time line 8 is about to run?",
          answer: "0, 4, 2, 4.",
          check: {
            kind: "value",
            expr: "smallest",
            expected: "[0, 4, 2, 4]",
            at: { line: 8, hit: "all" },
          },
        },
        {
          question: "Give the list after each pass, once line 8 has run.",
          answer: "`[3, 8, 5, 9, 4]`, `[3, 4, 5, 9, 8]`, `[3, 4, 5, 9, 8]`, `[3, 4, 5, 8, 9]`.",
          check: {
            kind: "value",
            expr: "list(nums)",
            expected: "[[3, 8, 5, 9, 4], [3, 4, 5, 9, 8], [3, 4, 5, 9, 8], [3, 4, 5, 8, 9]]",
            at: { line: 8, moment: "after", hit: "all" },
          },
        },
        {
          question: "How many times does the comparison on line 6 run?",
          answer: "10: 4 + 3 + 2 + 1.",
          check: { kind: "runs", line: 6, expected: 10 },
        },
        {
          question: "After the second pass, can the 3 or the 4 ever move again? Why?",
          answer:
            "No. They are the two smallest values, each placed by a pass that scanned everything after it, so nothing later can be smaller.",
          check: { kind: "judged" },
        },
        {
          question: "What is printed?",
          answer: "`[3, 4, 5, 8, 9]`",
          check: { kind: "stdout", expected: "[3, 4, 5, 8, 9]\n" },
        },
      ],
    },
    {
      id: "bubble-passes",
      type: "trace",
      title: "Bubble sort that stops early",
      subskills: ["trace-passes", "best-worst"],
      prompt: [
        "`end` is the last index the next pass compares up to. `swapped` records whether a pass changed anything.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def bubble_sort(nums):
            end = len(nums) - 1
            passes = 0
            swapped = True
            while swapped:
                swapped = False
                passes += 1
                for j in range(end):
                    if nums[j] > nums[j + 1]:
                        nums[j], nums[j + 1] = nums[j + 1], nums[j]
                        swapped = True
                end -= 1
            return passes

        data = [3, 1, 2, 7, 5, 8]
        print(bubble_sort(data), data)
      `,
      checkpoints: [
        {
          question: "What is the list after the first pass, once line 12 has run?",
          answer: "`[1, 2, 3, 5, 7, 8]`",
          check: {
            kind: "value",
            expr: "list(nums)",
            expected: "[1, 2, 3, 5, 7, 8]",
            at: { line: 12, moment: "after", hit: 1 },
          },
        },
        {
          question: "How many swaps does line 10 make?",
          answer: "3: 3 with 1, 3 with 2, and 7 with 5.",
          check: { kind: "runs", line: 10, expected: 3 },
        },
        {
          question: "How many comparisons does line 9 make?",
          answer: "9: 5 in the first pass and 4 in the second.",
          check: { kind: "runs", line: 9, expected: 9 },
        },
        {
          question: "What is printed?",
          answer: "`2 [1, 2, 3, 5, 7, 8]`",
          check: { kind: "stdout", expected: "2 [1, 2, 3, 5, 7, 8]\n" },
        },
        {
          question: "The list was sorted after one pass. Why does the code make a second?",
          answer:
            "It only knows the list is sorted after a pass with no swaps. The first pass swapped, so it has to check again.",
          check: { kind: "judged" },
        },
        {
          question: "Which input of six values would make this function stop after one pass?",
          answer:
            "One that is already sorted: the first pass swaps nothing, so `swapped` stays `False`. That pass costs 5 comparisons, so the best case is O(n).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "race",
      type: "predict",
      title: "Three sorts on nearly sorted input",
      subskills: ["best-worst"],
      prompt: [
        "Each function sorts a copy of the list and returns how many comparisons between two values it made. `nums[:]` is a copy, and `break` leaves the `while` loop.",
        "Give the output without running the code.",
      ],
      program: py`
        def insertion_count(nums):
            nums = nums[:]
            count = 0
            for i in range(1, len(nums)):
                j = i
                while j > 0:
                    count += 1
                    if nums[j - 1] <= nums[j]:
                        break
                    nums[j - 1], nums[j] = nums[j], nums[j - 1]
                    j -= 1
            return count

        def selection_count(nums):
            nums = nums[:]
            count = 0
            for i in range(len(nums) - 1):
                smallest = i
                for j in range(i + 1, len(nums)):
                    count += 1
                    if nums[j] < nums[smallest]:
                        smallest = j
                nums[i], nums[smallest] = nums[smallest], nums[i]
            return count

        def bubble_count(nums):
            nums = nums[:]
            count = 0
            end = len(nums) - 1
            swapped = True
            while swapped:
                swapped = False
                for j in range(end):
                    count += 1
                    if nums[j] > nums[j + 1]:
                        nums[j], nums[j + 1] = nums[j + 1], nums[j]
                        swapped = True
                end -= 1
            return count

        almost = [1, 2, 3, 5, 4, 6, 7, 8]
        print("insertion", insertion_count(almost))
        print("selection", selection_count(almost))
        print("bubble", bubble_count(almost))
      `,
      expected: { kind: "prints", stdout: "insertion 8\nselection 28\nbubble 13\n" },
      explanation: [
        "Insertion sort compares each value with its left neighbour once and stops, except the 4, which is compared with 5, swapped, then compared with 3: 7 + 1 = 8.",
        "Selection sort scans the whole unsorted part every pass whatever the input: 7 + 6 + ... + 1 = 28.",
        "Bubble sort fixes the 5 and 4 in its first pass of 7 comparisons, then needs a pass of 6 with no swaps to know it is done: 13.",
      ],
      followUps: [
        {
          question: "Change the input to the reverse order. What is printed now?",
          line: 41,
          replacement: "almost = [8, 7, 6, 5, 4, 3, 2, 1]",
          expected: { kind: "prints", stdout: "insertion 28\nselection 28\nbubble 28\n" },
        },
      ],
    },
    {
      id: "two-passes-each",
      type: "predict",
      title: "Two passes of insertion and of selection",
      subskills: ["invariants"],
      prompt: [
        "Each function makes the first `k` passes of its sort on a copy of the list and returns the copy.",
        "Give the output without running the code.",
      ],
      program: py`
        def insertion_passes(nums, k):
            nums = nums[:]
            for i in range(1, k + 1):
                j = i
                while j > 0 and nums[j - 1] > nums[j]:
                    nums[j - 1], nums[j] = nums[j], nums[j - 1]
                    j -= 1
            return nums

        def selection_passes(nums, k):
            nums = nums[:]
            for i in range(k):
                smallest = i
                for j in range(i + 1, len(nums)):
                    if nums[j] < nums[smallest]:
                        smallest = j
                nums[i], nums[smallest] = nums[smallest], nums[i]
            return nums

        data = [7, 4, 9, 1, 6]
        print(insertion_passes(data, 2))
        print(selection_passes(data, 2))
      `,
      expected: { kind: "prints", stdout: "[4, 7, 9, 1, 6]\n[1, 4, 9, 7, 6]\n" },
      explanation: [
        "After two passes, insertion sort has sorted the first three values among themselves: 4, 7, 9. The 1 and the 6 still have to move in front of some of them, so none of the three is in its final place.",
        "After two passes, selection sort has placed the two smallest values, 1 and 4, in their final cells. The rest are unsorted, but every one of them is larger than 4.",
        "Insertion sort's sorted part is a prefix of the input; selection sort's is a prefix of the answer.",
      ],
    },
    {
      id: "count-the-work",
      type: "trace",
      title: "Swaps on sorted and reversed input",
      subskills: ["best-worst"],
      prompt: [
        "The program sorts three lists and prints nothing. Count the work each line does.",
        "Answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def insertion_sort(nums):
            for i in range(1, len(nums)):
                j = i
                while j > 0 and nums[j - 1] > nums[j]:
                    nums[j - 1], nums[j] = nums[j], nums[j - 1]
                    j -= 1

        def selection_sort(nums):
            for i in range(len(nums) - 1):
                smallest = i
                for j in range(i + 1, len(nums)):
                    if nums[j] < nums[smallest]:
                        smallest = j
                nums[i], nums[smallest] = nums[smallest], nums[i]

        insertion_sort([10, 20, 30, 40, 50, 60])
        insertion_sort([70, 60, 50, 40, 30, 20, 10])
        selection_sort([10, 20, 30, 40, 50, 60])
      `,
      checkpoints: [
        {
          question: "How many times does the swap on line 5 run for the reversed list of seven?",
          answer: "21: the value at index i moves past all i values before it, 1 + 2 + ... + 6.",
          check: { kind: "runs", line: 5, when: "len(nums) == 7", expected: 21 },
        },
        {
          question: "How many times does line 5 run for the sorted list of six?",
          answer: "0.",
          check: { kind: "runs", line: 5, when: "len(nums) == 6", expected: 0 },
        },
        {
          question: "How many times is the `while` test on line 4 checked for the sorted list?",
          answer: "5: once per pass, and it fails each time.",
          check: { kind: "runs", line: 4, when: "len(nums) == 6", expected: 5 },
        },
        {
          question: "How many times does the comparison on line 12 run for the sorted list of six?",
          answer: "15: 5 + 4 + 3 + 2 + 1, the same as for any list of six.",
          check: { kind: "runs", line: 12, expected: 15 },
        },
        {
          question:
            "For n values, give insertion sort's swaps in the worst case and its comparisons in the best case, with the inputs that cause them, and the Big-O of each.",
          answer:
            "Reversed input: n(n - 1) / 2 swaps, O(n²). Sorted input: n - 1 comparisons and no swaps, O(n).",
          check: { kind: "judged" },
        },
        {
          question: "Why does selection sort not get faster on sorted input?",
          answer:
            "It cannot know the first unsorted value is the smallest without comparing it with every value after it, so every pass scans the whole unsorted part: n(n - 1) / 2 comparisons on any input.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "stable-keys",
      type: "predict",
      title: "Keys, reverse and stability",
      subskills: ["sorted-key"],
      prompt: [
        "`lambda p: p[1]` is a one-line function that returns the second item of `p`.",
        "Give the output without running the code.",
      ],
      program: py`
        words = ["fig", "plum", "kiwi", "pear", "date", "lime"]
        print(sorted(words, key=len))
        print(sorted(words, key=len, reverse=True))
        pairs = [("ola", 3), ("kim", 1), ("raj", 3), ("ana", 1)]
        print(sorted(pairs, key=lambda p: p[1]))
        result = words.sort()
        print(result)
      `,
      expected: {
        kind: "prints",
        stdout:
          "['fig', 'plum', 'kiwi', 'pear', 'date', 'lime']\n['plum', 'kiwi', 'pear', 'date', 'lime', 'fig']\n[('kim', 1), ('ana', 1), ('ola', 3), ('raj', 3)]\nNone\n",
      },
      explanation: [
        "Five words have length 4. The sort is stable, so they keep their input order, and `fig` goes first.",
        "`reverse=True` puts the longest first and still keeps equal keys in input order. It does not reverse the whole first result.",
        "Sorting by the number keeps `kim` before `ana` and `ola` before `raj`, as in the input, not alphabetical.",
        "`list.sort` sorts in place and returns `None`.",
      ],
      followUps: [
        {
          question:
            "Change line 5 so that pairs with the same number come out in alphabetical order.",
          line: 5,
          replacement: "print(sorted(pairs, key=lambda p: (p[1], p[0])))",
          expected: {
            kind: "prints",
            stdout:
              "['fig', 'plum', 'kiwi', 'pear', 'date', 'lime']\n['plum', 'kiwi', 'pear', 'date', 'lime', 'fig']\n[('ana', 1), ('kim', 1), ('ola', 3), ('raj', 3)]\nNone\n",
          },
        },
      ],
    },
    {
      id: "insert-card",
      type: "implement",
      title: "insert_sorted(hand, card)",
      subskills: ["invariants", "trace-passes"],
      prompt: [
        "A card player keeps the hand sorted from low to high. Write `insert_sorted(hand, card)`, which adds `card` to the hand in place and keeps it sorted. It returns `None`.",
        "Append the card, then move it left one cell at a time while the value on its left is larger. A new card goes after any cards of the same rank already in the hand, so stop at an equal value. You may not use `sort`, `sorted`, `insert` or `index`.",
      ],
      starter: py`
        def insert_sorted(hand, card):
            hand.append(card)
            j = len(hand) - 1
            pass
      `,
      forbidden: ["sort", "sorted", "insert", "index"],
      tests: [
        {
          setup: "hand = [2, 5, 9]",
          call: "(insert_sorted(hand, 6), hand)",
          expected: "(None, [2, 5, 6, 9])",
        },
        {
          setup: "hand = [3, 4]",
          call: "(insert_sorted(hand, 1), hand)",
          expected: "(None, [1, 3, 4])",
        },
        {
          setup: "hand = [3, 4]",
          call: "(insert_sorted(hand, 8), hand)",
          expected: "(None, [3, 4, 8])",
        },
        { setup: "hand = []", call: "(insert_sorted(hand, 5), hand)", expected: "(None, [5])" },
        {
          setup: "hand = [1, 4, 6, 7, 8]",
          call: "(insert_sorted(hand, 0), hand)",
          expected: "(None, [0, 1, 4, 6, 7, 8])",
        },
        {
          setup: py`
            class Card:
                def __init__(self, rank, tag):
                    self.rank = rank
                    self.tag = tag
                def __lt__(self, other):
                    return self.rank < other.rank
                def __le__(self, other):
                    return self.rank <= other.rank
                def __gt__(self, other):
                    return self.rank > other.rank
                def __ge__(self, other):
                    return self.rank >= other.rank
            hand = [Card(2, "a"), Card(5, "b"), Card(9, "c")]
            insert_sorted(hand, Card(5, "new"))
          `,
          call: "[c.tag for c in hand]",
          expected: "['a', 'b', 'new', 'c']",
        },
      ],
      reference: py`
        def insert_sorted(hand, card):
            hand.append(card)
            j = len(hand) - 1
            while j > 0 and hand[j - 1] > hand[j]:
                hand[j - 1], hand[j] = hand[j], hand[j - 1]
                j -= 1
      `,
      alsoAccepted: [
        py`
          def insert_sorted(hand, card):
              hand.append(card)
              j = len(hand) - 1
              while j > 0 and hand[j - 1] > card:
                  hand[j] = hand[j - 1]
                  j -= 1
              hand[j] = card
        `,
      ],
      wrong: [
        {
          why: "Moves left past equal values too, so a new card lands before the cards of its own rank and the order of equal cards is lost.",
          code: py`
            def insert_sorted(hand, card):
                hand.append(card)
                j = len(hand) - 1
                while j > 0 and hand[j - 1] >= hand[j]:
                    hand[j - 1], hand[j] = hand[j], hand[j - 1]
                    j -= 1
          `,
        },
        {
          why: "Leaves out `j > 0`, so a card smaller than every other reaches index 0, then compares itself with `hand[-1]`, the last card, swaps round the end of the list and finally raises `IndexError`.",
          code: py`
            def insert_sorted(hand, card):
                hand.append(card)
                j = len(hand) - 1
                while hand[j - 1] > hand[j]:
                    hand[j - 1], hand[j] = hand[j], hand[j - 1]
                    j -= 1
          `,
        },
        {
          why: "Uses `if` where it needs `while`, so the card moves at most one cell.",
          code: py`
            def insert_sorted(hand, card):
                hand.append(card)
                j = len(hand) - 1
                if j > 0 and hand[j - 1] > hand[j]:
                    hand[j - 1], hand[j] = hand[j], hand[j - 1]
          `,
        },
      ],
    },
    {
      id: "closest-buoys",
      type: "implement",
      title: "min_gap(positions)",
      subskills: ["sort-first"],
      prompt: [
        "Buoys float along a straight stretch of coast, and `positions` holds each one's distance in metres from the harbour, in no order. There are at least two.",
        "Write `min_gap(positions)`, which returns the smallest distance between any two buoys. Do not change the caller's list. Sort a copy first, then make one scan: comparing every pair is O(n²).",
      ],
      starter: py`
        def min_gap(positions):
            pass
      `,
      tests: [
        { call: "min_gap([40, 7, 22, 31, 3])", expected: "4" },
        { call: "min_gap([100, 0])", expected: "100" },
        { call: "min_gap([-3, 9, 2])", expected: "5" },
        { call: "min_gap([1, 10, 12])", expected: "2" },
        { call: "min_gap([5, 5, 8])", expected: "0" },
        { setup: "p = [9, 1, 4]", call: "(min_gap(p), p)", expected: "(3, [9, 1, 4])" },
      ],
      reference: py`
        def min_gap(positions):
            ordered = sorted(positions)
            best = ordered[1] - ordered[0]
            for i in range(2, len(ordered)):
                if ordered[i] - ordered[i - 1] < best:
                    best = ordered[i] - ordered[i - 1]
            return best
      `,
      alsoAccepted: [
        py`
          def min_gap(positions):
              ordered = sorted(positions)
              return min(b - a for a, b in zip(ordered, ordered[1:]))
        `,
      ],
      wrong: [
        {
          why: "Scans neighbours without sorting, so it only compares buoys that happen to sit next to each other in the list.",
          code: py`
            def min_gap(positions):
                best = abs(positions[1] - positions[0])
                for i in range(2, len(positions)):
                    if abs(positions[i] - positions[i - 1]) < best:
                        best = abs(positions[i] - positions[i - 1])
                return best
          `,
        },
        {
          why: "Sorts the caller's list in place with `positions.sort()`, so the caller's order is lost.",
          code: py`
            def min_gap(positions):
                positions.sort()
                best = positions[1] - positions[0]
                for i in range(2, len(positions)):
                    if positions[i] - positions[i - 1] < best:
                        best = positions[i] - positions[i - 1]
                return best
          `,
        },
        {
          why: "Sorts, then looks only at the first two buoys, as if the smallest gap had to be at the start.",
          code: py`
            def min_gap(positions):
                ordered = sorted(positions)
                return ordered[1] - ordered[0]
          `,
        },
      ],
    },
    {
      id: "kth-fastest",
      type: "trace",
      title: "The k-th fastest distinct time",
      subskills: ["sort-first"],
      prompt: [
        "A race records finishing times in minutes, and runners who tie share a place. `kth_fastest` returns the time that holds place `k`.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def kth_fastest(times, k):
            ordered = sorted(times)
            rank = 0
            for i in range(len(ordered)):
                if i == 0 or ordered[i] != ordered[i - 1]:
                    rank += 1
                    if rank == k:
                        return ordered[i]
            return None

        print(kth_fastest([58, 61, 55, 58, 55, 63], 3))
        print(kth_fastest([58, 61, 55, 58, 55, 63], 5))
      `,
      checkpoints: [
        {
          question: "What is `ordered` in the first call?",
          answer: "`[55, 55, 58, 58, 61, 63]`",
          check: {
            kind: "value",
            expr: "ordered",
            expected: "[55, 55, 58, 58, 61, 63]",
            at: { line: 3, hit: 1 },
          },
        },
        {
          question: "How many times does line 6 run in the first call?",
          answer:
            "3: once for 55, once for 58, once for 61. The second 55 and the second 58 are skipped.",
          check: { kind: "runs", line: 6, when: "k == 3", expected: 3 },
        },
        {
          question: "What is printed?",
          answer: "`61`, then `None`: there are only four distinct times.",
          check: { kind: "stdout", expected: "61\nNone\n" },
        },
        {
          question: "Why is comparing `ordered[i]` with `ordered[i - 1]` enough to skip ties?",
          answer:
            "After sorting, equal times sit side by side, so a repeat always follows its copy directly.",
          check: { kind: "judged" },
        },
        {
          question: "What does the function cost, and which part dominates?",
          answer: "O(n log n) for the sort, then O(n) for the scan, so O(n log n) in total.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "name-the-trigger",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["sort-first", "sorted-key"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A school office wants the register printed with pupils arranged in order of surname.",
          answer: "Elementary sorting",
          subconcept: "dsa.searching-and-sorting.elementary-sorting",
          why: '"Arranged in order of" is a sort with a key, the surname.',
        },
        {
          text: "An online shop lists orders by delivery date, and orders with the same date must stay in the order they were placed. The sort must be stable.",
          answer: "Elementary sorting",
          subconcept: "dsa.searching-and-sorting.elementary-sorting",
          why: '"Stable" means equal keys keep their input order, which `sorted` guarantees.',
        },
        {
          text: "From a list of house prices, report the k-th cheapest after ordering them, counting equal prices once.",
          answer: "Elementary sorting",
          accept: ["Heaps and top K"],
          subconcept: "dsa.searching-and-sorting.elementary-sorting",
          why: '"K-th cheapest after ordering": sort, then one scan that skips equal neighbours. A heap of the different prices finds it too.',
        },
        {
          text: "A survey records ages in the order the forms came back. Report the age that would sit in the middle of the list after sorting.",
          answer: "Elementary sorting",
          subconcept: "dsa.searching-and-sorting.elementary-sorting",
          why: '"After sorting" names the step: the middle value is then one index away.',
        },
        {
          text: "Exam marks are already sorted from low to high. Find the first position where a mark reaches 65.",
          answer: "Binary search",
          subconcept: "dsa.searching-and-sorting.binary-search-basics",
          why: 'The data is "sorted" already, and "first position where" asks for a boundary, DSA-G1.2. Sorting again would waste O(n log n).',
        },
        {
          text: "Say whether a list of ticket numbers contains a duplicate, without changing the list's order.",
          answer: "Hash tracking",
          subconcept: "dsa.arrays.hash-tracking",
          why: '"Contains a duplicate" with the order kept is a seen set, DSA-G2.1. Sorting would find it too, but reorders the list.',
        },
        {
          text: "Scores arrive all day, and the leaderboard must show the top k at any moment.",
          answer: "Heaps and top K",
          subconcept: "dsa.array-patterns.heap-basics",
          why: '"Top k" on a stream is a heap of size k, DSA-P3.4. Sorting after every new score would repeat O(n log n) work.',
        },
        {
          text: "Room bookings overlap in places. Merge the ranges so that each busy stretch appears once.",
          answer: "Interval merging",
          subconcept: "dsa.intervals.sort-and-merge",
          why: '"Merge the ranges" is interval merging, DSA-D2.1. It starts with a sort by start time, but the merge rule is the new part.',
        },
        {
          text: "Find three numbers in a price list that sum to exactly 100.",
          answer: "Sort first, then a pair search inside a loop",
          subconcept: "dsa.recursion.divide-and-conquer-sorting",
          why: '"Three numbers" that "sum to exactly" a target needs a sort and then a pair search inside a loop, DSA-P1.2.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "nums", type: "sequence" }],
    programs: [
      {
        id: "bubble",
        code: py`
          def bubble_sort(nums):
              end = len(nums) - 1
              swapped = True
              while swapped:
                  swapped = False
                  for j in range(end):
                      if nums[j] > nums[j + 1]:
                          nums[j], nums[j + 1] = nums[j + 1], nums[j]
                          swapped = True
                  end -= 1
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "nums",
                pointers: [{ name: "j", expr: "j" }],
                range: { from: "end + 1 if end + 1 < len(nums) else None", to: "len(nums) - 1" },
              },
            ],
            vars: [{ name: "end", expr: "end" }],
          },
        ],
      },
      {
        id: "insertion",
        code: py`
          def insertion_sort(nums):
              for i in range(1, len(nums)):
                  j = i
                  while j > 0 and nums[j - 1] > nums[j]:
                      nums[j - 1], nums[j] = nums[j], nums[j - 1]
                      j -= 1
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "nums",
                pointers: [
                  { name: "i", expr: "i" },
                  { name: "j", expr: "j" },
                ],
                range: { from: "0", to: "i - 1 if loop_index(2) is not None else len(nums) - 1" },
              },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "bubble sort, nums = [4, 1, 3, 5, 9, 8]",
        program: "bubble",
        call: "bubble_sort([4, 1, 3, 5, 9, 8])",
        lines: "selected",
        steps: [
          {
            line: 2,
            caption: "`end` is 5: the first pass compares every pair up to index 5.",
            views: bubble([4, 1, 3, 5, 9, 8], null, 5, null),
          },
          {
            line: 7,
            caption: "Compare 4 and 1.",
            result: { expr: "nums[j] > nums[j + 1]", value: true },
            views: bubble([4, 1, 3, 5, 9, 8], 0, 5, null, true),
          },
          {
            line: 8,
            caption: "4 is larger, so swap the pair.",
            views: bubble([1, 4, 3, 5, 9, 8], 0, 5, null, true),
          },
          {
            line: 7,
            caption: "Compare 4 and 3.",
            result: { expr: "nums[j] > nums[j + 1]", value: true },
            views: bubble([1, 4, 3, 5, 9, 8], 1, 5, null, true),
          },
          {
            line: 8,
            caption: "Swap: the 4 moves right again.",
            views: bubble([1, 3, 4, 5, 9, 8], 1, 5, null, true),
          },
          {
            line: 7,
            caption: "Compare 4 and 5: they are in order.",
            result: { expr: "nums[j] > nums[j + 1]", value: false },
            ask: {
              kind: "choice",
              prompt: "Are 4 and 5 swapped?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "nums[j] > nums[j + 1]", expected: "False" },
            },
            views: bubble([1, 3, 4, 5, 9, 8], 2, 5, null, true),
          },
          {
            line: 7,
            caption: "Compare 5 and 9: in order.",
            result: { expr: "nums[j] > nums[j + 1]", value: false },
            views: bubble([1, 3, 4, 5, 9, 8], 3, 5, null, true),
          },
          {
            line: 7,
            caption: "Compare 9 and 8.",
            result: { expr: "nums[j] > nums[j + 1]", value: true },
            views: bubble([1, 3, 4, 5, 9, 8], 4, 5, null, true),
          },
          {
            line: 8,
            caption: "Swap: 9, the largest value, reaches the end.",
            views: bubble([1, 3, 4, 5, 8, 9], 4, 5, null, true),
          },
          {
            line: 10,
            caption: "`end` drops to 4. Index 5 now holds its final value.",
            views: bubble([1, 3, 4, 5, 8, 9], 4, 4, 5),
          },
          {
            line: 4,
            caption: "This pass swapped, so make another.",
            result: { expr: "swapped", value: true },
            views: bubble([1, 3, 4, 5, 8, 9], 4, 4, 5),
          },
          {
            line: 7,
            caption: "Compare 1 and 3: in order.",
            result: { expr: "nums[j] > nums[j + 1]", value: false },
            views: bubble([1, 3, 4, 5, 8, 9], 0, 4, 5, true),
          },
          {
            line: 7,
            caption: "Compare 3 and 4: in order.",
            result: { expr: "nums[j] > nums[j + 1]", value: false },
            views: bubble([1, 3, 4, 5, 8, 9], 1, 4, 5, true),
          },
          {
            line: 7,
            caption: "Compare 4 and 5: in order.",
            result: { expr: "nums[j] > nums[j + 1]", value: false },
            views: bubble([1, 3, 4, 5, 8, 9], 2, 4, 5, true),
          },
          {
            line: 7,
            caption: "Compare 5 and 8: in order.",
            result: { expr: "nums[j] > nums[j + 1]", value: false },
            views: bubble([1, 3, 4, 5, 8, 9], 3, 4, 5, true),
          },
          {
            line: 10,
            caption:
              "`end` drops to 3. Index 4 holds its final value, and no pair was out of order.",
            views: bubble([1, 3, 4, 5, 8, 9], 3, 3, 4),
          },
          {
            line: 4,
            caption: "The pass swapped nothing, so the list is sorted: stop after two passes.",
            result: { expr: "swapped", value: false },
            ask: {
              kind: "choice",
              prompt: "Does the loop make a third pass?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "swapped", expected: "False" },
            },
            returns: null,
            views: bubble([1, 3, 4, 5, 8, 9], 3, 3, 4),
          },
        ],
      },
      {
        id: "B",
        label: "insertion sort, nums = [7, 3, 5, 1]",
        program: "insertion",
        call: "insertion_sort([7, 3, 5, 1])",
        lines: "selected",
        steps: [
          {
            line: 3,
            caption: "Take the 3 at index 1. The sorted part is index 0.",
            views: insertion([7, 3, 5, 1], 1, 1, 0),
          },
          {
            line: 4,
            caption: "Compare 7 and 3: out of order.",
            result: { expr: "j > 0 and nums[j - 1] > nums[j]", value: true },
            views: insertion([7, 3, 5, 1], 1, 1, 0, true),
          },
          {
            line: 5,
            caption: "Swap: the 3 moves to index 0.",
            views: insertion([3, 7, 5, 1], 1, 1, 0, true),
          },
          {
            line: 4,
            caption: "`j` is 0, so the 3 has reached the front.",
            result: { expr: "j > 0 and nums[j - 1] > nums[j]", value: false },
            views: insertion([3, 7, 5, 1], 1, 0, 0),
          },
          {
            line: 3,
            caption: "Take the 5 at index 2. The sorted part is 0..1.",
            views: insertion([3, 7, 5, 1], 2, 2, 1),
          },
          {
            line: 4,
            caption: "Compare 7 and 5: out of order.",
            result: { expr: "j > 0 and nums[j - 1] > nums[j]", value: true },
            views: insertion([3, 7, 5, 1], 2, 2, 1, true),
          },
          {
            line: 5,
            caption: "Swap: the 5 moves to index 1.",
            views: insertion([3, 5, 7, 1], 2, 2, 1, true),
          },
          {
            line: 4,
            caption: "Compare 3 and 5: in order, so the 5 stops.",
            result: { expr: "j > 0 and nums[j - 1] > nums[j]", value: false },
            ask: {
              kind: "choice",
              prompt: "Does the 5 move again?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "nums[j - 1] > nums[j]", expected: "False" },
            },
            views: insertion([3, 5, 7, 1], 2, 1, 1, true),
          },
          {
            line: 3,
            caption: "Take the 1 at index 3. The sorted part is 0..2.",
            views: insertion([3, 5, 7, 1], 3, 3, 2),
          },
          {
            line: 4,
            caption: "Compare 7 and 1: out of order.",
            result: { expr: "j > 0 and nums[j - 1] > nums[j]", value: true },
            views: insertion([3, 5, 7, 1], 3, 3, 2, true),
          },
          {
            line: 5,
            caption: "Swap: the 1 moves to index 2.",
            views: insertion([3, 5, 1, 7], 3, 3, 2, true),
          },
          {
            line: 4,
            caption: "Compare 5 and 1: out of order.",
            result: { expr: "j > 0 and nums[j - 1] > nums[j]", value: true },
            ask: {
              kind: "value",
              prompt: "How many more swaps will the 1 make, counting the next one?",
              answer: "2",
              check: { expr: "j", expected: "2" },
            },
            views: insertion([3, 5, 1, 7], 3, 2, 2, true),
          },
          {
            line: 5,
            caption: "Swap: the 1 moves to index 1.",
            views: insertion([3, 1, 5, 7], 3, 2, 2, true),
          },
          {
            line: 4,
            caption: "Compare 3 and 1: out of order.",
            result: { expr: "j > 0 and nums[j - 1] > nums[j]", value: true },
            views: insertion([3, 1, 5, 7], 3, 1, 2, true),
          },
          {
            line: 5,
            caption: "Swap: the 1 reaches index 0.",
            views: insertion([1, 3, 5, 7], 3, 1, 2, true),
          },
          {
            line: 4,
            caption: "`j` is 0, so the 1 is in place.",
            result: { expr: "j > 0 and nums[j - 1] > nums[j]", value: false },
            views: insertion([1, 3, 5, 7], 3, 0, 2),
          },
          {
            line: 2,
            caption: "No values are left to place: the list is sorted after five swaps.",
            returns: null,
            views: insertion([1, 3, 5, 7], 3, 0, 3),
          },
        ],
      },
      {
        id: "C",
        label: "insertion sort, nums = [2, 4, 6, 8, 9]",
        program: "insertion",
        call: "insertion_sort([2, 4, 6, 8, 9])",
        lines: "selected",
        steps: [
          {
            line: 3,
            caption: "Take the 4 at index 1. The sorted part is index 0.",
            views: insertion([2, 4, 6, 8, 9], 1, 1, 0),
          },
          {
            line: 4,
            caption: "2 and 4 are in order, so the 4 stays.",
            result: { expr: "j > 0 and nums[j - 1] > nums[j]", value: false },
            views: insertion([2, 4, 6, 8, 9], 1, 1, 0, true),
          },
          {
            line: 3,
            caption: "Take the 6 at index 2.",
            views: insertion([2, 4, 6, 8, 9], 2, 2, 1),
          },
          {
            line: 4,
            caption: "4 and 6 are in order.",
            result: { expr: "j > 0 and nums[j - 1] > nums[j]", value: false },
            ask: {
              kind: "choice",
              prompt: "Does the 6 move?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "nums[j - 1] > nums[j]", expected: "False" },
            },
            views: insertion([2, 4, 6, 8, 9], 2, 2, 1, true),
          },
          {
            line: 3,
            caption: "Take the 8 at index 3.",
            views: insertion([2, 4, 6, 8, 9], 3, 3, 2),
          },
          {
            line: 4,
            caption: "6 and 8 are in order.",
            result: { expr: "j > 0 and nums[j - 1] > nums[j]", value: false },
            views: insertion([2, 4, 6, 8, 9], 3, 3, 2, true),
          },
          {
            line: 3,
            caption: "Take the 9 at index 4.",
            views: insertion([2, 4, 6, 8, 9], 4, 4, 3),
          },
          {
            line: 4,
            caption: "8 and 9 are in order.",
            result: { expr: "j > 0 and nums[j - 1] > nums[j]", value: false },
            views: insertion([2, 4, 6, 8, 9], 4, 4, 3, true),
          },
          {
            line: 2,
            caption: "Done after four comparisons and no swaps: sorted input is the best case.",
            returns: null,
            views: insertion([2, 4, 6, 8, 9], 4, 4, 4),
          },
        ],
      },
    ],
  },

  problems: [],

  exercises: [
    {
      id: "insertion-sort",
      kind: "code",
      title: "insertion_sort(nums)",
      subskills: ["trace-passes", "invariants"],
      statement: [
        "Write `insertion_sort(nums)`, which sorts `nums` from low to high in place with insertion sort and returns `None`. You may not use `sort` or `sorted`.",
      ],
      starter: py`
        def insertion_sort(nums):
            pass
      `,
      forbidden: ["sort", "sorted"],
      tests: [
        {
          setup: "nums = [5, 2, 8, 1, 9, 3]",
          call: "(insertion_sort(nums), nums)",
          expected: "(None, [1, 2, 3, 5, 8, 9])",
        },
        { setup: "nums = []", call: "(insertion_sort(nums), nums)", expected: "(None, [])" },
        { setup: "nums = [4]", call: "(insertion_sort(nums), nums)", expected: "(None, [4])" },
        {
          setup: "nums = [3, 3, 1, 2, 1]",
          call: "(insertion_sort(nums), nums)",
          expected: "(None, [1, 1, 2, 3, 3])",
        },
        {
          setup: "nums = [9, 7, 5, 3]",
          call: "(insertion_sort(nums), nums)",
          expected: "(None, [3, 5, 7, 9])",
        },
        {
          setup: "nums = [1, 2, 4, 3]",
          call: "(insertion_sort(nums), nums)",
          expected: "(None, [1, 2, 3, 4])",
        },
      ],
      reference: py`
        def insertion_sort(nums):
            for i in range(1, len(nums)):
                j = i
                while j > 0 and nums[j - 1] > nums[j]:
                    nums[j - 1], nums[j] = nums[j], nums[j - 1]
                    j -= 1
      `,
      alsoAccepted: [
        py`
          def insertion_sort(nums):
              for i in range(1, len(nums)):
                  value = nums[i]
                  j = i - 1
                  while j >= 0 and nums[j] > value:
                      nums[j + 1] = nums[j]
                      j -= 1
                  nums[j + 1] = value
        `,
      ],
      wrong: [
        {
          why: "Stops the outer loop one value early, so the last value is never inserted.",
          code: py`
            def insertion_sort(nums):
                for i in range(1, len(nums) - 1):
                    j = i
                    while j > 0 and nums[j - 1] > nums[j]:
                        nums[j - 1], nums[j] = nums[j], nums[j - 1]
                        j -= 1
          `,
        },
        {
          why: "Uses `if` where it needs `while`, so each value moves at most one cell left.",
          code: py`
            def insertion_sort(nums):
                for i in range(1, len(nums)):
                    j = i
                    if j > 0 and nums[j - 1] > nums[j]:
                        nums[j - 1], nums[j] = nums[j], nums[j - 1]
          `,
        },
        {
          why: "Builds and returns a new sorted list, so the caller's list is unchanged and the function does not return `None`.",
          code: py`
            def insertion_sort(nums):
                out = []
                for x in nums:
                    out.append(x)
                    j = len(out) - 1
                    while j > 0 and out[j - 1] > out[j]:
                        out[j - 1], out[j] = out[j], out[j - 1]
                        j -= 1
                return out
          `,
        },
      ],
    },
    {
      id: "selection-sort",
      kind: "code",
      title: "selection_sort(nums)",
      subskills: ["trace-passes", "invariants"],
      statement: [
        "Write `selection_sort(nums)`, which sorts `nums` from low to high in place with selection sort and returns `None`. Find each smallest value with your own loop: you may not use `sort`, `sorted`, `min` or `index`.",
      ],
      starter: py`
        def selection_sort(nums):
            pass
      `,
      forbidden: ["sort", "sorted", "min", "index"],
      tests: [
        {
          setup: "nums = [3, 1, 2]",
          call: "(selection_sort(nums), nums)",
          expected: "(None, [1, 2, 3])",
        },
        {
          setup: "nums = [6, 4, 9, 4, 2]",
          call: "(selection_sort(nums), nums)",
          expected: "(None, [2, 4, 4, 6, 9])",
        },
        { setup: "nums = []", call: "(selection_sort(nums), nums)", expected: "(None, [])" },
        { setup: "nums = [7]", call: "(selection_sort(nums), nums)", expected: "(None, [7])" },
        {
          setup: "nums = [5, 4, 3, 2, 1]",
          call: "(selection_sort(nums), nums)",
          expected: "(None, [1, 2, 3, 4, 5])",
        },
      ],
      reference: py`
        def selection_sort(nums):
            n = len(nums)
            for i in range(n - 1):
                smallest = i
                for j in range(i + 1, n):
                    if nums[j] < nums[smallest]:
                        smallest = j
                nums[i], nums[smallest] = nums[smallest], nums[i]
      `,
      wrong: [
        {
          why: "Compares each value with `nums[i]` instead of the smallest found so far, so it picks the last value smaller than `nums[i]`, not the smallest.",
          code: py`
            def selection_sort(nums):
                n = len(nums)
                for i in range(n - 1):
                    smallest = i
                    for j in range(i + 1, n):
                        if nums[j] < nums[i]:
                            smallest = j
                    nums[i], nums[smallest] = nums[smallest], nums[i]
          `,
        },
        {
          why: "Stops the inner scan one cell early, so the last value is never a candidate for the smallest.",
          code: py`
            def selection_sort(nums):
                n = len(nums)
                for i in range(n - 1):
                    smallest = i
                    for j in range(i + 1, n - 1):
                        if nums[j] < nums[smallest]:
                            smallest = j
                    nums[i], nums[smallest] = nums[smallest], nums[i]
          `,
        },
        {
          why: "Overwrites `nums[i]` with the smallest value instead of swapping, so the value that was there is lost and the smallest appears twice.",
          code: py`
            def selection_sort(nums):
                n = len(nums)
                for i in range(n - 1):
                    smallest = i
                    for j in range(i + 1, n):
                        if nums[j] < nums[smallest]:
                            smallest = j
                    nums[i] = nums[smallest]
          `,
        },
      ],
    },
    {
      id: "rank-results",
      kind: "code",
      title: "rank(results)",
      subskills: ["sorted-key"],
      statement: [
        "A bouldering contest ends with each climber's result as a `(name, score)` tuple. Write `rank(results)`, which returns a new list sorted by score from high to low, and by name from A to Z among equal scores. Leave `results` unchanged.",
      ],
      starter: py`
        def rank(results):
            pass
      `,
      tests: [
        {
          call: 'rank([("raj", 72), ("ana", 88), ("kim", 72), ("bo", 91)])',
          expected: '[("bo", 91), ("ana", 88), ("kim", 72), ("raj", 72)]',
        },
        { call: "rank([])", expected: "[]" },
        {
          call: 'rank([("zed", 50), ("amy", 50), ("lou", 50)])',
          expected: '[("amy", 50), ("lou", 50), ("zed", 50)]',
        },
        { call: 'rank([("solo", 10)])', expected: '[("solo", 10)]' },
        {
          setup: 'r = [("uma", 30), ("ivo", 45), ("cal", 30)]',
          call: "(rank(r), r)",
          expected:
            '([("ivo", 45), ("cal", 30), ("uma", 30)], [("uma", 30), ("ivo", 45), ("cal", 30)])',
        },
      ],
      reference: py`
        def rank(results):
            return sorted(results, key=lambda r: (-r[1], r[0]))
      `,
      alsoAccepted: [
        py`
          def rank(results):
              by_name = sorted(results, key=lambda r: r[0])
              return sorted(by_name, key=lambda r: r[1], reverse=True)
        `,
      ],
      wrong: [
        {
          why: "Sorts by score only, so equal scores stay in input order instead of A to Z.",
          code: py`
            def rank(results):
                return sorted(results, key=lambda r: r[1], reverse=True)
          `,
        },
        {
          why: "Reverses the whole tuple key, so equal scores come out from Z to A.",
          code: py`
            def rank(results):
                return sorted(results, key=lambda r: (r[1], r[0]), reverse=True)
          `,
        },
        {
          why: "Sorts the caller's list in place and returns what `sort` returns, which is `None`.",
          code: py`
            def rank(results):
                return results.sort(key=lambda r: (-r[1], r[0]))
          `,
        },
      ],
    },
  ],

  defence: [
    '"Which of the three sorts would you pick for a list that is almost sorted already, and why?"',
    '"What is true of the sorted part of the list after k passes of your sort, and could a value in it still move?"',
    '"What are the best and worst inputs for your sort, and how many comparisons does each cost?"',
    '"Why would you call `sorted` in real code, and what does stability buy you there?"',
  ],
} satisfies SubconceptInput;
