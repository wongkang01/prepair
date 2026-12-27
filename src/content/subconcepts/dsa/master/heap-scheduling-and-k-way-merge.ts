// DSA-M7.1 Heap Scheduling and K-Way Merge: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.heaps.heap-scheduling-and-k-way-merge",
  code: "DSA-M7.1",
  track: "dsa",
  tier: "master",
  subtier: 3,
  pattern: "Heaps",
  name: "Heap Scheduling and K-Way Merge",
  summary:
    "Keep only the candidates that can go next in a min-heap: the head of each sorted source, or every item that has become available. Pop the best, feed in what that pop makes available, and order entries by a tuple whose tie-breaker you chose.",
  buildsOn: [
    "dsa.array-patterns.heap-basics",
    "dsa.two-pointers.read-and-write-pointers",
    "dsa.arrays.frequency-counting",
  ],
  followedBy: [],

  triggers: [
    "always process the smallest available",
    "merge k sorted",
    "no two adjacent equal",
    "earliest available",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "To merge k sorted sources, seed a min-heap with the first item of each source, tagged with the source it came from. Pop the smallest, output it, and push the next item from the same source. The heap never holds more than one item per source.",
      },
      {
        kind: "text",
        text: "A scheduler that always serves the best available item keeps a clock. Before each choice it pushes every item that has become available by now, then pops the best. When nothing is available, the clock moves to the next arrival.",
      },
      {
        kind: "text",
        text: "Heap entries are compared as tuples, left to right. Put the key first and a tie-breaker second, such as an arrival number, so that equal keys come out in an order you chose. With entries `(1, 9)` and `(1, 4)`, the second comes out first.",
      },
      {
        kind: "text",
        text: "When the item just taken may not be taken again straight away, hold it outside the heap for one step and push it back after the next pop. With counts `x: 2, y: 1`, that gives `x y x`.",
      },
      {
        kind: "text",
        text: "Each pop and push costs O(log size). Work out for yourself what that makes a merge of n items from k sources, and why it beats sorting everything.",
      },
    ],
    links: [
      {
        title: "Merge K Sorted Lists",
        url: "https://www.hellointerview.com/learn/code/heap/merge-k-sorted-lists",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "seed-successor",
        title: "Seed and feed",
        statement:
          "Seed a heap with the head of each sorted source and push the successor after each pop.",
        opening:
          '"Three sorted lists: `[7, 30]`, `[11, 12, 40]` and `[8]`. What is in the heap after seeding, and what is pushed after the first pop?"',
        level4:
          '"Seeding pushes `(7, 0, 0)`, `(11, 1, 0)` and `(8, 2, 0)`: the value, the list it came from and its index there. The first pop gives 7 from list 0, so I push its successor, `(30, 0, 1)`. Only the head of each list can be the next smallest, so the heap holds at most one entry per list, k entries, and every pop and push is O(log k). When a list runs out I push nothing, so the heap shrinks, and an empty list is never seeded. The alternative of putting every item in the heap at once works but costs O(n) space and O(log n) per operation."',
        belowLevel4:
          "The player pushes every item at the start, or pushes the next item from the wrong list because the entry does not record its source.",
        followUps: [
          {
            when: "The player stores only the value in the heap.",
            ask: '"After you pop 7, how do you know which list to take the next item from?"',
          },
        ],
      },
      {
        id: "scheduler",
        title: "Simulate a scheduler",
        statement: "Simulate a scheduler: push what has become available, then pop the best.",
        opening:
          '"Requests arrive at times 0, 2 and 3, needing 5, 1 and 2 seconds, and the server always takes the shortest waiting request and runs it to the end. In what order are they served, and when does each finish?"',
        level4:
          '"Only the first request has arrived at time 0, so it runs from 0 to 5. By 5 both others are waiting, so I push them and pop the shorter: the 1-second one runs from 5 to 6, then the 2-second one from 6 to 8. The loop is: if the heap is empty, jump the clock to the next arrival; push everything that has arrived by the clock; pop the best; advance the clock. Pushing before popping matters, because a short request that has arrived must be a candidate. With arrivals sorted first it is O(n log n). The edge case is an idle gap, where the clock must jump instead of ticking."',
        belowLevel4:
          "The player sorts everything by size up front and ignores arrival times, or pops before pushing the arrivals.",
      },
      {
        id: "tie-break",
        title: "Tuple with a tie-breaker",
        statement: "Order heap entries by a tuple with a tie-breaker.",
        opening:
          '"You push `(4, task)` where `task` is a dictionary, and two tasks have priority 4. What happens, and how do you fix it?"',
        level4:
          '"When the two entries meet in the heap, Python compares the 4s, finds them equal, and goes on to compare the dictionaries, which raises `TypeError`. It may not happen on the first push: only when two equal priorities are compared. The fix is a tie-breaker in the middle, `(4, seq, task)`, where `seq` is a counter that goes up with each push. It is unique, so the comparison never reaches the dictionary, and equal priorities come out in arrival order. Any comparable field that says what should go first on a tie will do, such as an arrival time, but it must be unique if the payload cannot be compared."',
        belowLevel4:
          "The player does not know that tuples compare the next field on a tie, or adds a tie-breaker that is not unique.",
      },
      {
        id: "cooldown",
        title: "Hold back one step",
        statement: "Hold one item back for a step when a cooldown applies.",
        opening:
          '"Songs by three artists, with 4, 4 and 1 songs. Can they be ordered so that no artist plays twice in a row, and what does your heap do at each step?"',
        level4:
          '"Yes, for example the two big artists alternate and the third goes last. I keep a max-heap of remaining counts, negated for `heapq`. Each step pops the artist with most songs left, plays one, pushes back the artist I was holding, and then holds the one just played if it has songs left. Holding it for one step is what stops it being popped again straight away. If the heap is empty while I still hold an artist, there is no valid order. Taking the largest count first matters: saving a big artist for the end leaves nothing to put between its songs. It is O(n log k) for n songs by k artists. A longer cooldown of c steps becomes a queue of held items, each released when its wait is over."',
        belowLevel4:
          "The player pushes the item back straight after popping it, or picks artists in a fixed rotation.",
        followUps: [
          {
            when: "The player pushes the artist back at once.",
            ask: '"After you play the first song, which artist has the most songs left?"',
          },
        ],
      },
      {
        id: "merge-cost",
        title: "O(n log k)",
        statement: "Give O(n log k) for a k-way merge.",
        opening:
          '"You merge 50 sorted lists holding 2,000 items in all. How many heap operations is that, and what does the merge cost?"',
        level4:
          '"2,000 pops, one per item, and 1,950 successor pushes, because each list\'s first item is seeded instead. The heap never holds more than 50 entries, so each operation is O(log 50), and the merge is O(n log k) with n = 2,000 and k = 50, plus O(k) space. Scanning the 50 heads for every item would be O(n k), and joining everything and sorting would be O(n log n). The heap wins when k is much smaller than n; when every list has one item, k equals n and it is just heap sort."',
        belowLevel4:
          "The player says O(n log n) or O(k log n), or cannot say why the heap stays at k entries.",
      },
    ],
  },

  drills: [
    {
      id: "merge-logs",
      type: "trace",
      title: "Merging four servers' logs",
      subskills: ["seed-successor", "tie-break"],
      prompt: [
        "Each server's log is a sorted list of event times. `merge_logs` returns every event as `(time, server)` in time order.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        import heapq


        def merge_logs(logs):
            heap = []
            for s, entries in enumerate(logs):
                if entries:
                    heap.append((entries[0], s, 0))
            heapq.heapify(heap)
            out = []
            while heap:
                time, s, i = heapq.heappop(heap)
                out.append((time, s))
                if i + 1 < len(logs[s]):
                    heapq.heappush(heap, (logs[s][i + 1], s, i + 1))
            return out


        logs = [[3, 9, 14], [1, 9], [], [5, 6, 20]]
        print(merge_logs(logs))
      `,
      checkpoints: [
        {
          question: "What is `heap` once line 9 has run?",
          answer:
            "`[(1, 1, 0), (3, 0, 0), (5, 3, 0)]`. Server 2 has no events, so it is never seeded.",
          check: {
            kind: "value",
            expr: "heap",
            expected: "[(1, 1, 0), (3, 0, 0), (5, 3, 0)]",
            at: { line: 10 },
          },
        },
        {
          question: "What entry is pushed after the first pop?",
          answer: "`(9, 1, 1)`: the next event of server 1, which the popped entry came from.",
          check: {
            kind: "value",
            expr: "(logs[s][i + 1], s, i + 1)",
            expected: "(9, 1, 1)",
            at: { line: 15, hit: 1 },
          },
        },
        {
          question: "What is printed?",
          answer: "`[(1, 1), (3, 0), (5, 3), (6, 3), (9, 0), (9, 1), (14, 0), (20, 3)]`",
          check: {
            kind: "stdout",
            expected: "[(1, 1), (3, 0), (5, 3), (6, 3), (9, 0), (9, 1), (14, 0), (20, 3)]\n",
          },
        },
        {
          question:
            "Both servers 0 and 1 log an event at time 9. Why does server 0's come out first?",
          answer:
            "The entries `(9, 0, 1)` and `(9, 1, 1)` tie on time, so the tuples are compared on the server number next, and 0 is smaller.",
          check: { kind: "judged" },
        },
        {
          question: "How many times does line 15 run?",
          answer: "5: one push for each of the 8 events except the 3 that were seeded.",
          check: { kind: "runs", line: 15, expected: 5 },
        },
        {
          question:
            "What is the most entries the heap ever holds here, and why can it not hold more?",
          answer:
            "3, one per server with events. An entry is only pushed when the entry from the same server has just been popped.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "tie-order",
      type: "predict",
      title: "Equal priorities with no arrival number",
      subskills: ["tie-break"],
      prompt: [
        "Jobs arrive in the order of `jobs`, each with a priority where 1 is the most urgent. Jobs with the same priority should run in the order they arrived.",
        "Give the output without running the code.",
      ],
      program: py`
        import heapq

        jobs = [(2, "resize"), (1, "upload"), (2, "backup"), (1, "email"), (2, "audit")]
        heap = []
        for seq, (priority, name) in enumerate(jobs):
            heapq.heappush(heap, (priority, name))
        print([heapq.heappop(heap)[-1] for _ in range(len(jobs))])
      `,
      expected: { kind: "prints", stdout: "['email', 'upload', 'audit', 'backup', 'resize']\n" },
      explanation: [
        "Within each priority the jobs come out in alphabetical order, not arrival order, because a tie on priority is broken by comparing the names.",
        "The loop counts `seq` but never puts it in the entry.",
      ],
      followUps: [
        {
          question: "Change line 6 so that equal priorities run in arrival order.",
          line: 6,
          replacement: "heapq.heappush(heap, (priority, seq, name))",
          expected: {
            kind: "prints",
            stdout: "['upload', 'email', 'resize', 'backup', 'audit']\n",
          },
        },
      ],
    },
    {
      id: "dict-payload",
      type: "predict",
      title: "Dictionaries in the heap",
      subskills: ["tie-break"],
      prompt: ["Give the output without running the code."],
      program: py`
        import heapq

        heap = []
        heapq.heappush(heap, (5, {"id": "a7"}))
        heapq.heappush(heap, (2, {"id": "b2"}))
        print(heap[0][1]["id"])
        heapq.heappush(heap, (2, {"id": "c4"}))
        print(len(heap))
      `,
      expected: { kind: "raises", exception: "TypeError", stdout: "b2\n" },
      explanation: [
        "The second push compares 2 with 5 and never looks at the dictionaries, so it works.",
        "The third push lands under the root `(2, {...})`. The priorities tie, so Python compares the two dictionaries, and dictionaries cannot be ordered: `TypeError`.",
        "A unique counter between the priority and the payload stops the comparison before it reaches the dictionaries.",
      ],
      followUps: [
        {
          question:
            "Change only the priority on line 7 so that the program prints `b2` and then `3`.",
          line: 7,
          replacement: 'heapq.heappush(heap, (3, {"id": "c4"}))',
          expected: { kind: "prints", stdout: "b2\n3\n" },
        },
      ],
    },
    {
      id: "print-room",
      type: "trace",
      title: "Shortest job first in a print room",
      subskills: ["scheduler"],
      prompt: [
        "Each job is `(arrival minute, pages, name)`, and the printer prints one page a minute. Whenever it is free it starts the waiting job with the fewest pages, breaking ties by arrival, and finishes it before choosing again. `print_order` returns each job with the minute it finishes.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        import heapq


        def print_order(jobs):
            jobs = sorted(jobs)
            ready = []
            order = []
            clock = 0
            i = 0
            while i < len(jobs) or ready:
                if not ready and clock < jobs[i][0]:
                    clock = jobs[i][0]
                while i < len(jobs) and jobs[i][0] <= clock:
                    arrive, pages, name = jobs[i]
                    heapq.heappush(ready, (pages, arrive, name))
                    i += 1
                pages, arrive, name = heapq.heappop(ready)
                clock += pages
                order.append((name, clock))
            return order


        print(print_order([(0, 4, "memo"), (1, 2, "card"), (2, 6, "deck"), (3, 1, "note"), (20, 3, "flyer")]))
      `,
      checkpoints: [
        {
          question: "What does `sorted(ready)` hold just before the second pop?",
          answer:
            "`[(1, 3, 'note'), (2, 1, 'card'), (6, 2, 'deck')]`: everything that arrived while `memo` printed.",
          check: {
            kind: "value",
            expr: "sorted(ready)",
            expected: '[(1, 3, "note"), (2, 1, "card"), (6, 2, "deck")]',
            at: { line: 17, hit: 2 },
          },
        },
        {
          question: "What is printed?",
          answer: "`[('memo', 4), ('note', 5), ('card', 7), ('deck', 13), ('flyer', 23)]`",
          check: {
            kind: "stdout",
            expected: "[('memo', 4), ('note', 5), ('card', 7), ('deck', 13), ('flyer', 23)]\n",
          },
        },
        {
          question: "How many times does line 12 run, and what is `clock` once it has?",
          answer:
            "Once: after `deck` the printer is idle, so the clock jumps from 13 to 20 for `flyer`.",
          check: {
            kind: "value",
            expr: "clock",
            expected: "20",
            accept: ["(1, 20)"],
            at: { line: 12, moment: "after" },
          },
        },
        {
          question: "`memo` has 4 pages and `note` only 1. Why does `memo` still print first?",
          answer:
            "At minute 0 only `memo` has arrived. The scheduler chooses among available jobs, and a job is never stopped once started.",
          check: { kind: "judged" },
        },
        {
          question: "Why must lines 13 to 16 run before the pop on line 17?",
          answer:
            "The choice must be made among every job that has arrived by the current minute, so the arrivals go in first. With the pop first, the heap is empty on the very first turn and `heappop` raises `IndexError`.",
          check: { kind: "judged" },
        },
        {
          question: "What does the whole simulation cost for n jobs?",
          answer:
            "O(n log n): the sort, then each job is pushed once and popped once at O(log n) each.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "first-k",
      type: "implement",
      title: "The pop-then-push step in first_k",
      subskills: ["seed-successor", "merge-cost"],
      prompt: [
        "Row `i` is the endless rising sequence `starts[i]`, `starts[i] + steps[i]`, `starts[i] + 2 * steps[i]`, and so on, with every step positive. `first_k(starts, steps, k)` returns the k smallest values across all the rows, in order, counting a value once for each row it appears in.",
        "The heap is seeded with each row's first value. Replace `pass` with the step that pops the smallest entry, records its value, and pushes the next value of the same row.",
      ],
      starter: py`
        import heapq


        def first_k(starts, steps, k):
            heap = [(starts[i], i) for i in range(len(starts))]
            heapq.heapify(heap)
            out = []
            for _ in range(k):
                pass
            return out
      `,
      tests: [
        { call: "first_k([3, 10], [4, 1], 6)", expected: "[3, 7, 10, 11, 11, 12]" },
        { call: "first_k([5], [5], 4)", expected: "[5, 10, 15, 20]" },
        { call: "first_k([0, 0, 1], [3, 2, 3], 7)", expected: "[0, 0, 1, 2, 3, 4, 4]" },
        { call: "first_k([100, 1], [1, 50], 3)", expected: "[1, 51, 100]" },
        { call: "first_k([2, 9], [1, 1], 0)", expected: "[]" },
        { call: "first_k([7, 2, 4], [10, 10, 10], 5)", expected: "[2, 4, 7, 12, 14]" },
      ],
      reference: py`
        import heapq


        def first_k(starts, steps, k):
            heap = [(starts[i], i) for i in range(len(starts))]
            heapq.heapify(heap)
            out = []
            for _ in range(k):
                value, i = heapq.heappop(heap)
                out.append(value)
                heapq.heappush(heap, (value + steps[i], i))
            return out
      `,
      wrong: [
        {
          why: "Never pushes a successor, so the heap empties after one value per row and `heappop` raises `IndexError`.",
          code: py`
            import heapq


            def first_k(starts, steps, k):
                heap = [(starts[i], i) for i in range(len(starts))]
                heapq.heapify(heap)
                out = []
                for _ in range(k):
                    value, i = heapq.heappop(heap)
                    out.append(value)
                return out
          `,
        },
        {
          why: "Pushes the row's second value every time instead of the successor of the value just popped, so a row repeats one value.",
          code: py`
            import heapq


            def first_k(starts, steps, k):
                heap = [(starts[i], i) for i in range(len(starts))]
                heapq.heapify(heap)
                out = []
                for _ in range(k):
                    value, i = heapq.heappop(heap)
                    out.append(value)
                    heapq.heappush(heap, (starts[i] + steps[i], i))
                return out
          `,
        },
        {
          why: "Takes one value from every row in turn instead of the smallest overall, so a row with small steps is held back.",
          code: py`
            def first_k(starts, steps, k):
                rows = [starts[i] for i in range(len(starts))]
                out = []
                i = 0
                while len(out) < k:
                    out.append(rows[i])
                    rows[i] += steps[i]
                    i = (i + 1) % len(rows)
                return sorted(out)
          `,
        },
        {
          why: "Uses the step of row 0 for every row, because the entry's row number is ignored.",
          code: py`
            import heapq


            def first_k(starts, steps, k):
                heap = [(starts[i], i) for i in range(len(starts))]
                heapq.heapify(heap)
                out = []
                for _ in range(k):
                    value, i = heapq.heappop(heap)
                    out.append(value)
                    heapq.heappush(heap, (value + steps[0], i))
                return out
          `,
        },
      ],
    },
    {
      id: "merge-cost",
      type: "trace",
      title: "Scanning the heads against a heap",
      subskills: ["merge-cost"],
      prompt: [
        "Both functions merge the same sorted rows. `merge_by_scan` looks at the head of every row to pick each item; `merge_by_heap` keeps the heads in a heap.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        import heapq


        def merge_by_scan(rows):
            pos = [0] * len(rows)
            out = []
            total = sum(len(r) for r in rows)
            while len(out) < total:
                best = None
                for r in range(len(rows)):
                    if pos[r] < len(rows[r]):
                        if best is None or rows[r][pos[r]] < rows[best][pos[best]]:
                            best = r
                out.append(rows[best][pos[best]])
                pos[best] += 1
            return out


        def merge_by_heap(rows):
            heap = [(row[0], r, 0) for r, row in enumerate(rows) if row]
            heapq.heapify(heap)
            out = []
            while heap:
                value, r, i = heapq.heappop(heap)
                out.append(value)
                if i + 1 < len(rows[r]):
                    heapq.heappush(heap, (rows[r][i + 1], r, i + 1))
            return out


        rows = [[2, 8], [1, 5, 9], [4], [3, 6, 7]]
        print(merge_by_scan(rows) == merge_by_heap(rows))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`True`: both give `[1, 2, 3, 4, 5, 6, 7, 8, 9]`.",
          check: { kind: "stdout", expected: "True\n" },
        },
        {
          question: "How many times does line 11 run?",
          answer: "36: every one of the 9 items is chosen by looking at all 4 rows.",
          check: { kind: "runs", line: 11, expected: 36 },
        },
        {
          question: "How many times does the push on line 27 run?",
          answer:
            "5: every item but the 4 seeded heads. The pop on line 24 runs 9 times, once per item.",
          check: { kind: "runs", line: 27, expected: 5 },
        },
        {
          question: "How many entries does the heap hold just before the first pop?",
          answer: "4, one per row. It never holds more.",
          check: { kind: "value", expr: "len(heap)", expected: "4", at: { line: 24, hit: 1 } },
        },
        {
          question:
            "Write both costs for n items in k rows, and the cost of joining the rows and sorting.",
          answer:
            "The scan is O(n k): k heads looked at for each of n items. The heap is O(n log k): one pop and at most one push per item, on a heap of at most k entries. Joining and sorting is O(n log n).",
          check: { kind: "judged" },
        },
        {
          question: "When is the heap no better than sorting everything?",
          answer:
            "When k is close to n, such as every row holding one item: then log k is log n. With k = 1 there is nothing to merge and it is O(n).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "playlist",
      type: "trace",
      title: "No artist twice in a row",
      subskills: ["cooldown"],
      prompt: [
        "A playlist must never play two songs by the same artist back to back. `spread` takes the number of songs per artist and returns an order of artists, or `None` if no order works. It always plays the artist with the most songs left, ties going to the earlier name.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        import heapq


        def spread(counts):
            heap = [(-n, artist) for artist, n in counts.items()]
            heapq.heapify(heap)
            order = []
            held = None
            while heap:
                n, artist = heapq.heappop(heap)
                order.append(artist)
                if held is not None:
                    heapq.heappush(heap, held)
                    held = None
                if n + 1 < 0:
                    held = (n + 1, artist)
            if held is not None:
                return None
            return order


        print(spread({"ana": 3, "ben": 2, "cy": 1}))
        print(spread({"ana": 3, "ben": 1}))
      `,
      checkpoints: [
        {
          question: "In the first call, give `held` each time the loop condition is tested.",
          answer: "`None`, `(-2, 'ana')`, `(-1, 'ben')`, `(-1, 'ana')`, `None`, `None`, `None`.",
          check: {
            kind: "value",
            expr: "held",
            expected: '[None, (-2, "ana"), (-1, "ben"), (-1, "ana"), None, None, None]',
            at: { line: 9, when: '"cy" in counts', hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`['ana', 'ben', 'ana', 'ben', 'ana', 'cy']`, then `None`.",
          check: {
            kind: "stdout",
            expected: "['ana', 'ben', 'ana', 'ben', 'ana', 'cy']\nNone\n",
          },
        },
        {
          question: "In the second call, what is `held` when the loop ends?",
          answer:
            "`(-1, 'ana')`: one `ana` song is left and nothing can go between it and the last one.",
          check: {
            kind: "value",
            expr: "held",
            expected: '(-1, "ana")',
            at: { line: 17, when: '"cy" not in counts' },
          },
        },
        {
          question:
            "The held artist goes back into the heap only after the next pop. Why not straight away?",
          answer:
            "Pushed back at once, it would still have the most songs left and be popped again, two in a row. Holding it out for one pop guarantees someone else plays in between.",
          check: { kind: "judged" },
        },
        {
          question:
            "Why play the artist with the most songs left, rather than any artist other than the last one?",
          answer:
            "The biggest group is the hardest to separate. Leaving it until late can leave several of its songs with nothing to put between them, as `ana` would if `ben` and `cy` went first.",
          check: { kind: "judged" },
        },
        {
          question: "What does `spread` cost for n songs by k artists?",
          answer:
            "O(n log k): one pop and at most one push per song, on a heap of at most k entries.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "no-hold",
      type: "predict",
      title: "spread without the hold",
      subskills: ["cooldown"],
      prompt: [
        "`spread` pushes the artist straight back onto the heap after playing a song, with no cooldown wait.",
        "Give the output without running the code.",
      ],
      program: py`
        import heapq


        def spread(counts):
            heap = [(-n, artist) for artist, n in counts.items()]
            heapq.heapify(heap)
            order = []
            while heap:
                n, artist = heapq.heappop(heap)
                order.append(artist)
                if n + 1 < 0:
                    heapq.heappush(heap, (n + 1, artist))
            return order


        print(spread({"dee": 3, "eli": 2}))
      `,
      expected: { kind: "prints", stdout: "['dee', 'dee', 'eli', 'dee', 'eli']\n" },
      explanation: [
        "After the first `dee`, it goes back with 2 left and ties with `eli` on 2. The tie goes to the earlier name, so `dee` plays again at once.",
        "A valid order exists, `dee eli dee eli dee`, and holding the last artist out of the heap for one pop finds it.",
      ],
    },
    {
      id: "best-available",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["scheduler", "seed-successor", "cooldown"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "Patients arrive at a clinic over the day, each with an urgency score. Whenever a doctor is free, always process the smallest available score first.",
          answer: "Heap scheduling",
          accept: ["Heaps and top k"],
          subconcept: "dsa.heaps.heap-scheduling-and-k-way-merge",
          why: '"Always process the smallest available": push patients as they arrive, then pop the best. An entry is `(score, arrival, patient)`.',
        },
        {
          text: "Twelve weather stations each send a sorted file of readings. Merge k sorted files into one timeline without loading them all at once.",
          answer: "K-way merge",
          subconcept: "dsa.heaps.heap-scheduling-and-k-way-merge",
          why: '"Merge k sorted": a heap of one head per file, fed with the next reading of the file just popped. An entry is `(time, station, position)`.',
        },
        {
          text: "A seating plan for a wedding lists guests by family. Arrange them in one row with no two adjacent equal family names, or say it cannot be done.",
          answer: "Heap scheduling",
          subconcept: "dsa.heaps.heap-scheduling-and-k-way-merge",
          why: '"No two adjacent equal": take the family with most guests left, and hold it back for one seat. An entry is `(-remaining, family)`.',
        },
        {
          text: "A car-share has cars that become free at different times. Each booking takes the earliest available car, and ties go to the car with the lowest number.",
          answer: "Heap scheduling",
          subconcept: "dsa.heaps.heap-scheduling-and-k-way-merge",
          why: '"Earliest available": a heap of `(free time, car number)`, where the car number is the tie-breaker. Pop for each booking and push the car back with its new free time.',
        },
        {
          text: "From a million search terms with their counts, return the top k most searched.",
          answer: "Heaps and top k",
          subconcept: "dsa.array-patterns.heap-basics",
          why: '"Top k" over a fixed list is a size-k heap, DSA-P3.4. Nothing arrives over time and no source feeds the heap.',
        },
        {
          text: "Merge two sorted lists of prices into one sorted list.",
          answer: "Read and write pointers",
          subconcept: "dsa.two-pointers.read-and-write-pointers",
          why: '"Merge two sorted" needs only two pointers and one comparison per item, DSA-G3.2. A heap starts to pay with many sources.',
        },
        {
          text: "A rail map gives the fare of every direct train. Find the cheapest route from the capital to each other station.",
          answer: "Weighted shortest paths",
          subconcept: "dsa.graphs.weighted-shortest-paths",
          why: '"Cheapest route" over weighted edges is Dijkstra, DSA-M1.3, which also pops the smallest from a heap but relaxes edges after each pop.',
        },
        {
          text: "A ferry ticket office serves drivers first come, first served, in arrival order.",
          answer: "Stack and queue ADTs",
          subconcept: "dsa.abstract-data-types.stack-and-queue-adts",
          why: '"First come, first served" is a plain queue, DSA-S3.1. No priority is compared, so no heap is needed.',
        },
        {
          text: "A list of meetings with start and end times: find whether any meetings are overlapping.",
          answer: "Interval merging and scheduling",
          subconcept: "dsa.intervals.sort-and-merge",
          why: '"Overlapping" meetings: sort by start and compare each with the last, DSA-D2.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "heap", type: "tree" },
      { id: "rows", type: "sequence" },
    ],
    programs: [
      {
        id: "merge",
        code: py`
          import heapq


          def merge(rows):
              heap = []
              for r, row in enumerate(rows):
                  heapq.heappush(heap, (row[0], r, 0))
              out = []
              while heap:
                  value, r, i = heapq.heappop(heap)
                  out.append(value)
                  if i + 1 < len(rows[r]):
                      heapq.heappush(heap, (rows[r][i + 1], r, i + 1))
              return out
        `,
        bind: [
          { type: "tree", shape: "heap", expr: "heap" },
          {
            type: "sequence",
            arrays: [
              {
                expr: "rows[0]",
                pointers: [
                  { name: "in heap", expr: "next((e[2] for e in heap if e[1] == 0), None)" },
                ],
              },
              {
                expr: "rows[1]",
                pointers: [
                  { name: "in heap", expr: "next((e[2] for e in heap if e[1] == 1), None)" },
                ],
              },
              {
                expr: "rows[2]",
                pointers: [
                  { name: "in heap", expr: "next((e[2] for e in heap if e[1] == 2), None)" },
                ],
              },
              { expr: "out" },
            ],
          },
        ],
      },
      {
        id: "printer",
        code: py`
          import heapq


          def print_order(jobs):
              ready = []
              order = []
              clock = 0
              i = 0
              while i < len(jobs) or ready:
                  if not ready and clock < jobs[i][0]:
                      clock = jobs[i][0]
                  while i < len(jobs) and jobs[i][0] <= clock:
                      arrive, pages, name = jobs[i]
                      heapq.heappush(ready, (pages, arrive, name))
                      i += 1
                  pages, arrive, name = heapq.heappop(ready)
                  clock += pages
                  order.append(name)
              return order
        `,
        bind: [
          { type: "tree", shape: "heap", expr: "ready" },
          {
            type: "sequence",
            arrays: [
              { expr: "[job[2] for job in jobs]", pointers: [{ name: "next", expr: "i" }] },
              { expr: "order" },
            ],
            vars: [{ name: "clock", expr: "clock" }],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "rows = [[4, 12, 13], [2, 10], [6, 11, 15]]",
        program: "merge",
        call: "merge([[4, 12, 13], [2, 10], [6, 11, 15]])",
        lines: "selected",
        steps: [
          {
            line: 7,
            caption: "Seed row 0's head, 4.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [4, 0, 0],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Seed row 1's head, 2, which rises to the root.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [2, 1, 0],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [4, 0, 0],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 7,
            caption: "Seed row 2's head, 6. The heap holds one entry per row.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [2, 1, 0],
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: [4, 0, 0],
                    children: [],
                  },
                  {
                    id: "h2",
                    value: [6, 2, 0],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop the root: 2 from row 1.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [4, 0, 0],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [6, 2, 0],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Output 2.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [4, 0, 0],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [6, 2, 0],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Push row 1's next item, 10.",
            ask: {
              kind: "value",
              prompt: "Which entry is pushed after 2 is output?",
              answer: "(10, 1, 1)",
              check: {
                expr: "(rows[r][i + 1], r, i + 1)",
                expected: "(10, 1, 1)",
              },
            },
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [4, 0, 0],
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: [6, 2, 0],
                    children: [],
                  },
                  {
                    id: "h2",
                    value: [10, 1, 1],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop 4 from row 0.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [6, 2, 0],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [10, 1, 1],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Output 4.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [6, 2, 0],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [10, 1, 1],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Push row 0's next item, 12.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [6, 2, 0],
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: [10, 1, 1],
                    children: [],
                  },
                  {
                    id: "h2",
                    value: [12, 0, 1],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop 6 from row 2.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [10, 1, 1],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [12, 0, 1],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Output 6.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [10, 1, 1],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [12, 0, 1],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Push row 2's next item, 11.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [10, 1, 1],
                    children: ["h1", "h2"],
                  },
                  {
                    id: "h1",
                    value: [12, 0, 1],
                    children: [],
                  },
                  {
                    id: "h2",
                    value: [11, 2, 1],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop 10, the last item of row 1.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [11, 2, 1],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [12, 0, 1],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Output 10. Row 1 is used up, so nothing is pushed.",
            ask: {
              kind: "choice",
              prompt: "Is anything pushed after this pop?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "i + 1 < len(rows[r])",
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
                    value: [11, 2, 1],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [12, 0, 1],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6, 10],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop 11 from row 2.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [12, 0, 1],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6, 10],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Output 11.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [12, 0, 1],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6, 10, 11],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Push row 2's last item, 15.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [12, 0, 1],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [15, 2, 2],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6, 10, 11],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop 12 from row 0.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [15, 2, 2],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6, 10, 11],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Output 12.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [15, 2, 2],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6, 10, 11, 12],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Push row 0's last item, 13.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [13, 0, 2],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [15, 2, 2],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6, 10, 11, 12],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop 13.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [15, 2, 2],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6, 10, 11, 12],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Output 13.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [15, 2, 2],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6, 10, 11, 12, 13],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop 15, the last entry.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6, 10, 11, 12, 13],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Output 15. The heap is empty.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6, 10, 11, 12, 13, 15],
                    pointers: [],
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "Return the merged list.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "rows[0]",
                    cells: [4, 12, 13],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[1]",
                    cells: [2, 10],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "rows[2]",
                    cells: [6, 11, 15],
                    pointers: [
                      {
                        name: "in heap",
                        index: null,
                      },
                    ],
                  },
                  {
                    name: "out",
                    cells: [2, 4, 6, 10, 11, 12, 13, 15],
                    pointers: [],
                  },
                ],
              },
            ],
            returns: [2, 4, 6, 10, 11, 12, 13, 15],
          },
        ],
      },
      {
        id: "B",
        label: "jobs arriving at minutes 0, 1, 1 and 9, sorted by arrival",
        program: "printer",
        call: 'print_order([(0, 3, "poster"), (1, 2, "label"), (1, 1, "stamp"), (9, 2, "menu")])',
        lines: "selected",
        steps: [
          {
            line: 14,
            caption: "At minute 0 only `poster` has arrived: push it.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [3, 0, "poster"],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 0,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "Move to the next job in arrival order.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [3, 0, "poster"],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "Pop `poster`, the only job waiting.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "It prints for 3 minutes, so the clock is 3.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "`poster` is done.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "`label` arrived at minute 1: push it.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [2, 1, "label"],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 1,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "Next job.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [2, 1, "label"],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "`stamp` arrived at minute 1 too: push it. With 1 page it rises to the root.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [1, 1, "stamp"],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [2, 1, "label"],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 2,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "Move on to `menu`, which has not arrived yet.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [1, 1, "stamp"],
                    children: ["h1"],
                  },
                  {
                    id: "h1",
                    value: [2, 1, "label"],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "Pop `stamp`, the waiting job with the fewest pages.",
            ask: {
              kind: "choice",
              prompt: "Which job prints next?",
              options: ["label", "stamp", "menu"],
              answer: "stamp",
              check: {
                expr: "name",
                expected: "'stamp'",
              },
            },
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [2, 1, "label"],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "The clock moves to 4.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [2, 1, "label"],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "`stamp` is done.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [2, 1, "label"],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster", "stamp"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "Pop `label`.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster", "stamp"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "The clock moves to 6.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster", "stamp"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 6,
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "`label` is done, and nothing is waiting.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster", "stamp", "label"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 6,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "The printer is idle, so the clock jumps to `menu`'s arrival, minute 9.",
            ask: {
              kind: "value",
              prompt: "What is `clock` now?",
              answer: "9",
              check: {
                expr: "clock",
                expected: "9",
              },
            },
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster", "stamp", "label"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 9,
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            caption: "Push `menu`.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [2, 9, "menu"],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 3,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster", "stamp", "label"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 9,
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "No jobs are left to arrive.",
            views: [
              {
                type: "tree",
                root: "h0",
                nodes: [
                  {
                    id: "h0",
                    value: [2, 9, "menu"],
                    children: [],
                  },
                ],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster", "stamp", "label"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 9,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "Pop `menu`.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster", "stamp", "label"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 9,
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "The clock moves to 11.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster", "stamp", "label"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 11,
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "`menu` is done.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster", "stamp", "label", "menu"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 11,
                  },
                ],
              },
            ],
          },
          {
            line: 19,
            caption: "Return the print order.",
            views: [
              {
                type: "tree",
                root: null,
                nodes: [],
                pointers: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "[job[2] for job in jobs]",
                    cells: ["poster", "label", "stamp", "menu"],
                    pointers: [
                      {
                        name: "next",
                        index: 4,
                      },
                    ],
                  },
                  {
                    name: "order",
                    cells: ["poster", "stamp", "label", "menu"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "clock",
                    value: 11,
                  },
                ],
              },
            ],
            returns: ["poster", "stamp", "label", "menu"],
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 621,
      title: "Task Scheduler",
      url: "https://leetcode.com/problems/task-scheduler/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "Always taking the most frequent available task, with a cooldown.",
    },
    {
      order: 2,
      number: 373,
      title: "Find K Pairs with Smallest Sums",
      url: "https://leetcode.com/problems/find-k-pairs-with-smallest-sums/",
      difficulty: "medium",
      lists: ["TI"],
      reason: "A heap seeded with heads and fed with successors.",
    },
  ],

  defence: [
    '"What does one heap entry hold, and why each field?"',
    '"How big does your heap get, and what does that make the total cost?"',
    '"Give me an input where two entries tie on the key. What decides which comes out first?"',
    '"The interviewer says the same item may not be chosen twice within three steps. What changes?"',
  ],
} satisfies SubconceptInput;
