// DSA-G3.2 Read and Write Pointers.
import { py, type SubconceptInput } from "../../../schema";

/** The view of a `keep_positive` step: `r`, `w`, and the finished prefix `vals[:w]` shaded. */
function rw(vals: number[], r: number | null, w: number, written: number[] = []) {
  return [
    {
      type: "sequence" as const,
      arrays: [
        {
          name: "vals",
          cells: vals,
          pointers: [
            { name: "r", index: r },
            { name: "w", index: w },
          ],
          range: w > 0 ? { from: 0, to: w - 1, label: "final" } : null,
          highlight: written,
        },
      ],
    },
  ];
}

const A0 = [4, -2, 0, 7, -5, 3];
const A1 = [4, 7, 0, 7, -5, 3];
const A2 = [4, 7, 3, 7, -5, 3];
const B0 = [-1, -3, 6];
const B1 = [6, -3, 6];

export default {
  id: "dsa.two-pointers.read-and-write-pointers",
  code: "DSA-G3.2",
  track: "dsa",
  tier: "gold",
  subtier: 2,
  pattern: "Two Pointers",
  name: "Read and Write Pointers",
  summary:
    "Move two indices in the same direction, one reading every element and one marking where the next kept element goes, to filter, compact or merge in place with O(1) extra space.",
  buildsOn: [
    "dsa.sequences.mutability-and-aliasing",
    "dsa.python-in-depth.memory-model-and-call-frames",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: ["dsa.heaps.heap-scheduling-and-k-way-merge"],

  triggers: [
    "in place",
    "remove all occurrences",
    "move to the end",
    "merge two sorted",
    "is a subsequence of",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: 'Read and write pointers both move left to right through one list. The read index `r` visits every element; the write index `w` marks where the next kept element goes. When `a[r]` should stay, copy it to `a[w]` and move `w` on; otherwise move only `r`. Dropping empty strings from `["x", "", "y", ""]` writes `"x"` at 0 and `"y"` at 1, and ends with `w` at 2.',
      },
      {
        kind: "text",
        text: "`w` never passes `r`. Work out what that guarantees about `a[:w]` at every step: it is the argument that the method is correct, and an examiner will ask for it.",
      },
      {
        kind: "text",
        text: 'Two sequences take one pointer each. Compare the two current elements, act, and advance only the pointer whose element was used up. To check that `"pat"` is a subsequence of `"parrot"`, the pointer in `"parrot"` moves every step and the one in `"pat"` moves only on a match.',
      },
      {
        kind: "text",
        text: "When the result must go into an array that has spare room at the end, fill it from the back, largest or last first. Try the front on paper once to see why not.",
      },
      {
        kind: "text",
        text: "Each element is read once, so the pass is O(n), and the work happens inside the list it was given.",
      },
    ],
    links: [
      {
        title: "Move Zeroes",
        url: "https://www.hellointerview.com/learn/code/two-pointers/move-zeroes",
      },
      {
        title: "Sort Colors",
        url: "https://www.hellointerview.com/learn/code/two-pointers/sort-colors",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "read-write",
        title: "Read and write",
        statement:
          "Keep a write pointer for the next kept position and a read pointer that scans every element.",
        opening:
          '"Remove every negative reading from [18, -4, -4, 30, -7, 8] in place. Walk me through both pointers."',
        level4:
          '"w starts at 0 and r goes over every index. 18 is kept, so it is copied to index 0 and w becomes 1. The two -4s are skipped, so only r moves. 30 is copied to index 1, w becomes 2; -7 is skipped; 8 is copied to index 2 and w becomes 3. I return 3, and the list starts [18, 30, 8]. Each element is read once and written at most once: O(n) time and O(1) extra space. Calling remove in a loop would shift the tail every time, O(n squared), and skips neighbours if done while iterating."',
        belowLevel4: "The player builds a second list, or moves `w` on every element.",
      },
      {
        id: "invariant",
        title: "Before w is final",
        statement: "State the invariant: everything before the write pointer is final.",
        opening:
          '"Halfway through a compaction, w is 3 and r is 7. What do you know about positions 0 to 2, 3 to 6, and 7 onwards?"',
        level4:
          '"Positions 0 to 2 are final: they hold the first three kept elements, in their original order, and nothing will write there again, because writes only go to w and w only moves forward. Positions 3 to 6 have been read but may hold stale copies; they will be overwritten or left as junk. From 7 on, nothing has been read yet and the values are the originals. Since w is never past r, a write never lands on an element still to be read. At the end only a[:w] is the answer; the tail is not cleared unless I cut it off."',
        belowLevel4:
          "The player thinks the cells after `w` are cleared or hold the removed elements.",
        followUps: [
          {
            when: "The player says the cells after `w` hold the removed elements.",
            ask: '"After copying, what is in the cell a kept element was copied from?"',
          },
        ],
      },
      {
        id: "two-sequences",
        title: "Two sequences",
        statement: "Walk two sequences with one pointer each and advance the correct one.",
        opening:
          '"Two sorted lists of user ids, [3, 8, 8, 21] and [8, 13, 21, 40]. Return the ids in both, each once. Which pointer moves at each step?"',
        level4:
          '"i on the first list, j on the second. 3 is less than 8, so i moves, because 3 cannot appear later in the second list. 8 equals 8: record it and move both. The second 8 is less than 13, so i moves. 21 is more than 13, so j moves; 21 equals 21, record it. The first list is used up, so I stop: [8, 21]. I always move the pointer on the smaller value, since everything after the larger one is larger still. If both lists repeated 8, I would skip a value equal to the last one recorded, so each id comes out once. That is O(len(a) + len(b)) time and O(1) extra space apart from the output."',
        belowLevel4:
          "The player moves both pointers on a mismatch, or advances the one on the larger value.",
      },
      {
        id: "merge-from-back",
        title: "Merge from the back",
        statement: "Merge from the back when the destination array has spare room at the end.",
        opening:
          '"An array holds [16, 23, 34] and then two spare cells, and you must merge [2, 27] into it in place. Why start at the back, and what happens when one input runs out first?"',
        level4:
          '"I compare the last real values, 34 and 27, and write the larger into the last cell, then move that pointer and the write pointer back. Writing from the back only lands on spare cells or on cells whose value has already been moved, so nothing unread is lost; from the front, writing 2 at index 0 would destroy the 16. If the [2, 27] side runs out first, the rest of the original values are already in place and I stop. If the original side runs out first, I copy what is left of the other list. It is O(m + n) time and O(1) extra space."',
        belowLevel4:
          "The player merges from the front, or forgets the values left in the second list.",
      },
      {
        id: "constant-space",
        title: "O(1) extra space",
        statement: "Explain why the result is O(1) extra space.",
        opening:
          '"Your compaction runs on a list of 10 million log lines. How much extra memory does it use, and how does a list comprehension compare?"',
        level4:
          '"Two integers, r and w, whatever the length, because every write goes back into the list I was given: O(1) extra space. A comprehension builds a second list of up to 10 million references, O(n) extra, and if I assign it to the parameter name the caller never sees it, so I would also need slice assignment to change the caller\'s list. Time is O(n) either way. The in-place version leaves junk after w, so I return w or cut the list there."',
        belowLevel4:
          "The player says in place means fast, or counts the input itself as extra space.",
      },
    ],
  },

  drills: [
    {
      id: "drop-below",
      type: "trace",
      title: "drop_below on six marks",
      subskills: ["read-write", "invariant"],
      prompt: [
        "`drop_below` keeps the marks at or above `floor`, in order, at the front of the same list, and returns how many it kept.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def drop_below(scores, floor):
            w = 0
            for r in range(len(scores)):
                if scores[r] >= floor:
                    scores[w] = scores[r]
                    w += 1
            return w

        marks = [62, 38, 75, 41, 90, 55]
        k = drop_below(marks, 50)
        print(k, marks[:k])
        print(marks)
      `,
      checkpoints: [
        {
          question: "What is `w` each time line 4 tests a mark?",
          answer: "0, 1, 1, 2, 2, 3.",
          check: {
            kind: "value",
            expr: "w",
            expected: "[0, 1, 1, 2, 2, 3]",
            at: { line: 4, hit: "all" },
          },
        },
        {
          question: "What is `scores` when `r` is 3, before line 4 runs?",
          answer:
            "`[62, 75, 75, 41, 90, 55]`: 75 was copied to index 1 and also still sits at index 2.",
          check: {
            kind: "value",
            expr: "scores",
            expected: "[62, 75, 75, 41, 90, 55]",
            at: { line: 4, when: "r == 3" },
          },
        },
        {
          question: "How many writes does line 5 make?",
          answer: "4, one per kept mark.",
          check: { kind: "runs", line: 5, expected: 4 },
        },
        {
          question: "What is printed?",
          answer: "`4 [62, 75, 90, 55]`, then `[62, 75, 90, 55, 90, 55]`.",
          check: { kind: "stdout", expected: "4 [62, 75, 90, 55]\n[62, 75, 90, 55, 90, 55]\n" },
        },
        {
          question:
            "When `r` is 3, which positions of `scores` are final, and why can nothing later change them?",
          answer:
            "Indices 0 and 1, the positions before `w`. Writes only go to `w`, and `w` only moves forward, so nothing is ever written before it again.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "beyond-write",
      type: "predict",
      title: "What is left past w",
      subskills: ["invariant", "read-write"],
      prompt: [
        "Both functions put the odd numbers first, in order, and return how many there are. One copies, the other swaps.",
        "Give the output without running the code.",
      ],
      program: py`
        def keep_odd(nums):
            w = 0
            for r in range(len(nums)):
                if nums[r] % 2 == 1:
                    nums[w] = nums[r]
                    w += 1
            return w

        def odd_first(nums):
            w = 0
            for r in range(len(nums)):
                if nums[r] % 2 == 1:
                    nums[w], nums[r] = nums[r], nums[w]
                    w += 1
            return w

        a = [3, 8, 5, 6, 7, 4]
        b = [3, 8, 5, 6, 7, 4]
        print(keep_odd(a), a)
        print(odd_first(b), b)
      `,
      expected: {
        kind: "prints",
        stdout: "3 [3, 5, 7, 6, 7, 4]\n3 [3, 5, 7, 6, 8, 4]\n",
      },
      explanation: [
        "Both lists start with 3, 5, 7: everything before `w` is the same, and final.",
        "`keep_odd` copies, so the cells past `w` hold whatever was there: 6 was never overwritten, 7 is a stale copy, and 8 is gone.",
        "`odd_first` swaps, so every value survives: past `w` are exactly the even numbers, though not in their original order.",
      ],
    },
    {
      id: "compact",
      type: "implement",
      title: "compact(log, banned)",
      subskills: ["read-write"],
      prompt: [
        "A server log is a list of status codes. Some codes are noise and should be dropped.",
        "Write `compact(log, banned)`, which removes every code in the set `banned` from `log` in place, keeps the other codes in order at the front of the list, and returns how many there are. What is left after them does not matter.",
        "Use one pass with a read pointer and a write pointer. `remove` and `pop` are not allowed, and do not build a second list.",
      ],
      starter: py`
        def compact(log, banned):
            pass
      `,
      forbidden: ["remove", "pop"],
      tests: [
        {
          setup: "log = [200, 503, 200, 404, 503, 301]; k = compact(log, {503, 404})",
          call: "(k, log[:k])",
          expected: "(3, [200, 200, 301])",
        },
        { setup: "log = []; k = compact(log, {1})", call: "(k, log[:k])", expected: "(0, [])" },
        {
          setup: "log = [500, 500]; k = compact(log, {500})",
          call: "(k, log[:k])",
          expected: "(0, [])",
        },
        {
          setup: "log = [7, 8, 9]; k = compact(log, {1})",
          call: "(k, log[:k])",
          expected: "(3, [7, 8, 9])",
        },
        {
          setup: "log = [1, 2, 2, 3]; k = compact(log, {2})",
          call: "(k, log[:k])",
          expected: "(2, [1, 3])",
        },
      ],
      reference: py`
        def compact(log, banned):
            w = 0
            for r in range(len(log)):
                if log[r] not in banned:
                    log[w] = log[r]
                    w += 1
            return w
      `,
      alsoAccepted: [
        py`
          def compact(log, banned):
              w = 0
              for code in log:
                  if code not in banned:
                      log[w] = code
                      w += 1
              return w
        `,
      ],
      wrong: [
        {
          why: "Builds a second list and returns its length, so `log` itself is never changed.",
          code: py`
            def compact(log, banned):
                kept = [c for c in log if c not in banned]
                return len(kept)
          `,
        },
        {
          why: "Moves `w` on every element, kept or not, so it returns the old length and the banned codes stay.",
          code: py`
            def compact(log, banned):
                w = 0
                for r in range(len(log)):
                    if log[r] not in banned:
                        log[w] = log[r]
                    w += 1
                return w
          `,
        },
        {
          why: "Removes from the list while looping over it, so the element after each removed one is skipped.",
          code: py`
            def compact(log, banned):
                for c in log:
                    if c in banned:
                        log.remove(c)
                return len(log)
          `,
        },
      ],
    },
    {
      id: "follows",
      type: "trace",
      title: "follows on a session log",
      subskills: ["two-sequences"],
      prompt: [
        "A test checks that a session log contains the expected steps in order, with other events allowed in between. `follows` returns True when it does.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def follows(steps, events):
            i = 0
            for e in events:
                if i < len(steps) and steps[i] == e:
                    i += 1
            return i == len(steps)

        print(follows(["boot", "login", "save"], ["boot", "scan", "login", "boot", "save", "exit"]))
        print(follows(["a", "b", "b"], ["b", "a", "b"]))
      `,
      checkpoints: [
        {
          question: "In the first call, what is `i` each time line 4 runs?",
          answer: "0, 1, 1, 2, 2, 3.",
          check: {
            kind: "value",
            expr: "i",
            expected: "[0, 1, 1, 2, 2, 3]",
            at: { line: 4, when: "len(events) == 6", hit: "all" },
          },
        },
        {
          question: 'Why does the second "boot" not move `i`?',
          answer: '`i` is 2 by then, so it is compared with "save", the next step still wanted.',
          check: { kind: "judged" },
        },
        {
          question: "What is printed?",
          answer: "`True`, then `False`.",
          check: { kind: "stdout", expected: "True\nFalse\n" },
        },
        {
          question: "In the second call, what is `i` when the function returns?",
          answer: '`2`: only one "b" comes after the "a".',
          check: {
            kind: "value",
            expr: "i",
            expected: "2",
            at: { line: 6, when: "len(steps) == 3 and steps[0] == 'a'" },
          },
        },
        {
          question:
            "Drop `i < len(steps) and` from line 4. What happens in the first call, and on which event?",
          answer:
            '`IndexError` on "exit": every step has been matched, so `steps[3]` does not exist.',
          check: { kind: "judged" },
        },
        {
          question: "For m steps and n events, give the time and extra space.",
          answer:
            "O(n) time, since each event is read once, and O(1) extra space. O(m + n) is a looser bound and is right too.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "advance-smaller",
      type: "predict",
      title: "common with the wrong pointer moving",
      subskills: ["two-sequences"],
      prompt: [
        "`common` is meant to return the values found in both sorted lists.",
        "Give the output without running the code.",
      ],
      program: py`
        def common(a, b):
            i = j = 0
            out = []
            while i < len(a) and j < len(b):
                if a[i] == b[j]:
                    out.append(a[i])
                    i += 1
                    j += 1
                elif a[i] < b[j]:
                    j += 1
                else:
                    i += 1
            return out

        print(common([1, 4, 4, 9, 12], [2, 4, 9, 10, 12, 15]))
        print(common([2, 6, 11], [2, 6, 11]))
      `,
      expected: { kind: "prints", stdout: "[]\n[2, 6, 11]\n" },
      explanation: [
        "In the first call, 1 is less than 2, so `j` moves, which compares 1 with ever larger values. 1 is never left behind, so `j` runs off the end and nothing is found.",
        "The pointer to move is the one on the smaller value: it cannot match anything later in the other list, which is larger still.",
        "The second call never takes a wrong branch, because every comparison is equal.",
      ],
      followUps: [
        {
          question: "Change line 9 to `elif a[i] > b[j]:`. What is printed now?",
          line: 9,
          replacement: "elif a[i] > b[j]:",
          expected: { kind: "prints", stdout: "[4, 9, 12]\n[2, 6, 11]\n" },
        },
      ],
    },
    {
      id: "widen",
      type: "trace",
      title: "widen fills from the back",
      subskills: ["merge-from-back"],
      prompt: [
        "A plain-text printer needs every dash doubled. The list holds `used` real characters, followed by exactly as many spare cells as there are dashes.",
        "`widen` rewrites the list in place, reading backwards from the last real character and writing backwards from the last cell.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def widen(cells, used):
            r = used - 1
            w = len(cells) - 1
            while r >= 0:
                if cells[r] == "-":
                    cells[w] = "-"
                    cells[w - 1] = "-"
                    w -= 2
                else:
                    cells[w] = cells[r]
                    w -= 1
                r -= 1

        row = ["a", "-", "b", "-", "c", None, None]
        widen(row, 5)
        print(row)
      `,
      checkpoints: [
        {
          question: "What is `cells` after the first write?",
          answer: '`["a", "-", "b", "-", "c", None, "c"]`',
          check: {
            kind: "value",
            expr: "cells",
            expected: '["a", "-", "b", "-", "c", None, "c"]',
            at: { line: 11, hit: 1 },
          },
        },
        {
          question: "What are `r` and `w` each time the loop condition is tested?",
          answer: "(4, 6), (3, 5), (2, 3), (1, 2), (0, 0), then (-1, -1).",
          check: {
            kind: "value",
            expr: "(r, w)",
            expected: "[(4, 6), (3, 5), (2, 3), (1, 2), (0, 0), (-1, -1)]",
            at: { line: 4, hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`['a', '-', '-', 'b', '-', '-', 'c']`",
          check: { kind: "stdout", expected: "['a', '-', '-', 'b', '-', '-', 'c']\n" },
        },
        {
          question:
            "Is `w` ever less than `r` when a write happens? What does your answer guarantee?",
          answer:
            "No: `w` starts as many cells ahead as there are dashes, and only a dash closes the gap. So every write lands on a spare cell or on a cell already read.",
          check: { kind: "judged" },
        },
        {
          question:
            "Suppose `widen` worked from the front instead. What goes wrong on the first dash?",
          answer:
            'Doubling the dash at index 1 writes a dash into index 2 before "b" has been read, so "b" is lost.',
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "merge-front",
      type: "predict",
      title: "Merging from the front",
      subskills: ["merge-from-back"],
      prompt: [
        "`slots` holds sorted booking times followed by one spare cell for each late booking. `merge_into` is meant to merge the sorted late bookings into it, working from the front.",
        "Give the output without running the code.",
      ],
      program: py`
        def merge_into(a, b):
            n = len(a) - len(b)
            i = j = w = 0
            while j < len(b):
                if i < n and a[i] <= b[j]:
                    a[w] = a[i]
                    i += 1
                else:
                    a[w] = b[j]
                    j += 1
                w += 1

        slots = [2, 6, 9, None, None]
        merge_into(slots, [3, 7])
        print(slots)
      `,
      expected: { kind: "prints", stdout: "[2, 3, 3, 3, 7]\n" },
      explanation: [
        "Writing 3 at index 1 overwrites 6 before it has been read.",
        "From then on `a[i]` reads cells the merge has already written, so 3 is copied forward twice, and 6 and 9 are lost.",
        "From the back, each write lands on a spare cell or on a cell whose value has already been moved, so nothing unread is overwritten.",
      ],
    },
    {
      id: "two-ways-to-drop",
      type: "trace",
      title: "A new list against the same list",
      subskills: ["constant-space"],
      prompt: [
        "Both functions are meant to drop the zeros from the caller's list and return how many values are left.",
        "`del nums[w:]` cuts the list off at index `w`.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def drop_zeros(nums):
            nums = [x for x in nums if x != 0]
            return len(nums)

        def drop_zeros_in_place(nums):
            w = 0
            for x in nums:
                if x != 0:
                    nums[w] = x
                    w += 1
            del nums[w:]
            return w

        a = [4, 0, 7, 0]
        print(drop_zeros(a), a)
        b = [4, 0, 7, 0]
        print(drop_zeros_in_place(b), b)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`2 [4, 0, 7, 0]`, then `2 [4, 7]`.",
          check: { kind: "stdout", expected: "2 [4, 0, 7, 0]\n2 [4, 7]\n" },
        },
        {
          question: "Inside `drop_zeros`, after line 2, is `nums` the caller's list?",
          answer: "No. Line 2 builds a new list and rebinds the local name to it.",
          check: { kind: "value", expr: "nums is a", expected: "False", at: { line: 3 } },
        },
        {
          question: "Inside `drop_zeros_in_place`, just before the `del`, what is `nums`?",
          answer: "`[4, 7, 7, 0]`: the caller's list, with stale values past `w`.",
          check: {
            kind: "value",
            expr: "nums",
            expected: "[4, 7, 7, 0]",
            at: { line: 11 },
          },
        },
        {
          question:
            "How much extra memory does each function use, in Big-O, for a list of n values?",
          answer:
            "`drop_zeros` builds a second list of up to n values, O(n). `drop_zeros_in_place` keeps only `w` and `x`, whatever n is, and writes back into the list it was given: O(1).",
          check: { kind: "judged" },
        },
        {
          question: "Change line 2 so the caller's list is changed. Is it now O(1) extra space?",
          answer:
            "`nums[:] = [x for x in nums if x != 0]` changes the caller's list, but the comprehension still builds a second list first, so it is still O(n) extra.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "same-way-or-ends",
      type: "trigger",
      title: "Same direction or from both ends",
      subskills: ["read-write", "two-sequences"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A photo app keeps star ratings in a list. Strip out every rating below 3, in place, keeping the rest in order.",
          answer: "Read and write pointers",
          subconcept: "dsa.two-pointers.read-and-write-pointers",
          why: '"In place" filtering: a read pointer over every rating and a write pointer for the next kept one.',
        },
        {
          text: "A stock list must remove all occurrences of a retired product code and report how many codes remain.",
          answer: "Read and write pointers",
          subconcept: "dsa.two-pointers.read-and-write-pointers",
          why: '"Remove all occurrences": keep the others by writing them forward.',
        },
        {
          text: "A to-do app should move to the end every task marked done, keeping the order of the rest.",
          answer: "Read and write pointers",
          subconcept: "dsa.two-pointers.read-and-write-pointers",
          why: '"Move to the end": the kept tasks are written forward, and the done ones end up after the write pointer.',
        },
        {
          text: "A shared calendar must merge two sorted lists of meeting start times, one from each person, into a single timeline.",
          answer: "Read and write pointers",
          subconcept: "dsa.two-pointers.read-and-write-pointers",
          why: '"Merge two sorted": one pointer per list, always taking the smaller head.',
        },
        {
          text: "A music quiz asks whether a short tune is a subsequence of a longer one, note by note.",
          answer: "Read and write pointers",
          subconcept: "dsa.two-pointers.read-and-write-pointers",
          why: '"Is a subsequence of": one pointer per sequence, the short one moving only on a match.',
        },
        {
          text: "A video editor must reverse in place the list of frames in a clip.",
          answer: "Converging pointers",
          subconcept: "dsa.two-pointers.converging-pointers",
          why: '"Reverse in place" swaps the two ends and walks them towards each other, DSA-G3.1, even though it is also in place.',
        },
        {
          text: "A paint shop asks whether a strip of colour codes is a palindrome.",
          answer: "Converging pointers",
          subconcept: "dsa.two-pointers.converging-pointers",
          why: '"Palindrome" compares the two ends, DSA-G3.1.',
        },
        {
          text: "A treasure hunt hands out only the first clue, and each clue says where the next one is. Find the clue in the middle of the list.",
          answer: "Fast and slow pointers",
          subconcept: "dsa.linked-lists.fast-and-slow-pointers",
          why: '"Middle of the list" on linked clues: one pointer at twice the speed of the other, DSA-G4.3.',
        },
        {
          text: "A keyboard log needs the longest substring with no more than two different keys.",
          answer: "Variable-length sliding window",
          subconcept: "dsa.two-pointers-and-windows.variable-length-sliding-window",
          why: '"Longest substring with" a condition: both pointers move the same way, but they bound a window that grows and shrinks, DSA-D1.2.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "input", type: "sequence" }],
    programs: [
      {
        id: "keep-positive",
        code: py`
          def keep_positive(vals):
              w = 0
              for r in range(len(vals)):
                  if vals[r] > 0:
                      vals[w] = vals[r]
                      w += 1
              return w
        `,
        bind: [
          {
            type: "sequence",
            arrays: [
              {
                expr: "vals",
                pointers: [
                  { name: "r", expr: "loop_index(3)" },
                  { name: "w", expr: "w" },
                ],
                range: { from: "0", to: "w - 1 if w else None" },
              },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "vals = [4, -2, 0, 7, -5, 3]",
        program: "keep-positive",
        call: "keep_positive([4, -2, 0, 7, -5, 3])",
        lines: "all",
        steps: [
          { line: 2, caption: "Nothing is final yet: `w` is 0.", views: rw(A0, null, 0) },
          { line: 3, caption: "`r` reads 4.", views: rw(A0, 0, 0) },
          {
            line: 4,
            caption: "4 is positive, so it is kept.",
            result: { expr: "vals[r] > 0", value: true },
            views: rw(A0, 0, 0),
          },
          {
            line: 5,
            caption: "Copy 4 to index 0. It is already there.",
            views: rw(A0, 0, 0, [0]),
          },
          { line: 6, caption: "`w` moves to 1. Index 0 is final.", views: rw(A0, 0, 1) },
          { line: 3, caption: "`r` reads -2.", views: rw(A0, 1, 1) },
          {
            line: 4,
            caption: "-2 is dropped, so only `r` will move.",
            result: { expr: "vals[r] > 0", value: false },
            views: rw(A0, 1, 1),
          },
          { line: 3, caption: "`r` reads 0.", views: rw(A0, 2, 1) },
          {
            line: 4,
            caption: "0 is not positive, so it is dropped.",
            result: { expr: "vals[r] > 0", value: false },
            ask: {
              kind: "choice",
              prompt: "Does `w` move on this element?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "vals[r] > 0", expected: "False" },
            },
            views: rw(A0, 2, 1),
          },
          { line: 3, caption: "`r` reads 7.", views: rw(A0, 3, 1) },
          {
            line: 4,
            caption: "7 is kept.",
            result: { expr: "vals[r] > 0", value: true },
            views: rw(A0, 3, 1),
          },
          {
            line: 5,
            caption: "Copy 7 to index 1, over the -2 that was already read.",
            ask: {
              kind: "value",
              prompt: "Which index does 7 land on?",
              answer: "1",
              check: { expr: "w", expected: "1" },
            },
            views: rw(A1, 3, 1, [1]),
          },
          { line: 6, caption: "`w` moves to 2.", views: rw(A1, 3, 2) },
          { line: 3, caption: "`r` reads -5.", views: rw(A1, 4, 2) },
          {
            line: 4,
            caption: "-5 is dropped.",
            result: { expr: "vals[r] > 0", value: false },
            views: rw(A1, 4, 2),
          },
          { line: 3, caption: "`r` reads 3.", views: rw(A1, 5, 2) },
          {
            line: 4,
            caption: "3 is kept.",
            result: { expr: "vals[r] > 0", value: true },
            views: rw(A1, 5, 2),
          },
          { line: 5, caption: "Copy 3 to index 2.", views: rw(A2, 5, 2, [2]) },
          { line: 6, caption: "`w` moves to 3.", views: rw(A2, 5, 3) },
          { line: 3, caption: "`r` has read every element.", views: rw(A2, null, 3) },
          {
            line: 7,
            caption: "Return 3. Past index 2 are leftovers: a stale 7, -5 and 3.",
            returns: 3,
            views: rw(A2, null, 3),
          },
        ],
      },
      {
        id: "B",
        label: "vals = [-1, -3, 6]",
        program: "keep-positive",
        call: "keep_positive([-1, -3, 6])",
        lines: "all",
        steps: [
          { line: 2, caption: "Nothing is final yet: `w` is 0.", views: rw(B0, null, 0) },
          { line: 3, caption: "`r` reads -1.", views: rw(B0, 0, 0) },
          {
            line: 4,
            caption: "-1 is dropped.",
            result: { expr: "vals[r] > 0", value: false },
            views: rw(B0, 0, 0),
          },
          { line: 3, caption: "`r` reads -3.", views: rw(B0, 1, 0) },
          {
            line: 4,
            caption: "-3 is dropped. `r` is now two ahead of `w`.",
            result: { expr: "vals[r] > 0", value: false },
            views: rw(B0, 1, 0),
          },
          { line: 3, caption: "`r` reads 6.", views: rw(B0, 2, 0) },
          {
            line: 4,
            caption: "6 is kept.",
            result: { expr: "vals[r] > 0", value: true },
            views: rw(B0, 2, 0),
          },
          {
            line: 5,
            caption: "Copy 6 to index 0, over the -1.",
            ask: {
              kind: "value",
              prompt: "Which index does 6 land on?",
              answer: "0",
              check: { expr: "w", expected: "0" },
            },
            views: rw(B1, 2, 0, [0]),
          },
          { line: 6, caption: "`w` moves to 1.", views: rw(B1, 2, 1) },
          { line: 3, caption: "`r` has read every element.", views: rw(B1, null, 1) },
          {
            line: 7,
            caption: "Return 1. The list reads [6, -3, 6], and only index 0 counts.",
            returns: 1,
            views: rw(B1, null, 1),
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 26,
      title: "Remove Duplicates from Sorted Array",
      url: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/",
      difficulty: "easy",
      lists: ["TI"],
      reason: "One read pointer and one write pointer over the same array.",
    },
    {
      order: 2,
      number: 88,
      title: "Merge Sorted Array",
      url: "https://leetcode.com/problems/merge-sorted-array/",
      difficulty: "easy",
      lists: ["TI"],
      reason: "Two inputs and a write pointer that fills from the back.",
    },
  ],

  defence: [
    '"What is true of everything before your write pointer, at every step?"',
    '"Why is it safe to write into the same list you are reading from?"',
    '"What extra space do you use, and what would a second list cost?"',
    '"What is left in the array after the write pointer when you finish?"',
  ],
} satisfies SubconceptInput;
