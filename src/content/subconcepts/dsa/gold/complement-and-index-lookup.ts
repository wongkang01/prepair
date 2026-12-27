// DSA-G2.3 Complement and Index Lookup.
import { py, type SubconceptInput } from "../../../schema";

/** The two views of a `first_rise` step: the levels with `j` and `need`, and the `where` table. */
function rise(
  levels: number[],
  j: number | null,
  need: number | null,
  where: [number, number][],
  lookedUp: number[] = [],
) {
  return [
    {
      type: "sequence" as const,
      arrays: [{ name: "levels", cells: levels, pointers: [{ name: "j", index: j }] }],
      vars: [{ name: "need", value: need }],
    },
    {
      type: "mapping" as const,
      tables: [{ kind: "dict" as const, name: "where", entries: where, highlight: lookedUp }],
    },
  ];
}

const A = [7, 2, 9, 4, 12];
const B = [10, 8, 6];
const C = [6, 1, 6];

export default {
  id: "dsa.arrays.complement-and-index-lookup",
  code: "DSA-G2.3",
  track: "dsa",
  tier: "gold",
  subtier: 2,
  pattern: "Arrays",
  name: "Complement and Index Lookup",
  summary:
    "Turn a search for a pair into one pass that asks, at each element, whether its partner has already gone by, with a dictionary from value to index that answers in O(1) on average.",
  buildsOn: [
    "dsa.arrays.hash-tracking",
    "dsa.lookup-structures.dictionaries-and-sets",
    "dsa.efficiency.big-o-from-code-structure",
  ],
  followedBy: [
    "dsa.two-pointers.converging-pointers",
    "dsa.prefix-sums.prefix-sum-with-a-hash-map",
  ],

  triggers: [
    "two numbers that add up to",
    "pair with difference",
    "return the indices",
    "maps one-to-one",
    "within k positions",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A question about pairs invites a nested loop that tries every pair, which is O(n squared). Turn it round: walk the input once, and at each element ask whether the partner it needs has already gone by. For a sum, the partner of `x` is the target minus `x`. For a difference `d`, it is `x - d` or `x + d`, depending on which may come first.",
      },
      {
        kind: "text",
        text: "A set can say whether the partner went by. When the answer must say where, keep a dictionary from value to index. Each step is two moves: look the partner up, then store the current value with its position. Walking `[25, 12, 18]` for a total of 30, the dictionary is `{25: 0, 12: 1}` when 18 looks for 12, and finds it at index 1.",
      },
      {
        kind: "text",
        text: "Look up first, then store. The other order goes wrong on one kind of input; work out which before you meet it.",
      },
      {
        kind: "text",
        text: "Storing a value that is already a key overwrites its index, so the dictionary holds the most recent position. If the earliest position is wanted, store only when the key is new.",
      },
      {
        kind: "text",
        text: "Some questions ask whether a mapping is one-to-one: each key has one partner, and each partner one key. That takes a dictionary in each direction, both checked before either is updated.",
      },
    ],
    links: [],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "partner-question",
        title: "The partner question",
        statement: 'Turn "find a pair" into "for each element, have I already seen its partner".',
        opening:
          '"Song lengths in seconds, unsorted, and a gap of 214 seconds to fill exactly with two songs. How do you find them without trying every pair, and which words told you?"',
        level4:
          '"Two songs that fill 214 is a pair that adds up to a target, so for each song x I ask whether a song of 214 minus x has already gone by. That turns the pair search into one pass with one lookup per song. I keep a dictionary from length to position, so each lookup is O(1) on average: O(n) time and O(n) space, against n(n - 1) / 2 checks for the nested loop. A 107-second song must not pair with itself, so I look up before I store. If the lengths were sorted and positions did not matter, two pointers from both ends would need no dictionary."',
        belowLevel4:
          "The player starts with a nested loop, or names a set and cannot say how the positions come back.",
      },
      {
        id: "lookup-then-store",
        title: "Lookup, then store",
        statement:
          "Store value to index in a dictionary, and check for the partner before storing the current element.",
        opening:
          '"Card numbers [31, 58, 31, 77, 31]. For each card, give the position of the most recent earlier copy. Say what is in your dictionary before each lookup."',
        level4:
          '"Before the first 31 the dictionary is empty, so no copy, and I store 31 at 0. Before 58 it is {31: 0}: no copy, store 58 at 1. Before the second 31 it finds 0, then I overwrite 31 with 2. Before 77 it is {31: 2, 58: 1}: no copy. Before the last 31 it finds 2. So the answers are -1, -1, 0, -1, 2. Overwriting is what keeps the most recent index; for the earliest I would store only new keys. Each card is one lookup and one store, so O(n) time and O(n) space."',
        belowLevel4:
          "The player stores first, or cannot say which index the dictionary holds after a repeat.",
        followUps: [
          {
            when: "The player says the dictionary keeps the first index it saw.",
            ask: '"Run `d[x] = j` twice with the same x. What does d[x] hold afterwards?"',
          },
        ],
      },
      {
        id: "no-self-pair",
        title: "No pairing with itself",
        statement:
          "Explain why checking before storing prevents an element from pairing with itself.",
        opening:
          '"The target is 46 and the list holds a single 23. What does your function report, and what would it report with the two steps the other way round?"',
        level4:
          '"Looking up first, the dictionary holds only earlier elements when I reach 23, so 23 is not there and no pair is reported, which is right. If I store first, 23 is already in the dictionary when I look up 46 minus 23, so it finds its own index and reports 23 paired with itself. With two 23s, looking up first pairs the second with the first, which is right. The other fix is to build the whole dictionary first and reject a match at the same index, but that is a second pass and an extra test on every lookup."',
        belowLevel4:
          "The player knows the order matters but cannot name the input that breaks the other order.",
      },
      {
        id: "two-way-mapping",
        title: "One-to-one, both ways",
        statement: "Keep two dictionaries to verify a one-to-one mapping in both directions.",
        opening:
          '"A log pairs country names with two-letter codes, with repeats. How do you check that it maps one-to-one, and why is one dictionary not enough?"',
        level4:
          '"I keep code_of, country to code, and country_of, code to country. For each entry, if the country already has a different code, or the code already has a different country, it is not one-to-one. Only then do I store both. One dictionary stops a key having two values, but two different countries could share a code and code_of would never notice, because they are different keys. Each entry is two lookups and two stores, so O(n) time and O(n) space. A repeated identical entry is fine and must not be reported."',
        belowLevel4:
          "The player checks one direction only, or treats any repeated entry as a clash.",
      },
      {
        id: "versus-two-pointers",
        title: "Against two pointers",
        statement:
          "Compare with the sorted two-pointer solution and say which one keeps the original indices.",
        opening:
          '"There are 3 million readings, memory is tight, and the caller only wants yes or no: do two readings add up to the limit? Which approach now, and what if the caller wanted the positions?"',
        level4:
          '"For yes or no I sort in place and walk two pointers in from both ends: O(n log n) time, and no second copy of the data, since the walk needs only two indices. The dictionary would cost O(n) time but 3 million entries of memory. Sorting moves the values, so the original positions are lost. If the caller wants positions, I either use the dictionary, which keeps them, or sort pairs of value and index, which costs O(n) extra space again. Edge case: a reading of exactly half the limit must not pair with itself; with two pointers, lo less than hi keeps the two positions different."',
        belowLevel4:
          "The player says two pointers is always better, or does not notice that sorting loses the indices.",
      },
    ],
  },

  drills: [
    {
      id: "partners-trace",
      type: "trace",
      title: "partners on five parcels",
      subskills: ["lookup-then-store", "partner-question"],
      prompt: [
        "A courier pairs parcels so that each pair weighs exactly `total`. For each parcel, `partners` gives the index of the most recent earlier parcel that would complete a pair with it, or -1.",
        "`where.get(need, -1)` gives the value stored for `need`, or -1 when `need` is not a key.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def partners(weights, total):
            where = {}
            out = []
            for j, w in enumerate(weights):
                need = total - w
                out.append(where.get(need, -1))
                where[w] = j
            return out

        print(partners([4, 11, 7, 4, 8], 15))
      `,
      checkpoints: [
        {
          question: "What is in `where` when `j` is 3, before line 6 runs?",
          answer: "`{4: 0, 11: 1, 7: 2}`",
          check: {
            kind: "value",
            expr: "where",
            expected: "{4: 0, 11: 1, 7: 2}",
            at: { line: 6, when: "j == 3" },
          },
        },
        {
          question: "What does line 6 append when `j` is 3?",
          answer: "`1`, the index of 11.",
          check: {
            kind: "value",
            expr: "where.get(need, -1)",
            expected: "1",
            at: { line: 6, when: "j == 3" },
          },
        },
        {
          question: "What is `need` when `j` is 4?",
          answer: "`7`",
          check: { kind: "value", expr: "need", expected: "7", at: { line: 6, when: "j == 4" } },
        },
        {
          question: "What is `where[4]` when the function returns?",
          answer: "`3`: the second 4 overwrote the index of the first.",
          check: { kind: "value", expr: "where[4]", expected: "3", at: { line: 8 } },
        },
        {
          question: "What is printed?",
          answer: "`[-1, 0, -1, 1, 2]`",
          check: { kind: "stdout", expected: "[-1, 0, -1, 1, 2]\n" },
        },
        {
          question: "For the last parcel, 8, say in words the question line 6 asks.",
          answer:
            "Has a parcel weighing 7 already gone by, and if so, where was the most recent one?",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "count-pairs",
      type: "trace",
      title: "Pairs counted two ways",
      subskills: ["partner-question"],
      prompt: [
        "Both functions count the index pairs `i < j` whose two values add up to `total`.",
        "`pairs_lookup` keeps a count dictionary, as in DSA-G2.2, and asks how many earlier values are the partner of the current one.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def pairs_brute(nums, total):
            found = 0
            for i in range(len(nums)):
                for j in range(i + 1, len(nums)):
                    if nums[i] + nums[j] == total:
                        found += 1
            return found

        def pairs_lookup(nums, total):
            found = 0
            count = {}
            for x in nums:
                found += count.get(total - x, 0)
                count[x] = count.get(x, 0) + 1
            return found

        data = [2, 9, 5, 2, 7, 4]
        print(pairs_brute(data, 11), pairs_lookup(data, 11))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`3 3`",
          check: { kind: "stdout", expected: "3 3\n" },
        },
        {
          question: "How many times does the comparison on line 5 run?",
          answer: "15: 5 + 4 + 3 + 2 + 1, one for each pair of positions.",
          check: { kind: "runs", line: 5, expected: 15 },
        },
        {
          question: "How many times does the lookup on line 13 run?",
          answer: "6, once per value.",
          check: { kind: "runs", line: 13, expected: 6 },
        },
        {
          question: "When `x` is the second 2, how much does line 13 add to `found`?",
          answer: "1: one 9 has gone by.",
          check: {
            kind: "value",
            expr: "count.get(total - x, 0)",
            expected: "1",
            at: { line: 13, when: "x == 2 and len(count) == 3" },
          },
        },
        {
          question: "For n values, give the cost of each function in Big-O, time and extra space.",
          answer:
            "`pairs_brute` makes n(n - 1) / 2 comparisons, O(n squared) time and O(1) extra space. `pairs_lookup` does one lookup and one store per value, O(n) time on average and O(n) extra space.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "store-first",
      type: "predict",
      title: "partners with the store first",
      subskills: ["no-self-pair"],
      prompt: [
        "This is `partners` with the two steps inside the loop the other way round.",
        "Give the output without running the code.",
      ],
      program: py`
        def partners(weights, total):
            where = {}
            out = []
            for j, w in enumerate(weights):
                where[w] = j
                out.append(where.get(total - w, -1))
            return out

        print(partners([6, 2, 9, 6], 12))
        print(partners([5, 3], 8))
      `,
      expected: { kind: "prints", stdout: "[0, -1, -1, 3]\n[-1, 0]\n" },
      explanation: [
        "Each 6 is stored before the lookup, and 12 minus 6 is 6, so each 6 finds its own index: 0, then 3.",
        "The real pair, the two 6s at indices 0 and 3, is never reported: by the time the second 6 looks, its own index has overwritten the first.",
        "The second call is right, because neither 5 nor 3 is half of 8. The bug shows only when the target is twice an element.",
      ],
    },
    {
      id: "two-pass",
      type: "predict",
      title: "A dictionary built in advance",
      subskills: ["no-self-pair", "lookup-then-store"],
      prompt: [
        "`has_pair` builds its whole dictionary first, with a comprehension, then looks up each partner.",
        "Give the output without running the code.",
      ],
      program: py`
        def has_pair(nums, total):
            last = {x: i for i, x in enumerate(nums)}
            for i, x in enumerate(nums):
                j = last.get(total - x)
                if j is not None and j != i:
                    return True
            return False

        print(has_pair([7, 3], 14))
        print(has_pair([7, 3, 7], 14))
        print({x: i for i, x in enumerate([7, 3, 7])})
      `,
      expected: { kind: "prints", stdout: "False\nTrue\n{7: 2, 3: 1}\n" },
      explanation: [
        "With one 7, the lookup for 14 minus 7 finds index 0, the 7 itself, and `j != i` rejects it.",
        "With two 7s, the comprehension keeps the last index, 2, so the 7 at index 0 finds a different position.",
        "Because the dictionary already holds every value, this version needs the `j != i` test. Looking up before storing, in one pass, needs no such test.",
      ],
      followUps: [
        {
          question: "Change line 5 to `if j is not None:`. What is printed now?",
          line: 5,
          replacement: "if j is not None:",
          expected: { kind: "prints", stdout: "True\nTrue\n{7: 2, 3: 1}\n" },
        },
      ],
    },
    {
      id: "close-repeat",
      type: "implement",
      title: "close_repeat(badges, k)",
      subskills: ["lookup-then-store"],
      prompt: [
        "A door reader logs badge numbers in the order they are scanned. A badge scanned twice within a few scans usually means the reader double-read it.",
        "Write `close_repeat(badges, k)`, which returns the index of the first scan whose badge was also scanned at most `k` positions earlier, or -1 if there is none. Use one pass and a dictionary.",
      ],
      starter: py`
        def close_repeat(badges, k):
            pass
      `,
      tests: [
        { call: "close_repeat([5, 8, 5, 2], 2)", expected: "2" },
        { call: "close_repeat([5, 8, 1, 5], 2)", expected: "-1" },
        { call: "close_repeat([4, 9, 1, 4, 6, 4], 2)", expected: "5" },
        { call: "close_repeat([], 3)", expected: "-1" },
        { call: "close_repeat([7], 0)", expected: "-1" },
        { call: "close_repeat([3, 3], 0)", expected: "-1" },
        { call: "close_repeat([3, 3], 1)", expected: "1" },
      ],
      reference: py`
        def close_repeat(badges, k):
            last = {}
            for j, b in enumerate(badges):
                if b in last and j - last[b] <= k:
                    return j
                last[b] = j
            return -1
      `,
      wrong: [
        {
          why: "Keeps the first index of each badge, so a repeat close to a later scan is measured from the first scan and missed.",
          code: py`
            def close_repeat(badges, k):
                first = {}
                for j, b in enumerate(badges):
                    if b in first and j - first[b] <= k:
                        return j
                    if b not in first:
                        first[b] = j
                return -1
          `,
        },
        {
          why: "Stores before checking, so every badge finds itself at distance 0 and the first scan is returned.",
          code: py`
            def close_repeat(badges, k):
                last = {}
                for j, b in enumerate(badges):
                    last[b] = j
                    if j - last[b] <= k:
                        return j
                return -1
          `,
        },
        {
          why: "Uses `<` instead of `<=`, so a repeat exactly `k` positions back is missed.",
          code: py`
            def close_repeat(badges, k):
                last = {}
                for j, b in enumerate(badges):
                    if b in last and j - last[b] < k:
                        return j
                    last[b] = j
                return -1
          `,
        },
        {
          why: "Uses a set, which knows that a badge was seen but not where, so it reports the first repeat at any distance.",
          code: py`
            def close_repeat(badges, k):
                seen = set()
                for j, b in enumerate(badges):
                    if b in seen:
                        return j
                    seen.add(b)
                return -1
          `,
        },
      ],
    },
    {
      id: "first-clash",
      type: "trace",
      title: "first_clash on a key-card log",
      subskills: ["two-way-mapping"],
      prompt: [
        "A hotel logs which guest opened which room. Each guest should use one room, and each room should be used by one guest. `first_clash` returns the index of the first entry that breaks either rule, or -1.",
        "`for i, (guest, room) in enumerate(log)` unpacks each pair as it goes.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def first_clash(log):
            room_of = {}
            guest_of = {}
            for i, (guest, room) in enumerate(log):
                if guest in room_of and room_of[guest] != room:
                    return i
                if room in guest_of and guest_of[room] != guest:
                    return i
                room_of[guest] = room
                guest_of[room] = guest
            return -1

        log = [("ana", 12), ("ben", 14), ("ana", 12), ("cy", 14), ("ben", 15)]
        print(first_clash(log))
      `,
      checkpoints: [
        {
          question: "What is in `room_of` when `i` is 3, before line 5 runs?",
          answer: '`{"ana": 12, "ben": 14}`',
          check: {
            kind: "value",
            expr: "room_of",
            expected: '{"ana": 12, "ben": 14}',
            at: { line: 5, when: "i == 3" },
          },
        },
        {
          question: "What is in `guest_of` when `i` is 3, before line 5 runs?",
          answer: '`{12: "ana", 14: "ben"}`',
          check: {
            kind: "value",
            expr: "guest_of",
            expected: '{12: "ana", 14: "ben"}',
            at: { line: 5, when: "i == 3" },
          },
        },
        {
          question: "Does entry 2, a repeat of entry 0, cause a clash?",
          answer: "No: ana already has room 12 and room 12 already has ana, so both checks pass.",
          check: {
            kind: "value",
            expr: "(guest in room_of and room_of[guest] != room) or (room in guest_of and guest_of[room] != guest)",
            expected: "False",
            at: { line: 5, when: "i == 2" },
          },
        },
        {
          question: "What is printed?",
          answer: "`3`",
          check: { kind: "stdout", expected: "3\n" },
        },
        {
          question: "Which return statement ends the call, line 6 or line 8?",
          answer: "Line 8: cy is new to `room_of`, but room 14 already belongs to ben.",
          check: {
            kind: "value",
            expr: "next_line",
            expected: "8",
            at: { line: 7, when: "i == 3", moment: "after" },
          },
        },
        {
          question:
            "Delete lines 7, 8 and 10, so only `room_of` is kept. What is printed then, and why?",
          answer:
            "`4`. Entry 3 now passes, because `room_of` never asks who else has room 14. The first clash it can see is ben moving to room 15.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "one-way-only",
      type: "predict",
      title: "Trains and platforms, one dictionary",
      subskills: ["two-way-mapping"],
      prompt: [
        "Each train should use one platform, and each platform one train. `one_way_ok` is meant to say whether a log keeps both rules.",
        "Give the output without running the code.",
      ],
      program: py`
        def one_way_ok(log):
            platform_of = {}
            for train, platform in log:
                if train in platform_of and platform_of[train] != platform:
                    return False
                platform_of[train] = platform
            return True

        print(one_way_ok([("t1", 3), ("t2", 3)]))
        print(one_way_ok([("t1", 3), ("t1", 5)]))
        print(one_way_ok([("t1", 3), ("t2", 5), ("t1", 3)]))
      `,
      expected: { kind: "prints", stdout: "True\nFalse\nTrue\n" },
      explanation: [
        "The first log breaks the rule, since two trains share platform 3, but `platform_of` has different keys for t1 and t2, so nothing clashes.",
        "The second log gives t1 two platforms, which is exactly what one dictionary can see.",
        "The third log repeats an entry, which is allowed.",
        "Catching two trains on one platform needs a second dictionary, from platform to train, checked the same way.",
      ],
    },
    {
      id: "decoder",
      type: "implement",
      title: "decoder(pairs)",
      subskills: ["two-way-mapping"],
      prompt: [
        "A spy's notebook lists `(plain, code)` word pairs as they were used, with repeats. The code is only usable if it is one-to-one: each plain word always gets the same code word, and no two plain words share a code word.",
        "Write `decoder(pairs)`, which returns a dictionary from code word to plain word, or raises `ValueError` if the pairs are not one-to-one.",
      ],
      starter: py`
        def decoder(pairs):
            pass
      `,
      tests: [
        {
          call: 'decoder([("sun", "x1"), ("moon", "q7"), ("sun", "x1")])',
          expected: '{"x1": "sun", "q7": "moon"}',
        },
        { call: "decoder([])", expected: "{}" },
        { call: 'decoder([("sun", "x1"), ("sun", "q7")])', raises: "ValueError" },
        { call: 'decoder([("sun", "x1"), ("moon", "x1")])', raises: "ValueError" },
        {
          call: 'decoder([("a", "b"), ("c", "a")])',
          expected: '{"b": "a", "a": "c"}',
        },
      ],
      reference: py`
        def decoder(pairs):
            code_of = {}
            plain_of = {}
            for plain, code in pairs:
                if plain in code_of and code_of[plain] != code:
                    raise ValueError("a plain word has two codes")
                if code in plain_of and plain_of[code] != plain:
                    raise ValueError("a code word has two meanings")
                code_of[plain] = code
                plain_of[code] = plain
            return plain_of
      `,
      wrong: [
        {
          why: "Checks only from plain to code, so two plain words that share a code word go through.",
          code: py`
            def decoder(pairs):
                code_of = {}
                plain_of = {}
                for plain, code in pairs:
                    if plain in code_of and code_of[plain] != code:
                        raise ValueError("a plain word has two codes")
                    code_of[plain] = code
                    plain_of[code] = plain
                return plain_of
          `,
        },
        {
          why: "Checks only from code to plain, so a plain word with two code words goes through.",
          code: py`
            def decoder(pairs):
                plain_of = {}
                for plain, code in pairs:
                    if code in plain_of and plain_of[code] != plain:
                        raise ValueError("a code word has two meanings")
                    plain_of[code] = plain
                return plain_of
          `,
        },
        {
          why: "Treats any word seen before as a clash, so a repeated identical pair raises.",
          code: py`
            def decoder(pairs):
                code_of = {}
                plain_of = {}
                for plain, code in pairs:
                    if plain in code_of or code in plain_of:
                        raise ValueError("seen before")
                    code_of[plain] = code
                    plain_of[code] = plain
                return plain_of
          `,
        },
        {
          why: "Mixes plain and code words in one dictionary, so a word used as both a plain word and a code word looks like a clash.",
          code: py`
            def decoder(pairs):
                partner = {}
                for plain, code in pairs:
                    if partner.get(plain, code) != code or partner.get(code, plain) != plain:
                        raise ValueError("not one-to-one")
                    partner[plain] = code
                    partner[code] = plain
                return {code: plain for plain, code in pairs}
          `,
        },
      ],
    },
    {
      id: "sorted-copy",
      type: "trace",
      title: "pair_values on a sorted copy",
      subskills: ["versus-two-pointers"],
      prompt: [
        "`pair_values` finds two prices that add up to `total` by sorting a copy and walking one index in from each end of it, the method of DSA-G3.1. `sorted` returns a new list and leaves `nums` as it was.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        def pair_values(nums, total):
            s = sorted(nums)
            lo, hi = 0, len(s) - 1
            while lo < hi:
                pair = s[lo] + s[hi]
                if pair == total:
                    return s[lo], s[hi]
                if pair < total:
                    lo += 1
                else:
                    hi -= 1
            return None

        prices = [13, 4, 9, 21, 6]
        print(pair_values(prices, 19))
        print(prices)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`(6, 13)`, then `[13, 4, 9, 21, 6]`.",
          check: { kind: "stdout", expected: "(6, 13)\n[13, 4, 9, 21, 6]\n" },
        },
        {
          question: "How many sums does line 5 compute?",
          answer: "3: 4 + 21, then 4 + 13, then 6 + 13.",
          check: { kind: "runs", line: 5, expected: 3 },
        },
        {
          question: "What are `lo` and `hi` when the function returns?",
          answer: "`1` and `3`, positions in the sorted copy.",
          check: { kind: "value", expr: "(lo, hi)", expected: "(1, 3)", at: { line: 7 } },
        },
        {
          question:
            "At which positions of `prices` do `s[lo]` and `s[hi]` sit when `pair_values` returns, in that order?",
          answer: "6 is at index 4 and 13 at index 0. Neither matches `lo` or `hi`.",
          check: {
            kind: "value",
            expr: "(prices.index(s[lo]), prices.index(s[hi]))",
            expected: "(4, 0)",
            at: { line: 7 },
          },
        },
        {
          question:
            "Give the time and extra space of this version and of a value-to-index dictionary. Which one can return the original positions?",
          answer:
            "This version is O(n log n) time for the sort, and O(n) extra space for the copy; the walk itself needs only two indices. The dictionary is O(n) time on average and O(n) space. Only the dictionary keeps the original positions; sorting moves the values.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "name-the-lookup",
      type: "trigger",
      title: "Set, count or index",
      subskills: ["partner-question", "versus-two-pointers"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A fitness app stores one step total per day, in date order. Find a pair with difference of exactly 2,000 steps and return the indices of the two days.",
          answer: "Complement and index lookup",
          subconcept: "dsa.arrays.complement-and-index-lookup",
          why: '"Pair with difference" means each day looks for an earlier total 2,000 above or below it, and "return the indices" needs positions, so a value-to-index dictionary.',
        },
        {
          text: "A parcel scanner sometimes reads the same label twice. Flag any label that comes round again within k positions of its last scan, and say how many positions ago that was.",
          answer: "Complement and index lookup",
          subconcept: "dsa.arrays.complement-and-index-lookup",
          why: '"Within k positions" needs where the label was last seen, not just whether: a dictionary from label to its latest index.',
        },
        {
          text: "A school's locker list pairs students with lockers, with repeats. Check that it maps one-to-one: no student holds two lockers and no locker has two students. For any clash, name the earlier pair it clashes with.",
          answer: "Complement and index lookup",
          subconcept: "dsa.arrays.complement-and-index-lookup",
          why: '"Maps one-to-one" needs a dictionary in each direction, so the earlier partner can be read back.',
        },
        {
          text: "Coins drop into a vending machine one at a time. For each coin, say which earlier coin, if any, makes two numbers that add up to 50 with it.",
          answer: "Complement and index lookup",
          subconcept: "dsa.arrays.complement-and-index-lookup",
          why: '"Two numbers that add up to", on input that arrives unsorted, and "which earlier coin" asks for a position, which a set cannot give.',
        },
        {
          text: "A café wants the number of distinct customers who used a loyalty card this week, from the list of card numbers scanned.",
          answer: "Hash tracking",
          subconcept: "dsa.arrays.hash-tracking",
          why: '"Distinct" needs only whether each card was seen, not how often or where, so a set, DSA-G2.1.',
        },
        {
          text: "A teacher wants to know how many times each word appears in an essay.",
          answer: "Frequency counting",
          subconcept: "dsa.arrays.frequency-counting",
          why: '"How many times" needs a count per word, DSA-G2.2.',
        },
        {
          text: "Ticket prices are listed sorted from cheapest to dearest. Say whether some pair of tickets costs exactly 40 together.",
          answer: "Converging pointers",
          subconcept: "dsa.two-pointers.converging-pointers",
          why: '"Sorted" together with "pair", and only yes or no is wanted, so two pointers from both ends need no dictionary, DSA-G3.1.',
        },
        {
          text: "A bank lists daily balance changes, some negative. Find the number of subarrays that sum to k.",
          answer: "Prefix sum with a hash map",
          subconcept: "dsa.prefix-sums.prefix-sum-with-a-hash-map",
          why: '"Number of subarrays that sum to k" looks up earlier running totals, not earlier single values, DSA-D9.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "input", type: "sequence" },
      { id: "where", type: "mapping" },
    ],
    programs: [
      {
        id: "first-rise",
        code: py`
          def first_rise(levels, gap):
              where = {}
              for j, x in enumerate(levels):
                  need = x - gap
                  if need in where:
                      return where[need], j
                  where[x] = j
              return None
        `,
        bind: [
          {
            type: "sequence",
            arrays: [{ expr: "levels", pointers: [{ name: "j", expr: "loop_index(3)" }] }],
            vars: [{ name: "need", expr: "need" }],
          },
          { type: "mapping", tables: [{ kind: "dict", expr: "where" }] },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "levels = [7, 2, 9, 4, 12], gap = 5",
        program: "first-rise",
        call: "first_rise([7, 2, 9, 4, 12], 5)",
        lines: "all",
        steps: [
          { line: 2, caption: "Start with an empty table.", views: rise(A, null, null, []) },
          { line: 3, caption: "Take 7 at index 0.", views: rise(A, 0, null, []) },
          { line: 4, caption: "A rise of 5 to 7 needs an earlier 2.", views: rise(A, 0, 2, []) },
          {
            line: 5,
            caption: "No 2 has gone by. The 2 at index 1 comes later, which would be a fall.",
            result: { expr: "need in where", value: false },
            views: rise(A, 0, 2, []),
          },
          { line: 7, caption: "Store 7 at index 0.", views: rise(A, 0, 2, [[7, 0]]) },
          { line: 3, caption: "Take 2 at index 1.", views: rise(A, 1, 2, [[7, 0]]) },
          { line: 4, caption: "It needs an earlier -3.", views: rise(A, 1, -3, [[7, 0]]) },
          {
            line: 5,
            caption: "No -3 in the table.",
            result: { expr: "need in where", value: false },
            views: rise(A, 1, -3, [[7, 0]]),
          },
          {
            line: 7,
            caption: "Store 2 at index 1.",
            views: rise(A, 1, -3, [
              [7, 0],
              [2, 1],
            ]),
          },
          {
            line: 3,
            caption: "Take 9 at index 2.",
            views: rise(A, 2, -3, [
              [7, 0],
              [2, 1],
            ]),
          },
          {
            line: 4,
            caption: "It needs an earlier 4.",
            views: rise(A, 2, 4, [
              [7, 0],
              [2, 1],
            ]),
          },
          {
            line: 5,
            caption: "No 4 yet: it comes next.",
            result: { expr: "need in where", value: false },
            views: rise(A, 2, 4, [
              [7, 0],
              [2, 1],
            ]),
          },
          {
            line: 7,
            caption: "Store 9 at index 2.",
            views: rise(A, 2, 4, [
              [7, 0],
              [2, 1],
              [9, 2],
            ]),
          },
          {
            line: 3,
            caption: "Take 4 at index 3.",
            views: rise(A, 3, 4, [
              [7, 0],
              [2, 1],
              [9, 2],
            ]),
          },
          {
            line: 4,
            caption: "It needs an earlier -1.",
            views: rise(A, 3, -1, [
              [7, 0],
              [2, 1],
              [9, 2],
            ]),
          },
          {
            line: 5,
            caption: "No -1 in the table.",
            result: { expr: "need in where", value: false },
            views: rise(A, 3, -1, [
              [7, 0],
              [2, 1],
              [9, 2],
            ]),
          },
          {
            line: 7,
            caption: "Store 4 at index 3.",
            views: rise(A, 3, -1, [
              [7, 0],
              [2, 1],
              [9, 2],
              [4, 3],
            ]),
          },
          {
            line: 3,
            caption: "Take 12 at index 4.",
            views: rise(A, 4, -1, [
              [7, 0],
              [2, 1],
              [9, 2],
              [4, 3],
            ]),
          },
          {
            line: 4,
            caption: "It needs an earlier 7.",
            ask: {
              kind: "value",
              prompt: "Which earlier level would 12 need?",
              answer: "7",
              check: { expr: "need", expected: "7" },
            },
            views: rise(A, 4, 7, [
              [7, 0],
              [2, 1],
              [9, 2],
              [4, 3],
            ]),
          },
          {
            line: 5,
            caption: "7 is in the table.",
            result: { expr: "need in where", value: true },
            ask: {
              kind: "value",
              prompt: "At which index does the table say 7 was seen?",
              answer: "0",
              check: { expr: "where[need]", expected: "0" },
            },
            views: rise(
              A,
              4,
              7,
              [
                [7, 0],
                [2, 1],
                [9, 2],
                [4, 3],
              ],
              [7],
            ),
          },
          {
            line: 6,
            caption: "Return (0, 4): the level rose by 5 from index 0 to index 4.",
            returns: [0, 4],
            views: rise(
              A,
              4,
              7,
              [
                [7, 0],
                [2, 1],
                [9, 2],
                [4, 3],
              ],
              [7],
            ),
          },
        ],
      },
      {
        id: "B",
        label: "levels = [10, 8, 6], gap = 2",
        program: "first-rise",
        call: "first_rise([10, 8, 6], 2)",
        lines: "all",
        steps: [
          { line: 2, caption: "Start with an empty table.", views: rise(B, null, null, []) },
          { line: 3, caption: "Take 10 at index 0.", views: rise(B, 0, null, []) },
          { line: 4, caption: "It needs an earlier 8.", views: rise(B, 0, 8, []) },
          {
            line: 5,
            caption: "The table is empty.",
            result: { expr: "need in where", value: false },
            views: rise(B, 0, 8, []),
          },
          { line: 7, caption: "Store 10 at index 0.", views: rise(B, 0, 8, [[10, 0]]) },
          { line: 3, caption: "Take 8 at index 1.", views: rise(B, 1, 8, [[10, 0]]) },
          { line: 4, caption: "It needs an earlier 6.", views: rise(B, 1, 6, [[10, 0]]) },
          {
            line: 5,
            caption: "No 6. The 10 before it is 2 higher, which is a fall, not a rise.",
            result: { expr: "need in where", value: false },
            ask: {
              kind: "choice",
              prompt: "Does 8 pair with the 10 before it?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "need in where", expected: "False" },
            },
            views: rise(B, 1, 6, [[10, 0]]),
          },
          {
            line: 7,
            caption: "Store 8 at index 1.",
            views: rise(B, 1, 6, [
              [10, 0],
              [8, 1],
            ]),
          },
          {
            line: 3,
            caption: "Take 6 at index 2.",
            views: rise(B, 2, 6, [
              [10, 0],
              [8, 1],
            ]),
          },
          {
            line: 4,
            caption: "It needs an earlier 4.",
            views: rise(B, 2, 4, [
              [10, 0],
              [8, 1],
            ]),
          },
          {
            line: 5,
            caption: "No 4 in the table.",
            result: { expr: "need in where", value: false },
            views: rise(B, 2, 4, [
              [10, 0],
              [8, 1],
            ]),
          },
          {
            line: 7,
            caption: "Store 6 at index 2.",
            views: rise(B, 2, 4, [
              [10, 0],
              [8, 1],
              [6, 2],
            ]),
          },
          {
            line: 3,
            caption: "No levels are left, so the loop ends.",
            views: rise(B, null, 4, [
              [10, 0],
              [8, 1],
              [6, 2],
            ]),
          },
          {
            line: 8,
            caption: "Return None: the level only fell.",
            returns: null,
            views: rise(B, null, 4, [
              [10, 0],
              [8, 1],
              [6, 2],
            ]),
          },
        ],
      },
      {
        id: "C",
        label: "levels = [6, 1, 6], gap = 0",
        program: "first-rise",
        call: "first_rise([6, 1, 6], 0)",
        lines: "all",
        steps: [
          { line: 2, caption: "Start with an empty table.", views: rise(C, null, null, []) },
          { line: 3, caption: "Take 6 at index 0.", views: rise(C, 0, null, []) },
          { line: 4, caption: "A gap of 0 needs an earlier 6.", views: rise(C, 0, 6, []) },
          {
            line: 5,
            caption: "The table is still empty, so this 6 cannot find itself.",
            result: { expr: "need in where", value: false },
            ask: {
              kind: "choice",
              prompt: "Is `need in where` True or False?",
              options: ["True", "False"],
              answer: "False",
              check: { expr: "need in where", expected: "False" },
            },
            views: rise(C, 0, 6, []),
          },
          { line: 7, caption: "Only now store 6 at index 0.", views: rise(C, 0, 6, [[6, 0]]) },
          { line: 3, caption: "Take 1 at index 1.", views: rise(C, 1, 6, [[6, 0]]) },
          { line: 4, caption: "It needs an earlier 1.", views: rise(C, 1, 1, [[6, 0]]) },
          {
            line: 5,
            caption: "No 1 in the table.",
            result: { expr: "need in where", value: false },
            views: rise(C, 1, 1, [[6, 0]]),
          },
          {
            line: 7,
            caption: "Store 1 at index 1.",
            views: rise(C, 1, 1, [
              [6, 0],
              [1, 1],
            ]),
          },
          {
            line: 3,
            caption: "Take the second 6, at index 2.",
            views: rise(C, 2, 1, [
              [6, 0],
              [1, 1],
            ]),
          },
          {
            line: 4,
            caption: "It needs an earlier 6.",
            views: rise(C, 2, 6, [
              [6, 0],
              [1, 1],
            ]),
          },
          {
            line: 5,
            caption: "The first 6 is in the table.",
            result: { expr: "need in where", value: true },
            views: rise(
              C,
              2,
              6,
              [
                [6, 0],
                [1, 1],
              ],
              [6],
            ),
          },
          {
            line: 6,
            caption: "Return (0, 2): two different positions.",
            returns: [0, 2],
            views: rise(
              C,
              2,
              6,
              [
                [6, 0],
                [1, 1],
              ],
              [6],
            ),
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 1,
      title: "Two Sum",
      url: "https://leetcode.com/problems/two-sum/",
      difficulty: "easy",
      lists: ["NC", "TI"],
      reason: "The partner lookup, storing each value with its index.",
    },
    {
      order: 2,
      number: 205,
      title: "Isomorphic Strings",
      url: "https://leetcode.com/problems/isomorphic-strings/",
      difficulty: "easy",
      lists: ["TI"],
      reason: "A mapping that must be checked in both directions.",
    },
  ],

  defence: [
    '"Why a dictionary here and not a set?"',
    '"Why do you look up before you store? Give me an input where the other order goes wrong."',
    '"What are the time and space costs, and what would the sorted two-pointer version cost?"',
    '"If the same value appears three times, which index does your dictionary hold, and is the answer still right?"',
  ],
} satisfies SubconceptInput;
