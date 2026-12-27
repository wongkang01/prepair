// DSA-B2.2 Strings, Lists and Tuples: the first Bronze 2 subconcept.
import { py, type SubconceptInput } from "../../../schema";

/** The edit-queue view: the queue, the slice taken from it, and the name popped off it. */
function queueView(
  queue: string[],
  front: string[],
  gone: string | null,
  highlight: number[] = [],
) {
  return {
    type: "sequence" as const,
    arrays: [
      { name: "queue", cells: queue, pointers: [], highlight },
      { name: "front", cells: front, pointers: [] },
    ],
    vars: [{ name: "gone", value: gone }],
  };
}

/** The cut-a-word view: the locked string, with the slice a step reads shaded, and the five results. */
function wordView(word: string, parts: (string | null)[], highlight: number[] = []) {
  const names = ["head", "tail", "middle", "back", "loud"];
  return {
    type: "sequence" as const,
    arrays: [{ name: "word", cells: [...word], pointers: [], highlight, locked: true }],
    vars: names.map((name, i) => ({ name, value: parts[i] ?? null })),
  };
}

export default {
  id: "dsa.sequences.lists-and-tuples",
  code: "DSA-B2.2",
  track: "dsa",
  tier: "bronze",
  subtier: 2,
  pattern: "Sequences",
  name: "Strings, Lists and Tuples",
  summary:
    "Index and slice strings, lists and tuples, know which of them can change, predict what each list method and string method gives back, and pick a list or a tuple for a piece of data.",
  buildsOn: [
    "dsa.values-and-control-flow.values-types-and-operators",
    "dsa.values-and-control-flow.loops-and-accumulators",
  ],
  followedBy: [
    "dsa.sequences.mutability-and-aliasing",
    "dsa.lookup-structures.dictionaries-and-sets",
    "dsa.python-in-depth.comprehensions-and-iteration-tools",
    "dsa.matrices.matrix-index-manipulation",
    "dsa.two-pointers.converging-pointers",
    "dsa.abstract-data-types.stack-and-queue-adts",
  ],

  triggers: [
    "character at position",
    "substring",
    "collection that grows",
    "fixed record",
    "use as a dictionary key",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Strings, lists and tuples are sequences. Positions count from 0 at the left and from -1 at the right. `s[a:b]` takes positions `a` up to but not including `b`; leave out `a` to start at the front, or `b` to run to the end. A third number is a step, and -1 walks backwards.",
      },
      {
        kind: "text",
        text: "A list can change after it is made. Assigning to a position of a string or a tuple raises `TypeError`, though the name can be rebound to a new one. A string method returns a new string.",
      },
      {
        kind: "text",
        text: "`append(x)` adds one item at the end and `extend(seq)` adds each item of `seq`. `insert(i, x)` puts `x` at `i` and moves the rest along. `pop(i)` removes the item at `i` and returns it; with no `i`, the last. `+` and slicing build new lists.",
      },
      {
        kind: "text",
        text: "`split()` cuts a string into words at runs of spaces, or at a separator you give it. `sep.join(words)` glues strings with `sep` between them. `strip()` drops spaces at both ends, and `x in s` asks whether `x` is a substring of `s`.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          harbour = "harbour"
          print(harbour[-2], harbour[1:4], harbour[::2])   # u arb hror
          print("/".join(["10", "04"]))                    # 10/04
          city, year = ("Oslo", 1049)
        `,
      },
      {
        kind: "text",
        text: "A tuple is a fixed record that unpacks into names. A tuple can be a dictionary key and a list cannot. Use a list for a collection that grows, and a tuple for a record whose parts each mean something fixed.",
      },
    ],
    links: [
      {
        title: "Python tutorial: An Informal Introduction to Python",
        url: "https://docs.python.org/3/tutorial/introduction.html",
        note: "the sections on text and on lists",
      },
      {
        title: "Python tutorial: Data Structures",
        url: "https://docs.python.org/3/tutorial/datastructures.html",
        note: "the sections More on Lists and Tuples and Sequences",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "index-and-slice",
        title: "Index and slice",
        statement: "Index and slice any sequence with positive, negative and omitted bounds.",
        opening: '"`s` is `"marmalade"`. What are `s[-4]`, `s[2:-3]`, `s[:3]` and `s[6:]`?"',
        level4:
          '"Positions run from 0 to 8, and -1 is the last letter, so `s[-4]` is position 5, `l`. A slice stops before its end, so `s[2:-3]` is positions 2 to 5, `rmal`. With the start left out I begin at 0, so `s[:3]` is `mar`, and with the end left out I run to the end, so `s[6:]` is `ade`. The length of `s[a:b]` is b minus a when both are in range, which is a quick check. The edge case: a slice past the end is cut short, so `s[9:12]` is the empty string, but `s[9]` raises IndexError. The same rules work on a list or a tuple; only the type of the result changes."',
        belowLevel4:
          "The player includes the end position of a slice, or counts negative positions from -0.",
        followUps: [
          {
            when: "The player includes the end position.",
            ask: '"How many letters does `s[2:4]` have? Name them."',
          },
        ],
      },
      {
        id: "what-can-change",
        title: "What can change",
        statement: "State which sequences can change: a list can, and a string and a tuple cannot.",
        opening:
          '"Which of these run, and which raise: `t = (8, 1, 6)` then `t[1] = 2`; `w = "kite"` then `w[0] = "b"`; `n = [8, 1, 6]` then `n[1] = 2`?"',
        level4:
          '"Only the list one runs: a list can change in place, so `n` becomes `[8, 2, 6]`. A tuple and a string cannot change after they are made, so both item assignments raise TypeError. To get a changed string I build a new one and rebind the name, `w = "b" + w[1:]`, which copies the other three letters. The same goes for a tuple: `t = t[:1] + (2,) + t[2:]`. Rebinding is allowed, because the name moves to a new object; the old one is untouched."',
        belowLevel4:
          "The player thinks a tuple can be changed like a list, or that `w = w.upper()` changes the original string.",
        followUps: [
          {
            when: "The player says rebinding `w` changes the string.",
            ask: '"After `old = w` and then `w = "b" + w[1:]`, what is `old`?"',
          },
        ],
      },
      {
        id: "list-operations",
        title: "List methods and +",
        statement:
          "Predict the result of `append`, `extend`, `insert`, `pop` and `+` on a list, and explain that a slice is a new list.",
        opening:
          '"`v = [5, 3]`. What is `v` after `v.extend([7, 7])`, then `v.insert(0, 1)`, then `v.pop(2)`? What does `v + [4]` do to `v`?"',
        level4:
          '"`extend` adds each item, so `[5, 3, 7, 7]`. `insert(0, 1)` puts 1 at the front and moves the rest along: `[1, 5, 3, 7, 7]`. `pop(2)` removes and returns the item at position 2, the 3, leaving `[1, 5, 7, 7]`. `v + [4]` builds a new list of five items and leaves `v` alone, so unless I bind it to a name it is lost. `append` and `extend` change the list and return None, so `v = v.append(4)` loses my list. `append([7, 7])` would add one item, a list. Inserting at the front moves every item along, so for n items it does n moves, where `append` does none. A slice like `v[:2]` is a new list too, so changing it never touches `v`."',
        belowLevel4:
          "The player mixes up `append` and `extend`, or thinks `+` or a slice changes the original list.",
        followUps: [
          {
            when: "The player says `v + [4]` changes `v`.",
            ask: '"What does `print(len(v))` show straight after `v + [4]`?"',
          },
        ],
      },
      {
        id: "string-methods",
        title: "String methods",
        statement:
          "Explain why a string method returns a new string, and use `split`, `join`, `strip` and `in`.",
        opening:
          '"`line` is `"  owl, wren ,hawk "`. Make a list of the three names with no spaces, then join them with `" / "`. Why does `line.strip()` on a line by itself change nothing?"',
        level4:
          '"`line.split(",")` gives three pieces with spaces round them, and I strip each piece in a loop, which gives `owl`, `wren` and `hawk`. `" / ".join(names)` puts the separator only between them: `owl / wren / hawk`. `line.strip()` alone does nothing useful, because a string cannot change: the method builds a new string and returns it, and with no name bound to it the result is thrown away. I write `line = line.strip()` instead. Splitting with no argument would keep the commas stuck to the words, so I pick the separator the data uses. Each method walks the string once, so the work grows with its length. `in` asks about a substring and is case-sensitive, so `"Owl" in line` is False."',
        belowLevel4:
          "The player expects `line.strip()` to change `line`, or calls `join` on the list instead of on the separator.",
        followUps: [
          {
            when: 'The player writes `names.join(" / ")`.',
            ask: '"Which object owns `join`: the separator or the list? What does the error say when you try it the other way?"',
          },
        ],
      },
      {
        id: "tuple-packing",
        title: "Tuples: pack, unpack, key",
        statement: "Pack and unpack tuples, and say why a tuple can be a dictionary key.",
        opening:
          '"`box = (40, 25, 10)`. Unpack it into three names. Why can `box` be a dictionary key when `[40, 25, 10]` cannot?"',
        level4:
          '"`length, width, height = box` binds the three names in order. The number of names must match the number of items, or Python raises ValueError. `a, b = b, a` packs the right side into a tuple first, then unpacks it, which is why it swaps. A dictionary finds a key by its value, so a key must never change while it is stored; a tuple cannot change, so it is safe, and a list can, so Python refuses it with TypeError. Two equal tuples are the same key, so `(40, 25, 10)` typed again finds the same entry. If a tuple holds a list inside it, it can no longer be a key either."',
        belowLevel4:
          "The player says tuples are keys because they are faster, or cannot say what happens when the counts do not match.",
        followUps: [
          {
            when: "The player cannot say why a list is refused.",
            ask: '"If a list key were changed after it was stored, where would the dictionary look for it?"',
          },
        ],
      },
      {
        id: "list-or-tuple",
        title: "List or tuple",
        statement: "Choose a list or a tuple for a described piece of data.",
        opening:
          '"You store a chess move as a from-square and a to-square, and a game as all its moves so far. List or tuple for each, and why?"',
        level4:
          '"A move is a tuple: it always has exactly two parts, each with a fixed meaning, and a move never changes once it is made. A tuple also lets me unpack it as `start, end = move` and use it as a dictionary key, say to count how often each move is played. The game is a list of moves, because it grows by one each turn, and I may pop the last move to undo it. So a list of tuples. The edge case is a game with no moves yet, which is just an empty list. If I used a list for each move, any code holding it could change a move by mistake."',
        belowLevel4:
          "The player picks by habit, or says a tuple is just a list you cannot change without naming when that matters.",
      },
    ],
  },

  drills: [
    {
      id: "playlist-edits",
      type: "trace",
      title: "A playlist edited line by line",
      subskills: ["list-operations"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        songs = ["intro", "rain", "drive"]
        songs.append("encore")
        songs.insert(1, "warmup")
        last = songs.pop()
        songs.extend(["drive", "outro"])
        middle = songs[1:3]
        middle.append("bonus")
        more = songs + ["finale"]
        print(len(songs), len(middle), len(more))
      `,
      checkpoints: [
        {
          question: "What is `songs` after line 3?",
          answer: "`['intro', 'warmup', 'rain', 'drive', 'encore']`",
          check: {
            kind: "value",
            expr: "songs",
            expected: "['intro', 'warmup', 'rain', 'drive', 'encore']",
            at: { line: 4 },
          },
        },
        {
          question: "What are `last` and `songs` after line 4?",
          answer:
            "`last` is `'encore'`, and `songs` is `['intro', 'warmup', 'rain', 'drive']`. `pop()` removes the last item and hands it back.",
          check: {
            kind: "value",
            expr: "(last, songs)",
            expected: "('encore', ['intro', 'warmup', 'rain', 'drive'])",
            at: { line: 5 },
          },
        },
        {
          question: "What is `songs` after line 5?",
          answer:
            "`['intro', 'warmup', 'rain', 'drive', 'drive', 'outro']`: `extend` adds each item of the list.",
          check: {
            kind: "value",
            expr: "songs",
            expected: "['intro', 'warmup', 'rain', 'drive', 'drive', 'outro']",
            at: { line: 6 },
          },
        },
        {
          question: "What are `middle` and `songs` after line 7?",
          answer:
            "`middle` is `['warmup', 'rain', 'bonus']`. `songs` is unchanged, because the slice on line 6 is a new list.",
          check: {
            kind: "value",
            expr: "(middle, songs)",
            expected:
              "(['warmup', 'rain', 'bonus'], ['intro', 'warmup', 'rain', 'drive', 'drive', 'outro'])",
            at: { line: 8 },
          },
        },
        {
          question: "What is printed?",
          answer: "`6 3 7`. `+` on line 8 built a new list and left `songs` at six items.",
          check: { kind: "stdout", expected: "6 3 7\n" },
        },
        {
          question:
            'If line 5 were `songs.append(["drive", "outro"])`, how many items would `songs` have after it?',
          answer: "5. `append` adds its argument as one item, so the last item is a list of two.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "flight-code",
      type: "trace",
      title: "Slicing a flight code",
      subskills: ["index-and-slice"],
      prompt: [
        "Each character of a string has a position, counting from 0 at the left and from -1 at the right.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:single-function",
      program: py`
        code = "LHR-JFK-0715"
        origin = code[:3]
        dest = code[4:7]
        hour = code[-4:-2]
        minute = code[-2:]
        print(origin, dest, hour + ":" + minute)
        print(code[12:20] == "", len(code))
        print(code[::4])
      `,
      checkpoints: [
        {
          question: "What is `dest`?",
          answer: "`'JFK'`: positions 4, 5 and 6. The slice stops before position 7, the dash.",
          check: { kind: "value", expr: "dest", expected: "'JFK'", at: { line: 4 } },
        },
        {
          question: "What are `hour` and `minute`? Write each as Python shows it, quotes included.",
          answer:
            "`'07'` and `'15'`. Position -4 is the 0, and the slice stops before -2; `[-2:]` runs from the second-last character to the end.",
          check: {
            kind: "value",
            expr: "(hour, minute)",
            expected: "('07', '15')",
            at: { line: 6 },
          },
        },
        {
          question: "What is printed?",
          answer: "`LHR JFK 07:15`, then `True 12`, then `LJ0`.",
          check: { kind: "stdout", expected: "LHR JFK 07:15\nTrue 12\nLJ0\n" },
        },
        {
          question:
            "Line 7 slices from 12 to 20 and does not fail. What would `code[12]` do instead?",
          answer:
            "Raise `IndexError`. The string has positions 0 to 11; a slice past the end is cut short, but an index past the end is an error.",
          check: { kind: "judged" },
        },
        {
          question: "Write the slice for `dest` using only negative bounds.",
          answer: "`code[-8:-5]`: position 4 is -8, because the string has 12 characters.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "change-in-place",
      type: "predict",
      title: "Which line raises?",
      subskills: ["what-can-change"],
      prompt: [
        "`(8,)` is a tuple of one item: the comma makes it a tuple.",
        "Give the output without running the code. If it raises, say which exception and what was printed before it.",
      ],
      program: py`
        name = "pip"
        sizes = (2, 4, 6)
        tags = ["a", "b"]
        tags[0] = "z"
        print(tags)
        name = name + "s"
        print(name)
        sizes = sizes + (8,)
        print(sizes)
        sizes[0] = 1
        print(sizes)
      `,
      expected: {
        kind: "raises",
        exception: "TypeError",
        stdout: "['z', 'b']\npips\n(2, 4, 6, 8)\n",
      },
      explanation: [
        "A list can change in place, so line 4 works.",
        "Lines 6 and 8 do not change the string or the tuple. Each builds a new object and rebinds the name to it, which is allowed.",
        "Line 10 tries to change a tuple in place, so it raises `TypeError`, and line 11 never runs.",
      ],
      followUps: [
        {
          question: "Change line 10 so that the program prints `(1, 4, 6, 8)` at the end.",
          line: 10,
          replacement: "sizes = (1,) + sizes[1:]",
          expected: {
            kind: "prints",
            stdout: "['z', 'b']\npips\n(2, 4, 6, 8)\n(1, 4, 6, 8)\n",
          },
        },
      ],
    },
    {
      id: "shopping-line",
      type: "predict",
      title: "Tidying a typed shopping line",
      subskills: ["string-methods"],
      prompt: [
        "`s.lower()` returns a copy of `s` in lower case.",
        "Give the output without running the code.",
      ],
      program: py`
        raw = "  Tea, milk ,  sugar  "
        raw.strip()
        print("[" + raw + "]")
        parts = raw.split(",")
        print(len(parts))
        clean = []
        for p in parts:
            clean.append(p.strip().lower())
        print("+".join(clean))
        print("milk" in raw, "Milk" in raw)
      `,
      expected: {
        kind: "prints",
        stdout: "[  Tea, milk ,  sugar  ]\n3\ntea+milk+sugar\nTrue False\n",
      },
      explanation: [
        "Line 2 builds a stripped string and throws it away: a string cannot change, so `raw` keeps its spaces.",
        '`split(",")` cuts at the two commas, giving three pieces that still carry their spaces.',
        "`join` puts `+` only between the pieces, not at the ends.",
        "`in` looks for a substring and is case-sensitive, so `Milk` is not found.",
      ],
      followUps: [
        {
          question: "Change line 2 so that the first line printed is `[Tea, milk ,  sugar]`.",
          line: 2,
          replacement: "raw = raw.strip()",
          expected: {
            kind: "prints",
            stdout: "[Tea, milk ,  sugar]\n3\ntea+milk+sugar\nTrue False\n",
          },
        },
      ],
    },
    {
      id: "what-comes-back",
      type: "predict",
      title: "What each operation gives back",
      subskills: ["list-operations"],
      prompt: ["Give the output without running the code."],
      program: py`
        a = [3, 1, 2]
        b = a.append(4)
        print(b)
        c = a[:2]
        c[0] = 9
        print(a, c)
        d = a + [5]
        print(len(a), len(d))
        a.extend("hi")
        print(a)
      `,
      expected: {
        kind: "prints",
        stdout: "None\n[3, 1, 2, 4] [9, 1]\n4 5\n[3, 1, 2, 4, 'h', 'i']\n",
      },
      explanation: [
        "`append` changes the list and returns `None`, so `b` is `None` while `a` gains the 4.",
        "`a[:2]` is a new list, so writing into `c` leaves `a` alone.",
        "`+` builds a new list, so `a` still has four items.",
        "`extend` adds each item of what it is given, and a string's items are its characters.",
      ],
      followUps: [
        {
          question: 'Line 9 becomes `a.append("hi")`. What is printed now?',
          line: 9,
          replacement: 'a.append("hi")',
          expected: {
            kind: "prints",
            stdout: "None\n[3, 1, 2, 4] [9, 1]\n4 5\n[3, 1, 2, 4, 'hi']\n",
          },
        },
      ],
    },
    {
      id: "map-pins",
      type: "predict",
      title: "Pins on a map",
      subskills: ["tuple-packing"],
      prompt: [
        "`visits = {}` makes an empty dictionary, and `visits[k] = v` stores `v` under the key `k`. Dictionaries come in DSA-B4.1.",
        "Give the output without running the code.",
      ],
      program: py`
        point = 3, 7
        x, y = point
        x, y = y, x
        print(point, x, y)
        visits = {}
        visits[point] = "home"
        print(visits[(3, 7)])
        visits[[3, 7]] = "away"
        print(len(visits))
      `,
      expected: { kind: "raises", exception: "TypeError", stdout: "(3, 7) 7 3\nhome\n" },
      explanation: [
        "`3, 7` with no brackets packs a tuple. Line 2 unpacks it, and line 3 swaps `x` and `y` without touching `point`.",
        "`(3, 7)` typed again on line 7 is an equal tuple, so it finds the same key.",
        "Line 8 uses a list as a key, which raises `TypeError`: a list can change, so it cannot be a key.",
      ],
      followUps: [
        {
          question: 'Line 8 becomes `visits[tuple([3, 7])] = "away"`. What is printed now?',
          line: 8,
          replacement: 'visits[tuple([3, 7])] = "away"',
          expected: { kind: "prints", stdout: "(3, 7) 7 3\nhome\n1\n" },
        },
      ],
    },
    {
      id: "train-legs",
      type: "trace",
      title: "A journey as a list of tuples",
      subskills: ["tuple-packing", "list-or-tuple"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:single-function",
      program: py`
        legs = [("Leeds", 3), ("York", 1), ("Hull", 4), ("Selby", 2)]
        hours = 0
        stops = []
        for stop, h in legs:
            hours += h
            stops.append(stop)
        legs.append(("Goole", 5))
        route = stops[0], stops[-1]
        first, last = route
        print(hours, first, last, len(legs), len(stops))
      `,
      checkpoints: [
        {
          question: "On the second turn of the loop, what are `stop` and `h`?",
          answer: "`'York'` and `1`: each tuple is unpacked into the two loop names.",
          check: {
            kind: "value",
            expr: "(stop, h)",
            expected: "('York', 1)",
            at: { line: 5, when: "loop_index(4) == 1" },
          },
        },
        {
          question: "What is `hours` after each turn of the loop?",
          answer: "3, 4, 8 and 10.",
          check: {
            kind: "value",
            expr: "hours",
            expected: "[3, 4, 8, 10]",
            at: { line: 4, when: "loop_index(4) >= 1", hit: "all" },
          },
        },
        {
          question: "What is `route` after line 8, and what type is it?",
          answer:
            "`('Leeds', 'Selby')`, a tuple. Two values separated by a comma pack into a tuple, brackets or not.",
          check: {
            kind: "value",
            expr: "(route, type(route).__name__)",
            expected: "(('Leeds', 'Selby'), 'tuple')",
            at: { line: 9 },
          },
        },
        {
          question: "What is printed?",
          answer:
            "`10 Leeds Selby 5 4`. The append on line 7 came after the loop, so Goole is in `legs` but adds nothing to `hours` or `stops`.",
          check: { kind: "stdout", expected: "10 Leeds Selby 5 4\n" },
        },
        {
          question: "What would `legs[0][1] = 5` do?",
          answer:
            "Raise `TypeError`. `legs` is a list, but `legs[0]` is a tuple, and a tuple cannot change.",
          check: { kind: "judged" },
        },
        {
          question: "Why is `legs` a list but each leg a tuple?",
          answer:
            "The journey grows, as line 7 shows, so it is a list. Each leg is a fixed record of a stop and its hours, read by unpacking, so it is a tuple.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "lightest-and-heaviest",
      type: "implement",
      title: "lightest_and_heaviest(parcels)",
      subskills: ["tuple-packing"],
      prompt: [
        "A depot weighs parcels. `parcels` is a list with at least one `(label, weight)` tuple.",
        "Write `lightest_and_heaviest(parcels)`, which returns a tuple of two labels: the lightest parcel's, then the heaviest parcel's. When weights tie, the parcel that comes first wins.",
        "Use one loop that unpacks each tuple. Do not use `min`, `max`, `sorted` or `sort`.",
      ],
      starter: py`
        def lightest_and_heaviest(parcels):
            pass
      `,
      forbidden: ["min", "max", "sorted", "sort"],
      tests: [
        {
          call: 'lightest_and_heaviest([("a", 4), ("b", 9), ("c", 2)])',
          expected: "('c', 'b')",
        },
        { call: 'lightest_and_heaviest([("solo", 3)])', expected: "('solo', 'solo')" },
        {
          call: 'lightest_and_heaviest([("p", 5), ("q", 5), ("r", 1), ("s", 1)])',
          expected: "('r', 'p')",
        },
        {
          call: 'lightest_and_heaviest([("x", 7), ("y", 8), ("z", 6)])',
          expected: "('z', 'y')",
        },
      ],
      reference: py`
        def lightest_and_heaviest(parcels):
            light = parcels[0]
            heavy = parcels[0]
            for label, weight in parcels:
                if weight < light[1]:
                    light = (label, weight)
                if weight > heavy[1]:
                    heavy = (label, weight)
            return (light[0], heavy[0])
      `,
      alsoAccepted: [
        py`
          def lightest_and_heaviest(parcels):
              low_label, low = parcels[0]
              high_label, high = parcels[0]
              for label, weight in parcels[1:]:
                  if weight < low:
                      low_label, low = label, weight
                  elif weight > high:
                      high_label, high = label, weight
              return low_label, high_label
        `,
      ],
      wrong: [
        {
          why: "Starts both records at weight 0, so no parcel is ever lighter than the start and the lightest label is wrong.",
          code: py`
            def lightest_and_heaviest(parcels):
                light = ("", 0)
                heavy = ("", 0)
                for label, weight in parcels:
                    if weight < light[1]:
                        light = (label, weight)
                    if weight > heavy[1]:
                        heavy = (label, weight)
                return (light[0], heavy[0])
          `,
        },
        {
          why: "Uses `<=` and `>=`, so on a tie the later parcel replaces the earlier one.",
          code: py`
            def lightest_and_heaviest(parcels):
                light = parcels[0]
                heavy = parcels[0]
                for label, weight in parcels:
                    if weight <= light[1]:
                        light = (label, weight)
                    if weight >= heavy[1]:
                        heavy = (label, weight)
                return (light[0], heavy[0])
          `,
        },
        {
          why: "Returns a list, which never equals a tuple, even with the same two labels.",
          code: py`
            def lightest_and_heaviest(parcels):
                light = parcels[0]
                heavy = parcels[0]
                for label, weight in parcels:
                    if weight < light[1]:
                        light = (label, weight)
                    if weight > heavy[1]:
                        heavy = (label, weight)
                return [light[0], heavy[0]]
          `,
        },
      ],
    },
    {
      id: "slug",
      type: "implement",
      title: "slug(title)",
      subskills: ["string-methods"],
      prompt: [
        "A blog turns each post title into a web address part: the words in lower case, joined by single dashes.",
        'Write `slug(title)`. Spaces at the ends and runs of several spaces must not make extra dashes: `slug("  Rain  on Glass ")` is `"rain-on-glass"`.',
        "`s.lower()` returns a copy of `s` in lower case.",
      ],
      starter: py`
        def slug(title):
            pass
      `,
      tests: [
        { call: 'slug("  Rain  on Glass ")', expected: "'rain-on-glass'" },
        { call: 'slug("Hello")', expected: "'hello'" },
        { call: 'slug("A  B C")', expected: "'a-b-c'" },
        { call: 'slug("   ")', expected: "''" },
        { call: 'slug("Two Words")', expected: "'two-words'" },
      ],
      reference: py`
        def slug(title):
            return "-".join(title.lower().split())
      `,
      alsoAccepted: [
        py`
          def slug(title):
              words = title.split()
              out = ""
              for w in words:
                  if out != "":
                      out = out + "-"
                  out = out + w.lower()
              return out
        `,
      ],
      wrong: [
        {
          why: 'Splits at every single space with `split(" ")`, so runs of spaces leave empty words and extra dashes.',
          code: py`
            def slug(title):
                return "-".join(title.lower().split(" "))
          `,
        },
        {
          why: "Calls `title.lower()` on its own line and throws the result away, so capitals stay.",
          code: py`
            def slug(title):
                title.lower()
                return "-".join(title.split())
          `,
        },
        {
          why: "Strips the ends and replaces spaces, so a run of two spaces still becomes two dashes.",
          code: py`
            def slug(title):
                return title.strip().lower().replace(" ", "-")
          `,
        },
      ],
    },
    {
      id: "support-desk",
      type: "scenario",
      title: "Three jobs for a support desk",
      subskills: ["string-methods", "index-and-slice"],
      prompt: [
        "Write the three functions. Every argument is a string.",
        "`mail_name(email)`: return the part of an email address before the `@`. Every address has exactly one `@`.",
        "`last_four(card)`: return the last four digits of a card number, as a string. Card numbers have from 13 to 19 digits and no spaces.",
        "`asks_refund(message)`: return True if the word `refund` appears anywhere in the message, even as part of a longer word such as `refunded`, and False if not. Messages are all in lower case, and may be empty.",
      ],
      starter: py`
        def mail_name(email):
            pass


        def last_four(card):
            pass


        def asks_refund(message):
            pass
      `,
      tests: [
        { call: 'mail_name("ana@mail.com")', expected: "'ana'" },
        { call: 'mail_name("j.okoro@post.example.org")', expected: "'j.okoro'" },
        { call: 'last_four("4000123412349876")', expected: "'9876'" },
        { call: 'last_four("4000123410047")', expected: "'0047'" },
        { call: 'last_four("6200123412341234567")', expected: "'4567'" },
        { call: 'asks_refund("refund please")', expected: "True" },
        { call: 'asks_refund("has it been refunded yet?")', expected: "True" },
        { call: 'asks_refund("where is my parcel")', expected: "False" },
        { call: 'asks_refund("")', expected: "False" },
      ],
      reference: py`
        def mail_name(email):
            return email.split("@")[0]


        def last_four(card):
            return card[-4:]


        def asks_refund(message):
            return "refund" in message
      `,
      alsoAccepted: [
        py`
          def mail_name(email):
              name, site = email.split("@")
              return name


          def last_four(card):
              return card[len(card) - 4:]


          def asks_refund(message):
              if "refund" in message:
                  return True
              else:
                  return False
        `,
        py`
          def mail_name(email):
              name = ""
              for letter in email:
                  if letter == "@":
                      break
                  name = name + letter
              return name


          def last_four(card):
              return card[-4] + card[-3] + card[-2] + card[-1]


          def asks_refund(message):
              for i in range(len(message)):
                  if message[i:i + 6] == "refund":
                      return True
              return False
        `,
      ],
      wrong: [
        {
          why: "Looks for `refund` among the separate words, so `refunded` is missed.",
          code: py`
            def mail_name(email):
                return email.split("@")[0]


            def last_four(card):
                return card[-4:]


            def asks_refund(message):
                return "refund" in message.split()
          `,
        },
        {
          why: "Slices from position 12, which is right only for a card number of 16 digits.",
          code: py`
            def mail_name(email):
                return email.split("@")[0]


            def last_four(card):
                return card[12:]


            def asks_refund(message):
                return "refund" in message
          `,
        },
        {
          why: "Returns the whole list that `split` gives, not the piece before the `@`.",
          code: py`
            def mail_name(email):
                return email.split("@")


            def last_four(card):
                return card[-4:]


            def asks_refund(message):
                return "refund" in message
          `,
        },
        {
          why: "Leaves out the colon, so `card[-4]` is one digit, not four.",
          code: py`
            def mail_name(email):
                return email.split("@")[0]


            def last_four(card):
                return card[-4]


            def asks_refund(message):
                return "refund" in message
          `,
        },
      ],
    },
    {
      id: "tree-survey",
      type: "scenario",
      title: "Spots in a tree survey",
      subskills: ["list-or-tuple", "tuple-packing"],
      prompt: [
        "A survey records each tree in an orchard as `(row, col, kind)`, where `row` and `col` are whole numbers and `kind` is a string. `trees` is a list of these records.",
        "Write `tree_spots(trees)`, which returns a list with one spot per tree, in the same order. In each spot, `spot[0]` is the tree's row and `spot[1]` is its column, and there is nothing else. No trees gives an empty list.",
        'The caller uses each spot as a dictionary key, as in `notes[spot] = "prune"`, so a spot must be a value that Python allows as a key.',
      ],
      starter: py`
        def tree_spots(trees):
            pass
      `,
      tests: [
        {
          setup:
            'notes = {}\nfor spot in tree_spots([(3, 7, "oak"), (0, 2, "elm")]):\n    notes[spot] = "prune"',
          call: "len(notes)",
          expected: "2",
        },
        {
          call: 'tree_spots([(3, 7, "oak"), (0, 2, "elm"), (1, 1, "oak")])',
          expected: "[(3, 7), (0, 2), (1, 1)]",
        },
        { call: 'tree_spots([(5, 0, "fig")])', expected: "[(5, 0)]" },
        { call: "tree_spots([])", expected: "[]" },
      ],
      reference: py`
        def tree_spots(trees):
            spots = []
            for row, col, kind in trees:
                spots.append((row, col))
            return spots
      `,
      alsoAccepted: [
        py`
          def tree_spots(trees):
              spots = []
              for tree in trees:
                  spots.append(tree[:2])
              return spots
        `,
        py`
          def tree_spots(trees):
              spots = []
              for i in range(len(trees)):
                  spot = trees[i][0], trees[i][1]
                  spots = spots + [spot]
              return spots
        `,
      ],
      wrong: [
        {
          why: "Makes each spot a list. A list can change, so Python refuses it as a dictionary key with `TypeError`.",
          code: py`
            def tree_spots(trees):
                spots = []
                for row, col, kind in trees:
                    spots.append([row, col])
                return spots
          `,
        },
        {
          why: "Extends the list with the two numbers, so the rows and columns run together and no spot is left.",
          code: py`
            def tree_spots(trees):
                spots = []
                for row, col, kind in trees:
                    spots.extend((row, col))
                return spots
          `,
        },
        {
          why: "Keeps the whole record, so each spot also holds the kind of tree.",
          code: py`
            def tree_spots(trees):
                spots = []
                for tree in trees:
                    spots.append(tree)
                return spots
          `,
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "cells", type: "sequence" }],
    programs: [
      {
        id: "edit-queue",
        code: py`
          queue = ["ana", "ben", "cy"]
          queue.append("dee")
          queue.insert(0, "eve")
          gone = queue.pop(2)
          queue[1] = "fay"
          front = queue[:2]
        `,
        bind: [
          {
            type: "sequence",
            arrays: [{ expr: "queue" }, { expr: "front" }],
            vars: [{ name: "gone", expr: "gone" }],
          },
        ],
      },
      {
        id: "cut-a-word",
        code: py`
          head = word[:3]
          tail = word[-3:]
          middle = word[2:5]
          back = word[::-1]
          loud = word.upper()
          print(word)
        `,
        bind: [
          {
            type: "sequence",
            arrays: [{ expr: "word" }],
            vars: [
              { name: "head", expr: "head" },
              { name: "tail", expr: "tail" },
              { name: "middle", expr: "middle" },
              { name: "back", expr: "back" },
              { name: "loud", expr: "loud" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "A queue of five names",
        program: "edit-queue",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "Make a list of three names.",
            views: [queueView(["ana", "ben", "cy"], [], null)],
          },
          {
            line: 2,
            caption: "`append` adds one cell at the end.",
            views: [queueView(["ana", "ben", "cy", "dee"], [], null, [3])],
          },
          {
            line: 3,
            caption:
              "`insert(0, ...)` puts a cell at the front and moves every other name along by one.",
            ask: {
              kind: "value",
              prompt: "What is `queue[1]` now?",
              answer: "ana",
              check: { expr: "queue[1]", expected: "'ana'" },
            },
            views: [queueView(["eve", "ana", "ben", "cy", "dee"], [], null, [0])],
          },
          {
            line: 4,
            caption: "`pop(2)` removes the cell at position 2 and hands its name to `gone`.",
            ask: {
              kind: "value",
              prompt: "Which name does `pop(2)` remove?",
              answer: "ben",
              check: { expr: "gone", expected: "'ben'" },
            },
            views: [queueView(["eve", "ana", "cy", "dee"], [], "ben")],
          },
          {
            line: 5,
            caption: "Assigning to position 1 overwrites one cell in place.",
            views: [queueView(["eve", "fay", "cy", "dee"], [], "ben", [1])],
          },
          {
            line: 6,
            caption: "The slice `[:2]` copies positions 0 and 1 into a new list.",
            ask: {
              kind: "choice",
              prompt: "Is `front` the same list as `queue`?",
              options: ["Yes, the same list", "No, a new list"],
              answer: "No, a new list",
              check: { expr: "front is queue", expected: "False" },
            },
            views: [queueView(["eve", "fay", "cy", "dee"], ["eve", "fay"], "ben", [0, 1])],
          },
        ],
      },
      {
        id: "B",
        label: 'word = "lantern"',
        program: "cut-a-word",
        setup: 'word = "lantern"',
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "`[:3]` reads positions 0, 1 and 2 into a new string.",
            views: [wordView("lantern", ["lan"], [0, 1, 2])],
          },
          {
            line: 2,
            caption: "`[-3:]` reads the last three letters.",
            ask: {
              kind: "value",
              prompt: "What is `tail`?",
              answer: "ern",
              check: { expr: "tail", expected: "'ern'" },
            },
            views: [wordView("lantern", ["lan", "ern"], [4, 5, 6])],
          },
          {
            line: 3,
            caption: "`[2:5]` reads positions 2, 3 and 4 and stops before 5.",
            views: [wordView("lantern", ["lan", "ern", "nte"], [2, 3, 4])],
          },
          {
            line: 4,
            caption: "A step of -1 reads every letter from the end back to the front.",
            ask: {
              kind: "value",
              prompt: "What is `back`?",
              answer: "nretnal",
              check: { expr: "back", expected: "'nretnal'" },
            },
            views: [wordView("lantern", ["lan", "ern", "nte", "nretnal"], [0, 1, 2, 3, 4, 5, 6])],
          },
          {
            line: 5,
            caption: "`upper` builds a new string in capitals.",
            views: [wordView("lantern", ["lan", "ern", "nte", "nretnal", "LANTERN"])],
          },
          {
            line: 6,
            caption: "Print `word`: no step changed a cell of it.",
            ask: {
              kind: "choice",
              prompt: "What is printed?",
              options: ["lantern", "LANTERN"],
              answer: "lantern",
              check: { expr: "word", expected: "'lantern'" },
            },
            views: [wordView("lantern", ["lan", "ern", "nte", "nretnal", "LANTERN"])],
          },
        ],
      },
      {
        id: "C",
        label: 'word = "ox"',
        program: "cut-a-word",
        setup: 'word = "ox"',
        lines: "all",
        steps: [
          {
            line: 1,
            caption:
              "`[:3]` asks for three letters, but the word has two, so the slice is cut short.",
            ask: {
              kind: "value",
              prompt: "What is `head`?",
              answer: "ox",
              check: { expr: "head", expected: "'ox'" },
            },
            views: [wordView("ox", ["ox"], [0, 1])],
          },
          {
            line: 2,
            caption: "`[-3:]` starts before the front, so it also gives the whole word.",
            views: [wordView("ox", ["ox", "ox"], [0, 1])],
          },
          {
            line: 3,
            caption: "`[2:5]` starts past the last letter, so it is empty, with no error.",
            ask: {
              kind: "choice",
              prompt: "What does `word[2:5]` give?",
              options: ["An empty string", "IndexError"],
              answer: "An empty string",
              check: { expr: "middle", expected: "''" },
            },
            views: [wordView("ox", ["ox", "ox", ""])],
          },
          {
            line: 4,
            caption: "A step of -1 reverses the two letters.",
            views: [wordView("ox", ["ox", "ox", "", "xo"], [0, 1])],
          },
          {
            line: 5,
            caption: "`upper` builds a new string in capitals.",
            views: [wordView("ox", ["ox", "ox", "", "xo", "OX"])],
          },
          {
            line: 6,
            caption: "Print `word`, which is unchanged.",
            views: [wordView("ox", ["ox", "ox", "", "xo", "OX"])],
          },
        ],
      },
    ],
  },

  problems: [],

  exercises: [
    {
      id: "min-max",
      kind: "code",
      title: "min_max(nums)",
      subskills: ["tuple-packing", "list-or-tuple"],
      statement: [
        "A weather station keeps one day's temperature readings in a list with at least one number.",
        "Write `min_max(nums)`, which returns a tuple `(lowest, highest)` so that the caller can write `low, high = min_max(readings)`. Walk the list once and keep both records yourself: do not use `min`, `max`, `sorted` or `sort`.",
      ],
      starter: py`
        def min_max(nums):
            pass
      `,
      forbidden: ["min", "max", "sorted", "sort"],
      tests: [
        { call: "min_max([12, 7, 15, 9])", expected: "(7, 15)" },
        { call: "min_max([-4, -9, -1])", expected: "(-9, -1)" },
        { call: "min_max([6])", expected: "(6, 6)" },
        { call: "min_max([3, 3, 3])", expected: "(3, 3)" },
        { setup: "low, high = min_max([2, 8, 5])", call: "high - low", expected: "6" },
      ],
      reference: py`
        def min_max(nums):
            low = nums[0]
            high = nums[0]
            for x in nums:
                if x < low:
                    low = x
                if x > high:
                    high = x
            return (low, high)
      `,
      alsoAccepted: [
        py`
          def min_max(nums):
              low, high = nums[0], nums[0]
              for x in nums[1:]:
                  if x < low:
                      low = x
                  elif x > high:
                      high = x
              return low, high
        `,
      ],
      wrong: [
        {
          why: "Starts both records at 0, so a list of negative numbers reports 0 as the highest.",
          code: py`
            def min_max(nums):
                low = 0
                high = 0
                for x in nums:
                    if x < low:
                        low = x
                    if x > high:
                        high = x
                return (low, high)
          `,
        },
        {
          why: "Returns a list, which never equals a tuple.",
          code: py`
            def min_max(nums):
                low = nums[0]
                high = nums[0]
                for x in nums:
                    if x < low:
                        low = x
                    if x > high:
                        high = x
                return [low, high]
          `,
        },
        {
          why: "Packs the tuple the wrong way round, so the caller unpacks the highest into `low`.",
          code: py`
            def min_max(nums):
                low = nums[0]
                high = nums[0]
                for x in nums:
                    if x < low:
                        low = x
                    if x > high:
                        high = x
                return (high, low)
          `,
        },
      ],
    },
    {
      id: "rotate-left",
      kind: "code",
      title: "rotate_left(items, k)",
      subskills: ["index-and-slice", "list-operations"],
      statement: [
        "A carousel shows its slides in a list. Moving on by `k` slides takes the first `k` slides off the front and puts them at the back, in the same order.",
        "Write `rotate_left(items, k)`, which returns a new list and leaves `items` unchanged. `k` is never negative and may be larger than the number of slides; an empty list gives an empty list.",
      ],
      starter: py`
        def rotate_left(items, k):
            pass
      `,
      tests: [
        { call: "rotate_left([1, 2, 3, 4, 5], 2)", expected: "[3, 4, 5, 1, 2]" },
        { call: "rotate_left([1, 2, 3], 0)", expected: "[1, 2, 3]" },
        { call: 'rotate_left(["a", "b", "c"], 4)', expected: "['b', 'c', 'a']" },
        { call: "rotate_left([], 3)", expected: "[]" },
        {
          setup: "xs = [7, 8, 9]\nout = rotate_left(xs, 1)",
          call: "(out, xs)",
          expected: "([8, 9, 7], [7, 8, 9])",
        },
      ],
      reference: py`
        def rotate_left(items, k):
            if len(items) == 0:
                return []
            k = k % len(items)
            return items[k:] + items[:k]
      `,
      alsoAccepted: [
        py`
          def rotate_left(items, k):
              out = items[:]
              if len(out) > 0:
                  for _ in range(k % len(out)):
                      out.append(out.pop(0))
              return out
        `,
      ],
      wrong: [
        {
          why: "Moves the slides with `pop` and `append` on `items` itself, so the caller's list is changed.",
          code: py`
            def rotate_left(items, k):
                if len(items) == 0:
                    return []
                for _ in range(k % len(items)):
                    items.append(items.pop(0))
                return items
          `,
        },
        {
          why: "Leaves out `% len(items)`, so a `k` larger than the list slices past the end and nothing moves.",
          code: py`
            def rotate_left(items, k):
                return items[k:] + items[:k]
          `,
        },
        {
          why: "Takes the slides off the back instead, which rotates to the right.",
          code: py`
            def rotate_left(items, k):
                if len(items) == 0:
                    return []
                k = k % len(items)
                return items[-k:] + items[:-k]
          `,
        },
      ],
    },
    {
      id: "is-palindrome",
      kind: "code",
      title: "is_palindrome(s), twice",
      subskills: ["index-and-slice"],
      statement: [
        "A word game scores a bonus for words that read the same from both ends, letter for letter, with capitals counting as different letters.",
        "Write it twice in one file. `is_palindrome(s)` uses a slice. `is_palindrome_loop(s)` uses no slice: a loop compares the letter at each position from the front with the matching letter from the back. Both return `True` or `False`, and an empty string reads the same both ways.",
      ],
      starter: py`
        def is_palindrome(s):
            pass

        def is_palindrome_loop(s):
            pass
      `,
      tests: [
        { call: 'is_palindrome("level")', expected: "True" },
        { call: 'is_palindrome("ab")', expected: "False" },
        { call: 'is_palindrome("")', expected: "True" },
        { call: 'is_palindrome("Noon")', expected: "False" },
        { call: 'is_palindrome_loop("rotor")', expected: "True" },
        { call: 'is_palindrome_loop("ab")', expected: "False" },
        { call: 'is_palindrome_loop("abca")', expected: "False" },
        { call: 'is_palindrome_loop("")', expected: "True" },
        { call: 'is_palindrome_loop("x")', expected: "True" },
      ],
      reference: py`
        def is_palindrome(s):
            return s == s[::-1]

        def is_palindrome_loop(s):
            for i in range(len(s) // 2):
                if s[i] != s[len(s) - 1 - i]:
                    return False
            return True
      `,
      alsoAccepted: [
        py`
          def is_palindrome(s):
              return s[::-1] == s

          def is_palindrome_loop(s):
              left = 0
              right = len(s) - 1
              while left < right:
                  if s[left] != s[right]:
                      return False
                  left += 1
                  right -= 1
              return True
        `,
      ],
      wrong: [
        {
          why: "Returns the reversed string instead of comparing it, so the answer is a string, not `True` or `False`.",
          code: py`
            def is_palindrome(s):
                return s[::-1]

            def is_palindrome_loop(s):
                for i in range(len(s) // 2):
                    if s[i] != s[len(s) - 1 - i]:
                        return False
                return True
          `,
        },
        {
          why: "Pairs position `i` with `s[-i]`, which is off by one: `s[-0]` is the first letter, so the first letter is compared with itself.",
          code: py`
            def is_palindrome(s):
                return s == s[::-1]

            def is_palindrome_loop(s):
                for i in range(len(s)):
                    if s[i] != s[-i]:
                        return False
                return True
          `,
        },
        {
          why: "Returns `True` as soon as one pair matches, so only the outer pair is ever checked.",
          code: py`
            def is_palindrome(s):
                return s == s[::-1]

            def is_palindrome_loop(s):
                for i in range(len(s) // 2):
                    if s[i] == s[len(s) - 1 - i]:
                        return True
                    return False
                return True
          `,
        },
      ],
    },
    {
      id: "initials",
      kind: "code",
      title: "initials(full_name)",
      subskills: ["string-methods", "index-and-slice"],
      statement: [
        "A name badge prints a person's initials: the first letter of each part of their name, in capitals, with nothing between them.",
        'Write `initials(full_name)`. Names may have any number of parts, and may be typed with extra spaces: `initials(" grace  brewster hopper")` is `"GBH"`.',
        "`s.upper()` returns a copy of `s` in capitals.",
      ],
      starter: py`
        def initials(full_name):
            pass
      `,
      tests: [
        { call: 'initials(" grace  brewster hopper")', expected: "'GBH'" },
        { call: 'initials("Alan Turing")', expected: "'AT'" },
        { call: 'initials("cher")', expected: "'C'" },
        { call: 'initials("mary jane  watson ")', expected: "'MJW'" },
      ],
      reference: py`
        def initials(full_name):
            letters = ""
            for part in full_name.split():
                letters = letters + part[0].upper()
            return letters
      `,
      alsoAccepted: [
        py`
          def initials(full_name):
              firsts = []
              for part in full_name.split():
                  firsts.append(part[0])
              return "".join(firsts).upper()
        `,
      ],
      wrong: [
        {
          why: "Splits at single spaces, so a double space leaves an empty part and `part[0]` raises `IndexError`.",
          code: py`
            def initials(full_name):
                letters = ""
                for part in full_name.split(" "):
                    letters = letters + part[0].upper()
                return letters
          `,
        },
        {
          why: "Calls `upper()` on a line by itself and throws the result away, so lower-case initials stay lower case.",
          code: py`
            def initials(full_name):
                letters = ""
                for part in full_name.split():
                    letters = letters + part[0]
                letters.upper()
                return letters
          `,
        },
        {
          why: "Returns the list of letters instead of joining it into one string.",
          code: py`
            def initials(full_name):
                firsts = []
                for part in full_name.split():
                    firsts.append(part[0].upper())
                return firsts
          `,
        },
      ],
    },
  ],

  defence: [
    '"Why a list here and not a tuple?"',
    '"Which line in your code builds a new object, and which changes one in place?"',
    '"What does your function return for an empty list or an empty string, and which line decides that?"',
    '"How many items does your loop look at for a list of n items, and could a slice or a method do the same work?"',
  ],
} satisfies SubconceptInput;
