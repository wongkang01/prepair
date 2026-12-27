// DSA-P3.4 Heaps and Top K: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.array-patterns.heap-basics",
  code: "DSA-P3.4",
  track: "dsa",
  tier: "platinum",
  subtier: 3,
  pattern: "Array Patterns",
  name: "Heaps and Top K",
  summary:
    "Keep values in a binary heap so the smallest is always at the front and each push or pop costs O(log n). Use `heapq`, negation for a max-heap, tuples for a key, and a heap held at size k for the k largest.",
  buildsOn: [
    "dsa.binary-trees.tree-traversals",
    "dsa.arrays.frequency-counting",
    "dsa.recursion.divide-and-conquer-sorting",
  ],
  followedBy: ["dsa.heaps.heap-scheduling-and-k-way-merge", "dsa.graphs.weighted-shortest-paths"],

  triggers: ["k-th largest", "top k", "k most frequent", "repeatedly take the largest"],

  primer: {
    body: [
      {
        kind: "text",
        text: "A binary heap is a list read as a tree: the children of index i sit at 2i + 1 and 2i + 2. In a min-heap every parent is no larger than its children, so the smallest value is at index 0. Nothing else is promised: `[1, 4, 2, 7, 5]` is a valid min-heap, and it is not sorted.",
      },
      {
        kind: "text",
        text: "`heapq` works on a plain list. `heappush` appends a value and lets it rise past larger parents; `heappop` takes the root, moves the last value to the top and lets it sink. `heapify` builds a heap in place. `heapq` only builds min-heaps: for a max-heap, push `-x` and negate what comes out.",
      },
      {
        kind: "text",
        text: "A value rises or sinks along one path between the root and a leaf, and a heap of n values is about log2 n levels deep. `heapify` is O(n).",
      },
      {
        kind: "text",
        text: "To keep the k largest values of a stream, hold at most k and throw out the weakest whenever the heap grows past k. Which kind of heap hands you the weakest at once is the heart of the pattern.",
      },
      {
        kind: "text",
        text: "A heap compares whole entries, so a tuple orders by its first item and falls back to the next on a tie. Put the key first, as in `(distance, city)`.",
      },
    ],
    links: [
      {
        title: "Heap Overview",
        url: "https://www.hellointerview.com/learn/code/heap/overview",
      },
      {
        title: "Python library: heapq",
        url: "https://docs.python.org/3/library/heapq.html",
      },
      {
        title: "Kth Largest Element in an Array",
        url: "https://www.hellointerview.com/learn/code/heap/kth-largest-element-in-an-array",
      },
      {
        title: "K Closest Points to Origin",
        url: "https://www.hellointerview.com/learn/code/heap/k-closest-points-to-origin",
      },
      {
        title: "Find K Closest Elements",
        url: "https://www.hellointerview.com/learn/code/heap/find-k-closest-elements",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "heap-property",
        title: "Heap property",
        statement: "State the heap property and what the root holds.",
        opening:
          '"In a min-heap stored as a list, which positions hold the children of position 13, which holds its parent, and what does the heap property promise about the value at 13?"',
        level4:
          '"The children of 13 are at 2 times 13 plus 1 and plus 2, so 27 and 28, and its parent is at (13 - 1) // 2, which is 6. The property: every parent is no larger than its children. So the value at 6 is at most the value at 13, which is at most the values at 27 and 28, and following parents up, the root at index 0 is the smallest of all. It says nothing about left against right, or about two cousins, so a heap is not sorted. That is why reading the minimum is O(1) but finding any other value is O(n). A sorted list would give every rank, but keeping it sorted costs O(n) per insert."',
        belowLevel4:
          "The player says the heap is sorted, or cannot find a parent or child by index arithmetic.",
      },
      {
        id: "heapq-ops",
        title: "heapq and negation",
        statement: "Use `heapq` to push, pop and heapify, and negate values to get a max-heap.",
        opening:
          '"Bids of 310, 275 and 340 arrive one at a time, and you always need the highest so far. Show what you push into `heapq`, what the root is after each push, and how you read the highest bid."',
        level4:
          '"`heapq` is a min-heap, so I push the negatives: -310, then -275, then -340. The root goes -310, -310, -340, and the highest bid is minus the root, 340. To take it out I pop and negate again. Each push and pop is O(log n), and reading the root is O(1). If I had all the bids at once, I would negate them in a list and call `heapify`, which is O(n) instead of n pushes. Forgetting to negate on the way out returns -340, which is the classic bug. For strings I cannot negate, so I would push a key that reverses the order, or use a sorted structure instead."',
        belowLevel4:
          "The player looks for a max-heap option in `heapq`, or negates on the way in but not on the way out.",
      },
      {
        id: "size-k",
        title: "A heap of size k",
        statement: "Keep a heap of size k and say why a min-heap gives the k largest.",
        opening:
          '"You must keep the 25 largest of 3 million readings as they stream past. Which kind of heap, what size, and what happens when a new reading arrives?"',
        level4:
          '"A min-heap of at most 25 readings. Its root is the smallest of the 25 I am keeping, the weakest, so it is the one to throw out. For each reading I push it, and if the heap now holds 26, I pop the root. A reading smaller than everything kept is popped straight back out. At the end the heap holds the 25 largest, and its root is the 25th largest. A max-heap would hand me the biggest reading as the one to evict, which keeps the 25 smallest instead. The cost is O(n log 25) time and O(25) space, and I never need all 3 million in memory. If fewer than 25 readings arrive, the heap simply holds them all."',
        belowLevel4:
          "The player reaches for a max-heap for the k largest, or keeps every reading and pops k times at the end.",
        followUps: [
          {
            when: "The player says a max-heap of size 25.",
            ask: '"When the 26th reading arrives, which value does your heap let you remove in O(log k), and is that the one you want to lose?"',
          },
        ],
      },
      {
        id: "tuples",
        title: "Tuples and counts",
        statement:
          "Push tuples so that the heap orders by the right key, and combine a count dictionary with a heap.",
        opening:
          '"Log lines have a severity and a timestamp. Serve them highest severity first and, on equal severity, earliest first. Then report the 3 IP addresses that sent the most requests. What do you push in each case?"',
        level4:
          '"For the log lines I push `(-severity, timestamp, line)`: the negated severity puts the highest first, the timestamp breaks ties earliest first, and the line comes last so it is only ever compared if both tie, which the timestamp prevents. For the IPs I first count requests per address with a dictionary in O(n), then push `(count, ip)` into a min-heap of size 3, popping when it grows past 3. That is O(n + m log 3) for m distinct addresses. If the payload were a dictionary and two keys tied, the push would raise `TypeError`, so a counter or a timestamp as tie-breaker matters."',
        belowLevel4:
          "The player puts the payload first in the tuple, or tries to keep counts inside the heap instead of a dictionary.",
      },
      {
        id: "cost",
        title: "log n per operation",
        statement:
          "Give the cost of push and pop as O(log n), and compare O(n log k) with sorting.",
        opening:
          '"You need the 50 largest of 2,000,000 values. Compare a heap of size 50 with sorting everything, in Big-O and in rough step counts."',
        level4:
          '"Each push or pop moves one value along one path, and a heap of k values is about log2 k levels deep, so each is O(log k). Scanning n values with a heap of 50 is O(n log k): 2,000,000 times log2 50, about 5.6, so roughly 11 million steps, with 50 values of extra memory. Sorting is O(n log n): 2,000,000 times log2 2,000,000, about 21, so roughly 42 million steps, and it needs every value at once. When k is close to n the two meet, and then sorting is simpler. `heapify` on all n and k pops is O(n + k log n), which is also good when the data is already in memory."',
        belowLevel4:
          "The player says a heap is O(1) or O(n) per operation, or cannot say why O(n log k) beats O(n log n).",
      },
    ],
  },

  drills: [
    {
      id: "heapq-pushes",
      type: "trace",
      title: "Five pushes and a pop",
      subskills: ["heapq-ops", "heap-property"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        import heapq

        heap = []
        for x in [8, 3, 6, 1, 9]:
            heapq.heappush(heap, x)
        smallest = heapq.heappop(heap)
        print(smallest, heap)
      `,
      checkpoints: [
        {
          question: "What is `heap` after each push?",
          answer: "`[8]`, `[3, 8]`, `[3, 8, 6]`, `[1, 3, 6, 8]`, then `[1, 3, 6, 8, 9]`.",
          check: {
            kind: "value",
            expr: "heap[:]",
            expected: "[[8], [3, 8], [3, 8, 6], [1, 3, 6, 8], [1, 3, 6, 8, 9]]",
            at: { line: 5, moment: "after", hit: "all" },
          },
        },
        {
          question: "When 1 is pushed, which values does it pass on its way to the root?",
          answer: "It starts at index 3, below 8, swaps with 8, then with 3 at index 0.",
          check: { kind: "judged" },
        },
        {
          question: "Is `[1, 3, 6, 8, 9]` a sorted list by chance or by rule?",
          answer:
            "By chance. The heap only promises each parent is no larger than its children; `[3, 8, 6]` two pushes earlier was a heap and not sorted.",
          check: { kind: "judged" },
        },
        {
          question: "What is printed?",
          answer: "`1 [3, 8, 6, 9]`",
          check: { kind: "stdout", expected: "1 [3, 8, 6, 9]\n" },
        },
        {
          question:
            "After the pop, which value moved to the root first, and at which index did it end up? Give the value, then the index.",
          answer:
            "9, the last value, moved to index 0 and sank below 3 and then below 8, ending at index 3.",
          check: {
            kind: "value",
            expr: "(9, heap.index(9))",
            expected: "(9, 3)",
            at: { line: 7 },
          },
        },
      ],
    },
    {
      id: "root-after",
      type: "predict",
      title: "The root after a sequence of operations",
      subskills: ["heapq-ops"],
      prompt: ["Give the output without running the code."],
      program: py`
        import heapq

        h = [7, 2, 9, 4]
        heapq.heapify(h)
        print(h[0])
        heapq.heappush(h, 1)
        heapq.heappop(h)
        heapq.heappop(h)
        print(h[0])
        m = []
        for x in [7, 2, 9, 4]:
            heapq.heappush(m, -x)
        print(-m[0])
        print(heapq.heappop(m))
      `,
      expected: { kind: "prints", stdout: "2\n4\n9\n-9\n" },
      explanation: [
        "`heapify` puts the smallest value, 2, at the root. Pushing 1 and popping twice removes 1 and then 2, so 4 is the root.",
        "`m` holds the negatives, so its root is -9 and `-m[0]` is the largest value, 9. The last line pops -9 and prints it without negating it back.",
      ],
      followUps: [
        {
          question: "Change line 14 so that it prints the largest value it removes.",
          line: 14,
          replacement: "print(-heapq.heappop(m))",
          expected: { kind: "prints", stdout: "2\n4\n9\n9\n" },
        },
      ],
    },
    {
      id: "sift-up-by-hand",
      type: "trace",
      title: "Sifting up by index",
      subskills: ["heap-property"],
      prompt: [
        "`push` is a hand-written version of `heappush`. `(i - 1) // 2` is the parent of index i.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def push(heap, x):
            heap.append(x)
            i = len(heap) - 1
            while i > 0 and heap[(i - 1) // 2] > heap[i]:
                p = (i - 1) // 2
                heap[i], heap[p] = heap[p], heap[i]
                i = p

        heap = [2, 5, 4, 9, 6, 8]
        push(heap, 3)
        print(heap)
        push(heap, 1)
        print(heap)
      `,
      checkpoints: [
        {
          question: "When 3 is pushed, which indices does it pass through, in order?",
          answer: "6, then 2, where it stops because its parent, 2, is smaller.",
          check: {
            kind: "value",
            expr: "i",
            expected: "[6, 2]",
            at: { line: 4, when: "x == 3", hit: "all" },
          },
        },
        {
          question: "How many swaps does pushing 3 make?",
          answer: "One, with 4.",
          check: { kind: "runs", line: 6, when: "x == 3", expected: 1 },
        },
        {
          question: "When 1 is pushed, which indices does it pass through?",
          answer: "7, 3, 1 and 0: its parents 9, 5 and 2 are all larger.",
          check: {
            kind: "value",
            expr: "i",
            expected: "[7, 3, 1, 0]",
            at: { line: 4, when: "x == 1", hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`[2, 5, 3, 9, 6, 8, 4]`, then `[1, 2, 3, 5, 6, 8, 4, 9]`.",
          check: { kind: "stdout", expected: "[2, 5, 3, 9, 6, 8, 4]\n[1, 2, 3, 5, 6, 8, 4, 9]\n" },
        },
        {
          question: "Which values are the children of index 1 in the final heap?",
          answer:
            "Indices 3 and 4 hold 5 and 6. The heap property only compares a parent with its children, never one child with the other.",
          check: {
            kind: "value",
            expr: "(heap[3], heap[4])",
            expected: "(5, 6)",
            accept: ["(6, 5)"],
          },
        },
      ],
    },
    {
      id: "worst-case-pushes",
      type: "trace",
      title: "Swaps for fifteen pushes",
      subskills: ["cost"],
      prompt: [
        "`push` is a hand-written `heappush`. Each run of line 6 is one swap.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def push(heap, x):
            heap.append(x)
            i = len(heap) - 1
            while i > 0 and heap[(i - 1) // 2] > heap[i]:
                p = (i - 1) // 2
                heap[i], heap[p] = heap[p], heap[i]
                i = p

        down = []
        for v in range(15, 0, -1):
            push(down, v)
        up = []
        for v in range(1, 16):
            push(up, v)
        print(down[0], up[0], len(down))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`1 1 15`",
          check: { kind: "stdout", expected: "1 1 15\n" },
        },
        {
          question: "How many swaps happen while filling `up`?",
          answer: "None: each new value is larger than its parent, so it stays where it lands.",
          check: { kind: "runs", line: 6, when: "heap is not down", expected: 0 },
        },
        {
          question: "How many swaps does the last push into `down`, the value 1, make?",
          answer: "3: from index 14 to 6, 2 and 0.",
          check: { kind: "runs", line: 6, when: "heap is down and x == 1", expected: 3 },
        },
        {
          question: "How many swaps happen while filling `down`?",
          answer:
            "34: each new value is the smallest so far and climbs to the root. The values at indices 1 and 2 climb once, 3 to 6 twice, and 7 to 14 three times: 2 + 8 + 24.",
          check: { kind: "runs", line: 6, when: "heap is down", expected: 34 },
        },
        {
          question:
            "A heap holds a million values. At most how many swaps can one push make, and why?",
          answer:
            "About 20: a value climbs at most one level per swap, and a heap of n values has about log2 n levels. So a push is O(log n), and a pop, which sinks one value, is too.",
          check: { kind: "judged" },
        },
        {
          question:
            "You keep the 15 largest of n values with a heap held at 15. What is the total cost, against sorting all n?",
          answer:
            "Each value costs at most a push and a pop on a heap of 15, O(log 15), so the scan is O(n log k). Sorting is O(n log n), which is worse whenever k is much smaller than n.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "wrong-heap-kind",
      type: "predict",
      title: "Keeping three scores with a max-heap",
      subskills: ["size-k"],
      prompt: [
        "The program is meant to keep the three highest scores. It pushes negated scores, so `keep` acts as a max-heap. `abs(x)` drops the minus sign.",
        "Give the output without running the code.",
      ],
      program: py`
        import heapq

        scores = [41, 77, 12, 95, 63, 30, 88]
        keep = []
        for s in scores:
            heapq.heappush(keep, -s)
            if len(keep) > 3:
                heapq.heappop(keep)
        print(sorted(abs(x) for x in keep))
      `,
      expected: { kind: "prints", stdout: "[12, 30, 41]\n" },
      explanation: [
        "In a max-heap the root is the largest score kept, so every pop throws out the best score so far. What survives is the three lowest.",
        "To keep the k largest, the value to throw out is the weakest one kept, which is the root of a min-heap.",
      ],
      followUps: [
        {
          question: "Change line 6 so that the program keeps the three highest scores.",
          line: 6,
          replacement: "heapq.heappush(keep, s)",
          expected: { kind: "prints", stdout: "[77, 88, 95]\n" },
        },
      ],
    },
    {
      id: "top-readings",
      type: "implement",
      title: "top_readings(readings, k)",
      subskills: ["size-k", "heapq-ops", "cost"],
      prompt: [
        "A sensor streams readings too many to hold in memory. Write `top_readings(readings, k)`, which returns the k highest readings, highest first, or all of them if there are fewer than k. Repeated readings count separately. `k` may be 0, which gives an empty list.",
        "`readings` may be an iterator. Keep at most k readings in a heap while you scan, for O(n log k) time and O(k) space. Do not use `sorted`, `sort`, `nlargest` or `nsmallest`.",
      ],
      starter: py`
        import heapq

        def top_readings(readings, k):
            pass
      `,
      forbidden: ["sorted", "sort", "nlargest", "nsmallest"],
      tests: [
        { call: "top_readings(iter([5, 1, 9, 3, 7]), 2)", expected: "[9, 7]" },
        { call: "top_readings(iter([4, 4, 2]), 2)", expected: "[4, 4]" },
        { call: "top_readings(iter([6]), 3)", expected: "[6]" },
        { call: "top_readings(iter([-3, -8, -1]), 1)", expected: "[-1]" },
        { call: "top_readings(iter([]), 2)", expected: "[]" },
        { call: "top_readings(iter([3, 1]), 0)", expected: "[]" },
        { call: "top_readings(iter([2, 8, 5, 8, 1, 9]), 3)", expected: "[9, 8, 8]" },
      ],
      reference: py`
        import heapq

        def top_readings(readings, k):
            heap = []
            for r in readings:
                heapq.heappush(heap, r)
                if len(heap) > k:
                    heapq.heappop(heap)
            out = []
            while heap:
                out.append(heapq.heappop(heap))
            out.reverse()
            return out
      `,
      alsoAccepted: [
        py`
          import heapq

          def top_readings(readings, k):
              if k == 0:
                  return []
              heap = []
              for r in readings:
                  if len(heap) < k:
                      heapq.heappush(heap, r)
                  elif r > heap[0]:
                      heapq.heapreplace(heap, r)
              out = []
              while heap:
                  out.append(heapq.heappop(heap))
              return out[::-1]
        `,
      ],
      wrong: [
        {
          why: "Uses a max-heap of negated readings, so each pop throws out the highest reading and the k lowest survive.",
          code: py`
            import heapq

            def top_readings(readings, k):
                heap = []
                for r in readings:
                    heapq.heappush(heap, -r)
                    if len(heap) > k:
                        heapq.heappop(heap)
                out = []
                while heap:
                    out.append(-heapq.heappop(heap))
                return out
          `,
        },
        {
          why: "Pops as soon as the heap holds k, so it keeps only k - 1 readings.",
          code: py`
            import heapq

            def top_readings(readings, k):
                heap = []
                for r in readings:
                    heapq.heappush(heap, r)
                    if len(heap) >= k:
                        heapq.heappop(heap)
                out = []
                while heap:
                    out.append(heapq.heappop(heap))
                out.reverse()
                return out
          `,
        },
        {
          why: "Returns the heap list as it is, which is in heap order, not highest first.",
          code: py`
            import heapq

            def top_readings(readings, k):
                heap = []
                for r in readings:
                    heapq.heappush(heap, r)
                    if len(heap) > k:
                        heapq.heappop(heap)
                return heap
          `,
        },
      ],
    },
    {
      id: "tuple-ties",
      type: "predict",
      title: "Tuples that tie",
      subskills: ["tuples"],
      prompt: [
        "Tuples compare item by item: the first items decide, and the second items are compared only on a tie.",
        "Give the output without running the code.",
      ],
      program: py`
        import heapq

        jobs = []
        heapq.heappush(jobs, (2, "print"))
        heapq.heappush(jobs, (1, "email"))
        heapq.heappush(jobs, (2, "backup"))
        print(heapq.heappop(jobs))
        print(heapq.heappop(jobs))
        tasks = []
        heapq.heappush(tasks, (3, {"name": "scan"}))
        heapq.heappush(tasks, (3, {"name": "sync"}))
        print(len(tasks))
      `,
      expected: {
        kind: "raises",
        exception: "TypeError",
        stdout: "(1, 'email')\n(2, 'backup')\n",
      },
      explanation: [
        '`(1, "email")` has the smallest first item. The two jobs with priority 2 tie, so their names decide, and "backup" comes before "print".',
        "The second push into `tasks` compares the new tuple with its parent. The priorities tie, so Python compares the two dictionaries, which have no order, and raises `TypeError`. A tie-breaker that can always be compared, such as a counter, belongs between the key and the payload.",
      ],
      followUps: [
        {
          question: "Change line 11 to push the second task with priority 4. What is printed now?",
          line: 11,
          replacement: 'heapq.heappush(tasks, (4, {"name": "sync"}))',
          expected: { kind: "prints", stdout: "(1, 'email')\n(2, 'backup')\n2\n" },
        },
      ],
    },
    {
      id: "quietest-callers",
      type: "trace",
      title: "Count first, then a heap of negated totals",
      subskills: ["tuples", "size-k"],
      prompt: [
        "A phone system logs each call as `(caller, minutes)`. A cheaper plan goes to the quietest callers: `quietest_callers(calls, k)` returns the k callers with the fewest minutes in total, fewest first.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        import heapq

        def quietest_callers(calls, k):
            minutes = {}
            for name, m in calls:
                minutes[name] = minutes.get(name, 0) + m
            heap = []
            for name, total in minutes.items():
                heapq.heappush(heap, (-total, name))
                if len(heap) > k:
                    heapq.heappop(heap)
            return [name for neg, name in sorted(heap, reverse=True)]

        calls = [("ivy", 12), ("raj", 5), ("ivy", 3), ("tom", 9), ("raj", 14), ("ana", 7)]
        print(quietest_callers(calls, 2))
      `,
      checkpoints: [
        {
          question: "What is `minutes` once the first loop has finished?",
          answer: '`{"ivy": 15, "raj": 19, "tom": 9, "ana": 7}`',
          check: {
            kind: "value",
            expr: "minutes",
            expected: '{"ivy": 15, "raj": 19, "tom": 9, "ana": 7}',
            at: { line: 7 },
          },
        },
        {
          question: "Which entries are popped on line 11, in order?",
          answer:
            '`(-19, "raj")`, then `(-15, "ivy")`: each is the smallest entry when the heap grows to 3, which is the caller with the most minutes.',
          check: {
            kind: "value",
            expr: "heap[0]",
            expected: '[(-19, "raj"), (-15, "ivy")]',
            at: { line: 11, hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`['ana', 'tom']`",
          check: { kind: "stdout", expected: "['ana', 'tom']\n" },
        },
        {
          question: "Why is the total negated, and why does it come first in the tuple on line 9?",
          answer:
            "`heapq` always pops its smallest entry, and the first item decides. Negated, the smallest entry is the caller with the most minutes, the one to throw out when keeping the quietest k. With the name first, the heap would order by name and keep raj and tom whatever their minutes.",
          check: { kind: "judged" },
        },
        {
          question: "Why is the dictionary built before any pushing starts?",
          answer:
            "A caller's total is only known once every call is counted. Pushing during the first loop would put several partial totals for the same caller into the heap.",
          check: { kind: "judged" },
        },
        {
          question: "For n calls from m different callers, what is the cost?",
          answer:
            "O(n) to build the totals, then O(m log k) for the heap, O(k log k) for the last sort, and O(m + k) extra space.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "serve-order",
      type: "implement",
      title: "serve_order(jobs)",
      subskills: ["tuples", "heapq-ops"],
      prompt: [
        "A repair shop logs jobs as `(name, urgency)` pairs in arrival order. Write `serve_order(jobs)`, which returns the job names in the order they are served: highest urgency first, and on equal urgency, the earlier arrival first.",
        "Use `heapq` to repeatedly take the most urgent job. Do not use `sorted` or `sort`.",
      ],
      starter: py`
        import heapq

        def serve_order(jobs):
            pass
      `,
      forbidden: ["sorted", "sort"],
      tests: [
        {
          call: 'serve_order([("ann", 2), ("bo", 5), ("cy", 2), ("di", 5)])',
          expected: '["bo", "di", "ann", "cy"]',
        },
        { call: 'serve_order([("zed", 1), ("amy", 1)])', expected: '["zed", "amy"]' },
        { call: "serve_order([])", expected: "[]" },
        { call: 'serve_order([("x", 3)])', expected: '["x"]' },
        { call: 'serve_order([("p", 1), ("q", 9), ("r", 4)])', expected: '["q", "r", "p"]' },
      ],
      reference: py`
        import heapq

        def serve_order(jobs):
            heap = []
            for arrival, job in enumerate(jobs):
                name, urgency = job
                heapq.heappush(heap, (-urgency, arrival, name))
            out = []
            while heap:
                out.append(heapq.heappop(heap)[2])
            return out
      `,
      alsoAccepted: [
        py`
          import heapq

          def serve_order(jobs):
              heap = [(-u, i, name) for i, (name, u) in enumerate(jobs)]
              heapq.heapify(heap)
              return [heapq.heappop(heap)[2] for _ in range(len(heap))]
        `,
      ],
      wrong: [
        {
          why: "Breaks ties by name instead of by arrival, so on equal urgency the names come out in alphabetical order.",
          code: py`
            import heapq

            def serve_order(jobs):
                heap = []
                for name, urgency in jobs:
                    heapq.heappush(heap, (-urgency, name))
                out = []
                while heap:
                    out.append(heapq.heappop(heap)[1])
                return out
          `,
        },
        {
          why: "Forgets to negate the urgency, so the least urgent job is served first.",
          code: py`
            import heapq

            def serve_order(jobs):
                heap = []
                for arrival, job in enumerate(jobs):
                    name, urgency = job
                    heapq.heappush(heap, (urgency, arrival, name))
                out = []
                while heap:
                    out.append(heapq.heappop(heap)[2])
                return out
          `,
        },
        {
          why: "Negates the arrival as well, so on equal urgency the later arrival is served first.",
          code: py`
            import heapq

            def serve_order(jobs):
                heap = []
                for arrival, job in enumerate(jobs):
                    name, urgency = job
                    heapq.heappush(heap, (-urgency, -arrival, name))
                out = []
                while heap:
                    out.append(heapq.heappop(heap)[2])
                return out
          `,
        },
      ],
    },
    {
      id: "top-anything",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["size-k", "cost"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A delivery app needs the k-th largest distance from the depot among today's drop-offs, given as map points.",
          answer: "Heaps and top k",
          subconcept: "dsa.array-patterns.heap-basics",
          why: '"K-th largest": a min-heap held at size k has the answer at its root, O(n log k).',
        },
        {
          text: "From a race weekend of thousands of laps, show the top 10 fastest lap times.",
          answer: "Heaps and top k",
          subconcept: "dsa.array-patterns.heap-basics",
          why: '"Top 10" fastest means the 10 smallest times: a max-heap of size 10, through negation, evicts the slowest kept.',
        },
        {
          text: "A search box suggests the k most frequent queries typed in the last hour, from a log of millions.",
          answer: "Heaps and top k",
          subconcept: "dsa.array-patterns.heap-basics",
          why: '"K most frequent": count with a dictionary first, then a heap of `(count, query)` held at size k.',
        },
        {
          text: "A print shop always runs the largest waiting job next, while new jobs keep arriving.",
          answer: "Heaps and top k",
          accept: ["Heap scheduling and k-way merge"],
          subconcept: "dsa.array-patterns.heap-basics",
          why: '"Always runs the largest waiting job next" while "new jobs keep arriving": a max-heap, O(log n) per arrival and per job.',
        },
        {
          text: "From a week of library loans, report the single most common book title.",
          answer: "Frequency counting",
          subconcept: "dsa.arrays.frequency-counting",
          why: '"Most common", just one: a count dictionary and one pass over it, DSA-G2.2. A heap adds nothing when k is 1.',
        },
        {
          text: "Report the largest reading of the day from a meter.",
          answer: "Single-pass greedy",
          subconcept: "dsa.array-patterns.single-pass-greedy",
          why: '"Largest", one value: a running maximum, DSA-P3.3, O(1) space and no heap.',
        },
        {
          text: "Arrange every player on the leaderboard in order of score, not just the leaders.",
          answer: "Built-in sort",
          subconcept: "dsa.searching-and-sorting.elementary-sorting",
          why: '"Arrange every player" in "order of score": k is n, so one call to `sorted`, O(n log n), is simpler than popping a heap n times, DSA-G1.3.',
        },
        {
          text: "Each of k servers writes a sorted list of timestamps. Merge k sorted lists into one sorted list.",
          answer: "Heap scheduling and k-way merge",
          subconcept: "dsa.heaps.heap-scheduling-and-k-way-merge",
          why: '"Merge k sorted" uses a heap of the k list heads, pushing the next item from the same list after each pop, DSA-M7.1.',
        },
        {
          text: "Jobs arrive over time; give each one to the machine that is earliest available.",
          answer: "Heap scheduling and k-way merge",
          subconcept: "dsa.heaps.heap-scheduling-and-k-way-merge",
          why: '"Earliest available" is a scheduler simulation: a heap of machines keyed by the time they become free, DSA-M7.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "tree", type: "tree" },
      { id: "array", type: "sequence" },
    ],
    programs: [
      {
        id: "sift",
        code: py`
          def push(heap, x):
              heap.append(x)
              i = len(heap) - 1
              while i > 0 and heap[(i - 1) // 2] > heap[i]:
                  p = (i - 1) // 2
                  heap[i], heap[p] = heap[p], heap[i]
                  i = p

          def pop(heap):
              top = heap[0]
              last = heap.pop()
              if heap:
                  heap[0] = last
                  i = 0
                  while 2 * i + 1 < len(heap):
                      c = 2 * i + 1
                      if c + 1 < len(heap) and heap[c + 1] < heap[c]:
                          c += 1
                      if heap[i] <= heap[c]:
                          break
                      heap[i], heap[c] = heap[c], heap[i]
                      i = c
              return top

          def demo(values, pops):
              heap = []
              for v in values:
                  push(heap, v)
              for _ in range(pops):
                  pop(heap)
              return heap
        `,
        bind: [
          { type: "tree", shape: "heap", expr: "heap" },
          {
            type: "sequence",
            arrays: [{ expr: "heap", pointers: [{ name: "i", expr: "i" }] }],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "push 7, 4, 9, 2, 5, then pop once",
        program: "sift",
        call: "demo([7, 4, 9, 2, 5], 1)",
        lines: "selected",
        steps: [
          {
            line: 2,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 2,
              },
            ],
            caption: "Push 7: it becomes the root.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 7,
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
                    name: "heap",
                    cells: [7],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 2,
              },
            ],
            caption: "Push 4: append it at index 1, the left child of 7.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 7,
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: 4,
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
                    name: "heap",
                    cells: [7, 4],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 6,
              },
            ],
            caption: "4 is smaller than its parent 7, so they swap and 4 becomes the root.",
            ask: {
              kind: "value",
              prompt: "Which value is at the root after this step?",
              answer: "4",
              check: {
                expr: "heap[0]",
                expected: "4",
              },
            },
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 4,
                    children: ["h1"],
                    mark: "active",
                  },
                  {
                    id: "h1",
                    value: 7,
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
                    name: "heap",
                    cells: [4, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 2,
              },
            ],
            caption: "Push 9 at index 2. Its parent, 4, is smaller, so 9 stays.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 4,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 7,
                    children: [],
                  },
                  {
                    id: "h2",
                    value: 9,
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
                    name: "heap",
                    cells: [4, 7, 9],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 2,
              },
            ],
            caption: "Push 2 at index 3, below 7.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 4,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 7,
                    children: ["h3"],
                  },
                  {
                    id: "h2",
                    value: 9,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 2,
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
                    name: "heap",
                    cells: [4, 7, 9, 2],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 6,
              },
            ],
            caption: "2 is smaller than 7: swap 2 up to index 1.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 4,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 2,
                    children: ["h3"],
                    mark: "active",
                  },
                  {
                    id: "h2",
                    value: 9,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 7,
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
                    name: "heap",
                    cells: [4, 2, 9, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 3,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 6,
              },
            ],
            caption: "2 is smaller than 4: swap 2 up to the root.",
            ask: {
              kind: "choice",
              prompt: "Where is 2 after this swap?",
              options: ["index 0", "index 1", "index 3"],
              answer: "index 0",
              check: {
                expr: "heap[0]",
                expected: "2",
              },
            },
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 2,
                    children: ["h1", "h2"],
                    mark: "active",
                  },
                  {
                    id: "h1",
                    value: 4,
                    children: ["h3"],
                    mark: "active",
                  },
                  {
                    id: "h2",
                    value: 9,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 7,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [2, 4, 9, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 2,
              },
            ],
            caption: "Push 5 at index 4. Its parent, 4, is smaller, so the push is done.",
            ask: {
              kind: "choice",
              prompt: "Will 5 swap with its parent?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "heap[(len(heap) - 2) // 2] > heap[-1]",
                expected: "False",
              },
            },
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 2,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 4,
                    children: ["h3", "h4"],
                  },
                  {
                    id: "h2",
                    value: 9,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 7,
                    children: [],
                  },
                  {
                    id: "h4",
                    value: 5,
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
                    name: "heap",
                    cells: [2, 4, 9, 7, 5],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "pop",
                line: 11,
              },
            ],
            caption: "Pop: the root 2 is saved, and the last value, 5, comes off the end.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 2,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 4,
                    children: ["h3"],
                  },
                  {
                    id: "h2",
                    value: 9,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 7,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [2, 4, 9, 7],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "pop",
                line: 13,
              },
            ],
            caption: "Move 5 into the root's place.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 5,
                    children: ["h1", "h2"],
                    mark: "active",
                  },
                  {
                    id: "h1",
                    value: 4,
                    children: ["h3"],
                  },
                  {
                    id: "h2",
                    value: 9,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 7,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [5, 4, 9, 7],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 21,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "pop",
                line: 21,
              },
            ],
            caption: "The smaller child of 5 is 4, and 5 is larger, so they swap.",
            ask: {
              kind: "value",
              prompt: "Which value is at the root after this swap?",
              answer: "4",
              check: {
                expr: "heap[0]",
                expected: "4",
              },
            },
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 4,
                    children: ["h1", "h2"],
                    mark: "active",
                  },
                  {
                    id: "h1",
                    value: 5,
                    children: ["h3"],
                    mark: "active",
                  },
                  {
                    id: "h2",
                    value: 9,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 7,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [4, 5, 9, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 23,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "pop",
                line: 23,
              },
            ],
            caption: "5 is not larger than its only child, 7, so it stops. The pop returns 2.",
            returns: 2,
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 4,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 5,
                    children: ["h3"],
                  },
                  {
                    id: "h2",
                    value: 9,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 7,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [4, 5, 9, 7],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 31,
            caption: "After one pop, 4 is at the root.",
            returns: [4, 5, 9, 7],
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 4,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 5,
                    children: ["h3"],
                  },
                  {
                    id: "h2",
                    value: 9,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 7,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [4, 5, 9, 7],
                    pointers: [
                      {
                        name: "i",
                        index: null,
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
        label: "push 6, 8, 3, 10, 1, 5, then pop twice",
        program: "sift",
        call: "demo([6, 8, 3, 10, 1, 5], 2)",
        lines: "selected",
        steps: [
          {
            line: 2,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 2,
              },
            ],
            caption: "Push 6: it becomes the root.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 6,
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
                    name: "heap",
                    cells: [6],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 2,
              },
            ],
            caption: "Push 8 at index 1. Its parent, 6, is smaller, so 8 stays.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 6,
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: 8,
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
                    name: "heap",
                    cells: [6, 8],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 2,
              },
            ],
            caption: "Push 3 at index 2, below 6.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 6,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 8,
                    children: [],
                  },
                  {
                    id: "h2",
                    value: 3,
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
                    name: "heap",
                    cells: [6, 8, 3],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 6,
              },
            ],
            caption: "3 is smaller than 6: swap 3 up to the root.",
            ask: {
              kind: "value",
              prompt: "Which value is at the root after this step?",
              answer: "3",
              check: {
                expr: "heap[0]",
                expected: "3",
              },
            },
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 3,
                    children: ["h1", "h2"],
                    mark: "active",
                  },
                  {
                    id: "h1",
                    value: 8,
                    children: [],
                  },
                  {
                    id: "h2",
                    value: 6,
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
                    name: "heap",
                    cells: [3, 8, 6],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 2,
              },
            ],
            caption: "Push 10 at index 3, below 8. It stays.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 3,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 8,
                    children: ["h3"],
                  },
                  {
                    id: "h2",
                    value: 6,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 10,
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
                    name: "heap",
                    cells: [3, 8, 6, 10],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 2,
              },
            ],
            caption: "Push 1 at index 4, below 8.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 3,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 8,
                    children: ["h3", "h4"],
                  },
                  {
                    id: "h2",
                    value: 6,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                  {
                    id: "h4",
                    value: 1,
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
                    name: "heap",
                    cells: [3, 8, 6, 10, 1],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 6,
              },
            ],
            caption: "1 is smaller than 8: swap 1 up to index 1.",
            ask: {
              kind: "choice",
              prompt: "Has 1 reached the root after this swap?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "heap[0] == 1",
                expected: "False",
              },
            },
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 3,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 1,
                    children: ["h3", "h4"],
                    mark: "active",
                  },
                  {
                    id: "h2",
                    value: 6,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                  {
                    id: "h4",
                    value: 8,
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
                    name: "heap",
                    cells: [3, 1, 6, 10, 8],
                    pointers: [
                      {
                        name: "i",
                        index: 4,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 6,
              },
            ],
            caption: "1 is smaller than 3: swap 1 up to the root.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 1,
                    children: ["h1", "h2"],
                    mark: "active",
                  },
                  {
                    id: "h1",
                    value: 3,
                    children: ["h3", "h4"],
                    mark: "active",
                  },
                  {
                    id: "h2",
                    value: 6,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                  {
                    id: "h4",
                    value: 8,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [1, 3, 6, 10, 8],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 2,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 2,
              },
            ],
            caption: "Push 5 at index 5, below 6.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 1,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 3,
                    children: ["h3", "h4"],
                  },
                  {
                    id: "h2",
                    value: 6,
                    children: ["h5"],
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                  {
                    id: "h4",
                    value: 8,
                    children: [],
                  },
                  {
                    id: "h5",
                    value: 5,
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
                    name: "heap",
                    cells: [1, 3, 6, 10, 8, 5],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "demo",
                line: 28,
              },
              {
                function: "push",
                line: 6,
              },
            ],
            caption:
              "5 is smaller than 6: swap 5 up to index 2. Its new parent, 1, is smaller, so it stops.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 1,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 3,
                    children: ["h3", "h4"],
                  },
                  {
                    id: "h2",
                    value: 5,
                    children: ["h5"],
                    mark: "active",
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                  {
                    id: "h4",
                    value: 8,
                    children: [],
                  },
                  {
                    id: "h5",
                    value: 6,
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
                    name: "heap",
                    cells: [1, 3, 5, 10, 8, 6],
                    pointers: [
                      {
                        name: "i",
                        index: 5,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "pop",
                line: 11,
              },
            ],
            caption: "Pop: the root 1 is saved, and the last value, 6, comes off the end.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 1,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 3,
                    children: ["h3", "h4"],
                  },
                  {
                    id: "h2",
                    value: 5,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                  {
                    id: "h4",
                    value: 8,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [1, 3, 5, 10, 8],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "pop",
                line: 13,
              },
            ],
            caption: "Move 6 into the root's place.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 6,
                    children: ["h1", "h2"],
                    mark: "active",
                  },
                  {
                    id: "h1",
                    value: 3,
                    children: ["h3", "h4"],
                  },
                  {
                    id: "h2",
                    value: 5,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                  {
                    id: "h4",
                    value: 8,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [6, 3, 5, 10, 8],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 21,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "pop",
                line: 21,
              },
            ],
            caption: "The smaller child of 6 is 3, and 6 is larger, so they swap.",
            ask: {
              kind: "value",
              prompt: "Which value does 6 swap with?",
              answer: "3",
              check: {
                expr: "heap[0]",
                expected: "3",
              },
            },
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 3,
                    children: ["h1", "h2"],
                    mark: "active",
                  },
                  {
                    id: "h1",
                    value: 6,
                    children: ["h3", "h4"],
                    mark: "active",
                  },
                  {
                    id: "h2",
                    value: 5,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                  {
                    id: "h4",
                    value: 8,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [3, 6, 5, 10, 8],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 23,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "pop",
                line: 23,
              },
            ],
            caption: "6 is not larger than its children, 10 and 8, so it stops. The pop returns 1.",
            returns: 1,
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 3,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 6,
                    children: ["h3", "h4"],
                  },
                  {
                    id: "h2",
                    value: 5,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                  {
                    id: "h4",
                    value: 8,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [3, 6, 5, 10, 8],
                    pointers: [
                      {
                        name: "i",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "pop",
                line: 11,
              },
            ],
            caption: "Pop again: the root 3 is saved, and the last value, 8, comes off the end.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 3,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 6,
                    children: ["h3"],
                  },
                  {
                    id: "h2",
                    value: 5,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [3, 6, 5, 10],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "pop",
                line: 13,
              },
            ],
            caption: "Move 8 into the root's place.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 8,
                    children: ["h1", "h2"],
                    mark: "active",
                  },
                  {
                    id: "h1",
                    value: 6,
                    children: ["h3"],
                  },
                  {
                    id: "h2",
                    value: 5,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [8, 6, 5, 10],
                    pointers: [
                      {
                        name: "i",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 21,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "pop",
                line: 21,
              },
            ],
            caption: "The smaller child of 8 is 5, on the right, and 8 is larger, so they swap.",
            ask: {
              kind: "choice",
              prompt: "Which child does 8 swap with?",
              options: ["6, the left child", "5, the right child"],
              answer: "5, the right child",
              check: {
                expr: "heap[0]",
                expected: "5",
              },
            },
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 5,
                    children: ["h1", "h2"],
                    mark: "active",
                  },
                  {
                    id: "h1",
                    value: 6,
                    children: ["h3"],
                  },
                  {
                    id: "h2",
                    value: 8,
                    children: [],
                    mark: "active",
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [5, 6, 8, 10],
                    pointers: [
                      {
                        name: "i",
                        index: 0,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 23,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "pop",
                line: 23,
              },
            ],
            caption: "8 now has no children, so it stops. The pop returns 3.",
            returns: 3,
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 5,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 6,
                    children: ["h3"],
                  },
                  {
                    id: "h2",
                    value: 8,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [5, 6, 8, 10],
                    pointers: [
                      {
                        name: "i",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 31,
            caption: "After two pops, 5 is at the root.",
            returns: [5, 6, 8, 10],
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: 5,
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: 6,
                    children: ["h3"],
                  },
                  {
                    id: "h2",
                    value: 8,
                    children: [],
                  },
                  {
                    id: "h3",
                    value: 10,
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "heap",
                    cells: [5, 6, 8, 10],
                    pointers: [
                      {
                        name: "i",
                        index: null,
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
      number: 703,
      title: "Kth Largest Element in a Stream",
      url: "https://leetcode.com/problems/kth-largest-element-in-a-stream/",
      difficulty: "easy",
      lists: ["NC"],
      reason: "A min-heap held at size k.",
    },
    {
      order: 2,
      number: 215,
      title: "Kth Largest Element in an Array",
      url: "https://leetcode.com/problems/kth-largest-element-in-an-array/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "The same heap on a fixed array, compared with sorting.",
    },
    {
      order: 3,
      number: 347,
      title: "Top K Frequent Elements",
      url: "https://leetcode.com/problems/top-k-frequent-elements/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "Counting first, then a heap ordered by count.",
    },
  ],

  defence: [
    '"Why a min-heap for the k largest, and not a max-heap?"',
    '"What does each push and pop cost, and what does your whole solution cost against sorting?"',
    '"Two entries have the same priority. What does your heap do with them?"',
    '"When would you skip the heap and just sort?"',
  ],
} satisfies SubconceptInput;
