// DSA-M5.1 Prefix Trees: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.tries.prefix-trees",
  code: "DSA-M5.1",
  track: "dsa",
  tier: "master",
  subtier: 3,
  pattern: "Tries",
  name: "Prefix Trees",
  summary:
    "Store words letter by letter in a tree of child maps with an end-of-word flag, so that word and prefix questions cost one step per letter however many words are stored.",
  buildsOn: [
    "dsa.lookup-structures.dictionaries-and-sets",
    "dsa.binary-trees.tree-traversals",
    "dsa.arrays.hash-tracking",
  ],
  followedBy: [],

  triggers: [
    "starts with",
    "common prefix",
    "autocomplete",
    "dictionary of words",
    "wildcard character",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A trie stores words one letter per level. Each node holds a dictionary from a letter to a child node, and a flag that says whether a word ends there. The root stands for the empty string. The words `on` and `one` share the nodes for `o` and `n`, and only the flag on `n` records that `on` is a word too.",
      },
      {
        kind: "text",
        text: "Inserting walks down from the root, creates each child that is missing, and sets the flag on the last node. A lookup walks the same way and gives up at the first missing letter. Searching for a word then checks the flag; searching for a prefix only needs the walk to finish.",
      },
      {
        kind: "text",
        text: "Each operation touches one node per letter, so it costs O(L) for a string of length L. Why the number of stored words never enters that bound is worth putting in your notes.",
      },
      {
        kind: "text",
        text: "A wildcard letter matches any child, so the search tries every child at that level and succeeds if any branch does. A hash set of words answers whole-word lookups well too. Ask yourself what it would cost to answer a prefix question with one.",
      },
    ],
    links: [
      { title: "Trie Overview", url: "https://www.hellointerview.com/learn/code/trie/overview" },
      {
        title: "Implement Trie Methods",
        url: "https://www.hellointerview.com/learn/code/trie/implement-trie",
      },
      {
        title: "Prefix Matching",
        url: "https://www.hellointerview.com/learn/code/trie/prefix-matching",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "node",
        title: "Child map and flag",
        statement: "Build a trie node with a child map and an end-of-word flag.",
        opening:
          '"Draw the trie after inserting `ox`, `oxen` and `owl`. How many nodes are there, and which carry the flag?"',
        level4:
          '"Seven, counting the root: root, o, then x and w under o, e and n under x, and l under w. The flag is on x, n and l, the last letters of the three words. Each node is a dictionary from letter to child plus a boolean. The flag is needed because `ox` is also a prefix of `oxen`; without it I could not tell a stored word from a prefix of one. A dictionary only holds the letters that occur, where an array of 26 slots gives a fixed-time index but wastes space on sparse nodes and only works for a fixed alphabet. The whole trie is O(total letters) space in the worst case."',
        belowLevel4:
          "The player marks words by leaf nodes only, so a word that is a prefix of another is lost, or stores whole words in the nodes.",
        followUps: [
          {
            when: "The player says a word ends wherever a node has no children.",
            ask: '"Where does `ox` end, and does that node have children?"',
          },
        ],
      },
      {
        id: "ops",
        title: "Insert, word and prefix",
        statement:
          "Insert, search for a word, and search for a prefix, and say how the last two differ.",
        opening:
          '"Only `pitch` is stored. What do a word search and a prefix search return for `pit`, and where in the code do they part ways?"',
        level4:
          '"The word search returns False and the prefix search returns True. Both walk p, i, t from the root and both get there; the only difference is the last line. The prefix search returns True once the walk finishes, and the word search returns the flag on the last node, which is False because nothing was inserted as `pit`. Insert walks the same path and creates missing children, so all three are O(L). Edge cases: the empty string is a prefix of everything, and is a word only if it was inserted, which sets the root\'s flag. A walk that falls off at the first letter returns False for both."',
        belowLevel4:
          "The player writes a separate traversal for each operation, or returns True from the word search whenever the walk finishes.",
      },
      {
        id: "cost",
        title: "O(L) per operation",
        statement: "Give O(L) per operation, independent of the number of words.",
        opening:
          '"A trie holds two million words. How long does a prefix search for `qu` take, and what does it depend on?"',
        level4:
          '"Two dictionary steps, one per letter, so O(L) with L = 2. Each step looks only at the current node\'s children, which is O(1) on average with a dictionary, so the other words are never touched. Building the trie costs O(total letters), and so does its space in the worst case, when no words share a prefix. If I then want every word under the prefix, that adds the size of the subtree, which is the output. A sorted list with binary search would be O(L log n) for the same question."',
        belowLevel4:
          'The player says O(n) or O(log n) for a lookup, or says "fast" without naming L.',
      },
      {
        id: "wildcard",
        title: "Wildcard search",
        statement: "Search with a wildcard by branching into every child.",
        opening:
          '"Stored: `mice`, `mace` and `mule`. Which of them match `m?ce`, and how does the search find them?"',
        level4:
          '"`mace` and `mice`. The search walks normally on fixed letters. At the wildcard it tries every child of the current node, here a, i and u, and continues each branch with the rest of the pattern; a branch dies when its next fixed letter is missing, as u does at c. It returns True if any branch ends on a flagged node, so it is recursion or a stack. One wildcard multiplies the work by the number of children at that level. A pattern of only wildcards can visit every node down to depth L, which is the whole trie in the worst case, against O(L) without wildcards. Checking each stored word against the pattern instead is O(n L)."',
        belowLevel4:
          "The player follows only the first child at a wildcard, or falls back to scanning every word.",
        followUps: [
          {
            when: "The player stops at the first child at the wildcard.",
            ask: '"Which child comes first under m, and what does your search return for `m?ce`?"',
          },
        ],
      },
      {
        id: "vs-set",
        title: "Against a hash set",
        statement: "Compare with a hash set of words and say what the set cannot answer.",
        opening:
          '"A box office stores 300,000 ticket codes such as `LDN-2041-B`. Staff type the first few characters and want every code that starts with them. Why not just keep the codes in a set?"',
        level4:
          '"A set answers is-this-a-code in O(L) on average, the cost of hashing the string, and that matches the trie. For `LDN-` it has to test all 300,000 codes, where a trie walks four nodes and then lists the subtree below them. A set cannot answer any prefix question without looking at every code: how many codes start with this, list the completions, what is the longest common prefix, or does a pattern with a wildcard match. Each of those is O(n L) with a set and O(L) plus the output with a trie. So if all I need is membership, the set is simpler and uses less memory, since a trie keeps a dictionary per node. Once prefix questions come many times, the trie pays for itself. I could also store every prefix in a set, but that costs O(L squared) space per word and still cannot list completions."',
        belowLevel4:
          "The player says the trie is faster for whole-word lookups, or cannot name a question the set cannot answer cheaply.",
      },
    ],
  },

  drills: [
    {
      id: "three-words",
      type: "trace",
      title: "Nodes made by three inserts",
      subskills: ["node", "ops"],
      prompt: [
        "`insert` adds a word to the trie and returns how many nodes it created.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        class Node:
            def __init__(self):
                self.kids = {}
                self.end = False


        def insert(root, word):
            node = root
            made = 0
            for ch in word:
                if ch not in node.kids:
                    node.kids[ch] = Node()
                    made += 1
                node = node.kids[ch]
            node.end = True
            return made


        root = Node()
        for w in ["card", "care", "car"]:
            print(w, insert(root, w))
        r = root.kids["c"].kids["a"].kids["r"]
        print(sorted(r.kids), r.end)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`card 4`, `care 1`, `car 0`, then `['d', 'e'] True`.",
          check: { kind: "stdout", expected: "card 4\ncare 1\ncar 0\n['d', 'e'] True\n" },
        },
        {
          question: "How many times does line 12 run in the whole program?",
          answer:
            "5: c, a, r and d for `card`, then e for `care`. With the root, the trie has 6 nodes.",
          check: { kind: "runs", line: 12, expected: 5 },
        },
        {
          question: "Just before `car` is inserted, is the `r` node's flag set?",
          answer:
            "No. `car` was a prefix of two stored words, but not a word itself until line 15 sets the flag.",
          check: {
            kind: "value",
            expr: "node.end",
            expected: "False",
            at: { line: 15, when: 'word == "car"' },
          },
        },
        {
          question:
            "Inserting `car` creates no nodes. What does it change, and what would go wrong without that change?",
          answer:
            "It sets `end` on the `r` node. Without the flag a word search for `car` would have to answer from the shape of the tree, and `r` has children, so `car` would look like a prefix only.",
          check: { kind: "judged" },
        },
        {
          question:
            "Why is `kids` a dictionary and not a list of 26 slots, and what does each choice cost?",
          answer:
            "A dictionary holds only the letters that occur, works for any alphabet, and finds a child in O(1) on average. A list of 26 gives a fixed index but spends 26 slots on every node, most of them empty, and needs letters mapped to positions.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "prefix-not-word",
      type: "predict",
      title: "Word or prefix",
      subskills: ["ops"],
      prompt: [
        'This trie is built from nested dictionaries, and the key `"$"` marks the end of a word. `node.setdefault(ch, {})` returns `node[ch]`, first storing a new empty dictionary there if the key is missing.',
        "Give the output without running the code.",
      ],
      program: py`
        END = "$"


        def add(trie, word):
            node = trie
            for ch in word:
                node = node.setdefault(ch, {})
            node[END] = True


        def walk(trie, text):
            node = trie
            for ch in text:
                if ch not in node:
                    return None
                node = node[ch]
            return node


        def has_word(trie, word):
            node = walk(trie, word)
            return node is not None and END in node


        def has_prefix(trie, prefix):
            return walk(trie, prefix) is not None


        trie = {}
        for w in ["stone", "stoat", "stop"]:
            add(trie, w)
        print(has_word(trie, "sto"), has_prefix(trie, "sto"))
        print(has_word(trie, "stop"), has_prefix(trie, "stops"))
        print(has_prefix(trie, ""), has_word(trie, ""))
      `,
      expected: { kind: "prints", stdout: "False True\nTrue False\nTrue False\n" },
      explanation: [
        "`sto` is on the path of all three words, so the walk finishes, but no word ends there: the node has no `$` key.",
        "`stops` falls off after `stop`, because the `p` node has no child `s`. A prefix longer than every word it extends is not a prefix of any.",
        "The empty string walks nowhere and returns the root, which is a prefix of everything but a word only if the empty string was added.",
      ],
      followUps: [
        {
          question:
            "Line 22 loses its end test and becomes `return node is not None`. What does the program print now?",
          line: 22,
          replacement: "return node is not None",
          expected: { kind: "prints", stdout: "True True\nTrue False\nTrue True\n" },
        },
      ],
    },
    {
      id: "add-word",
      type: "implement",
      title: "WordTree.add(word)",
      subskills: ["node", "ops"],
      prompt: [
        "`WordTree` keeps its words in a trie of `Node` objects and counts them in `size`.",
        "Write `add(word)`. It stores `word`, keeps `size` equal to the number of different words stored, and returns `True` if the word was new and `False` if it was already there. It must not create a node that already exists.",
      ],
      starter: py`
        class Node:
            def __init__(self):
                self.kids = {}
                self.end = False


        class WordTree:
            def __init__(self):
                self.root = Node()
                self.size = 0

            def add(self, word):
                pass

            def contains(self, word):
                node = self.root
                for ch in word:
                    if ch not in node.kids:
                        return False
                    node = node.kids[ch]
                return node.end
      `,
      tests: [
        {
          setup: "t = WordTree()",
          call: '[t.add("tap"), t.add("tape"), t.add("tap")]',
          expected: "[True, True, False]",
        },
        {
          setup: 't = WordTree()\nfor w in ["tap", "tape", "tap", "tan"]:\n    t.add(w)',
          call: "t.size",
          expected: "3",
        },
        { setup: 't = WordTree()\nt.add("tape")', call: 't.contains("tap")', expected: "False" },
        {
          setup: 't = WordTree()\nt.add("tape")\nt.add("tap")',
          call: '(t.contains("tap"), t.contains("tape"))',
          expected: "(True, True)",
        },
        {
          setup: 't = WordTree()\nt.add("tape")',
          call: '(t.contains("ta"), t.contains("t"))',
          expected: "(False, False)",
        },
        {
          setup:
            't = WordTree()\nfor w in ["tap", "tape", "tan"]:\n    t.add(w)\ndef count(n):\n    return 1 + sum(count(k) for k in n.kids.values())',
          call: "count(t.root)",
          expected: "6",
        },
        {
          setup: "t = WordTree()",
          call: '(t.add(""), t.contains(""), t.contains("a"), t.size)',
          expected: "(True, True, False, 1)",
        },
      ],
      reference: py`
        class Node:
            def __init__(self):
                self.kids = {}
                self.end = False


        class WordTree:
            def __init__(self):
                self.root = Node()
                self.size = 0

            def add(self, word):
                node = self.root
                for ch in word:
                    if ch not in node.kids:
                        node.kids[ch] = Node()
                    node = node.kids[ch]
                if node.end:
                    return False
                node.end = True
                self.size += 1
                return True

            def contains(self, word):
                node = self.root
                for ch in word:
                    if ch not in node.kids:
                        return False
                    node = node.kids[ch]
                return node.end
      `,
      alsoAccepted: [
        py`
          class Node:
              def __init__(self):
                  self.kids = {}
                  self.end = False


          class WordTree:
              def __init__(self):
                  self.root = Node()
                  self.size = 0

              def add(self, word):
                  if self.contains(word):
                      return False
                  node = self.root
                  for ch in word:
                      node = node.kids.setdefault(ch, Node())
                  node.end = True
                  self.size += 1
                  return True

              def contains(self, word):
                  node = self.root
                  for ch in word:
                      if ch not in node.kids:
                          return False
                      node = node.kids[ch]
                  return node.end
        `,
      ],
      wrong: [
        {
          why: "Creates a fresh child for every letter, so adding `tap` after `tape` replaces the `p` node and loses `tape`.",
          code: py`
            class Node:
                def __init__(self):
                    self.kids = {}
                    self.end = False


            class WordTree:
                def __init__(self):
                    self.root = Node()
                    self.size = 0

                def add(self, word):
                    node = self.root
                    for ch in word:
                        node.kids[ch] = Node()
                        node = node.kids[ch]
                    if node.end:
                        return False
                    node.end = True
                    self.size += 1
                    return True

                def contains(self, word):
                    node = self.root
                    for ch in word:
                        if ch not in node.kids:
                            return False
                        node = node.kids[ch]
                    return node.end
          `,
        },
        {
          why: "Sets the flag on every node it passes, so every prefix of a stored word becomes a word.",
          code: py`
            class Node:
                def __init__(self):
                    self.kids = {}
                    self.end = False


            class WordTree:
                def __init__(self):
                    self.root = Node()
                    self.size = 0

                def add(self, word):
                    node = self.root
                    new = False
                    for ch in word:
                        if ch not in node.kids:
                            node.kids[ch] = Node()
                            new = True
                        node = node.kids[ch]
                        node.end = True
                    if new:
                        self.size += 1
                    return new

                def contains(self, word):
                    node = self.root
                    for ch in word:
                        if ch not in node.kids:
                            return False
                        node = node.kids[ch]
                    return node.end
          `,
        },
        {
          why: "Decides a word is new when it created a node, so a word that is a prefix of a stored word, such as `tap` after `tape`, counts as old.",
          code: py`
            class Node:
                def __init__(self):
                    self.kids = {}
                    self.end = False


            class WordTree:
                def __init__(self):
                    self.root = Node()
                    self.size = 0

                def add(self, word):
                    node = self.root
                    made = False
                    for ch in word:
                        if ch not in node.kids:
                            node.kids[ch] = Node()
                            made = True
                        node = node.kids[ch]
                    node.end = True
                    if made:
                        self.size += 1
                    return made

                def contains(self, word):
                    node = self.root
                    for ch in word:
                        if ch not in node.kids:
                            return False
                        node = node.kids[ch]
                    return node.end
          `,
        },
        {
          why: "Counts every call in `size`, so adding a word twice counts it twice.",
          code: py`
            class Node:
                def __init__(self):
                    self.kids = {}
                    self.end = False


            class WordTree:
                def __init__(self):
                    self.root = Node()
                    self.size = 0

                def add(self, word):
                    node = self.root
                    for ch in word:
                        if ch not in node.kids:
                            node.kids[ch] = Node()
                        node = node.kids[ch]
                    old = node.end
                    node.end = True
                    self.size += 1
                    return not old

                def contains(self, word):
                    node = self.root
                    for ch in word:
                        if ch not in node.kids:
                            return False
                        node = node.kids[ch]
                    return node.end
          `,
        },
      ],
    },
    {
      id: "cost-count",
      type: "trace",
      title: "A prefix check against a list scan",
      subskills: ["cost", "vs-set"],
      prompt: [
        "The same prefix question is asked of a trie and of a plain list, first with 3 words and then with 12.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        class Node:
            def __init__(self):
                self.kids = {}
                self.end = False


        def build(words):
            root = Node()
            for w in words:
                node = root
                for ch in w:
                    if ch not in node.kids:
                        node.kids[ch] = Node()
                    node = node.kids[ch]
                node.end = True
            return root


        def has_prefix(root, prefix):
            node = root
            for ch in prefix:
                if ch not in node.kids:
                    return False
                node = node.kids[ch]
            return True


        def scan_prefix(words, prefix):
            for w in words:
                if w.startswith(prefix):
                    return True
            return False


        small = ["mint", "melon", "mango"]
        large = small + ["kiwi", "lime", "plum", "pear", "fig", "date", "yam", "nut", "oat"]
        for words in (small, large):
            print(has_prefix(build(words), "melt"), scan_prefix(words, "melt"))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`False False` twice.",
          check: { kind: "stdout", expected: "False False\nFalse False\n" },
        },
        {
          question: "How many times does line 22 run for the small list?",
          answer: "4: m, e and l are found, and t is missing.",
          check: { kind: "runs", line: 22, when: "words is small", expected: 4 },
        },
        {
          question: "How many times does line 22 run for the large list?",
          answer: "4 again. The walk only ever looks at one node's children per letter.",
          check: { kind: "runs", line: 22, when: "words is large", expected: 4 },
        },
        {
          question: "How many times does line 30 run across both calls in total?",
          answer:
            "15: 3 for the small list and 12 for the large one. Every word is tried, because none starts with `melt`.",
          check: { kind: "runs", line: 30, expected: 15 },
        },
        {
          question:
            "Give the cost of each lookup in terms of L, the length of the prefix, and n, the number of words.",
          answer:
            "The trie walk is O(L), with no n in it. The scan is O(n L): up to n words, each compared over up to L letters.",
          check: { kind: "judged" },
        },
        {
          question: "What does the trie cost to build and to store, and when is that worth paying?",
          answer:
            "O(total letters) time to build, and O(total letters) nodes in the worst case, when no words share a prefix. It pays when many prefix questions are asked of the same words; for one question the scan is cheaper.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "crossword-helper",
      type: "trace",
      title: "Every word that fits b?t",
      subskills: ["wildcard"],
      prompt: [
        "A crossword helper stores words in a trie. In a pattern, `?` stands for any one letter. `fits` collects every stored word that matches the pattern, in alphabetical order.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        class Node:
            def __init__(self):
                self.kids = {}
                self.end = False


        def add(root, word):
            node = root
            for ch in word:
                if ch not in node.kids:
                    node.kids[ch] = Node()
                node = node.kids[ch]
            node.end = True


        def fits(node, pattern, i, sofar, out):
            if i == len(pattern):
                if node.end:
                    out.append(sofar)
                return
            ch = pattern[i]
            if ch == "?":
                for letter in sorted(node.kids):
                    fits(node.kids[letter], pattern, i + 1, sofar + letter, out)
            elif ch in node.kids:
                fits(node.kids[ch], pattern, i + 1, sofar + ch, out)


        root = Node()
        for w in ["bat", "bet", "bit", "bot", "bent", "but", "cat"]:
            add(root, w)
        out = []
        fits(root, "b?t", 0, "", out)
        print(out)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`['bat', 'bet', 'bit', 'bot', 'but']`",
          check: { kind: "stdout", expected: "['bat', 'bet', 'bit', 'bot', 'but']\n" },
        },
        {
          question: "How many calls does line 24 make?",
          answer: "5, all from the `b` node, one for each of a, e, i, o and u.",
          check: { kind: "runs", line: 24, expected: 5 },
        },
        {
          question: "How many calls to `fits` are made in all, counting the first?",
          answer:
            "12: the root, the `b` node, the five vowel nodes, and the five `t` nodes below them.",
          check: { kind: "runs", line: 17, expected: 12 },
        },
        {
          question:
            "`bent` is stored under the `e` node. How many calls have `sofar` equal to `ben`?",
          answer:
            "None. The pattern's third letter is a fixed `t`, so the `e` branch takes only its `t` child and never enters `n`.",
          check: { kind: "runs", line: 17, when: 'sofar == "ben"', expected: 0 },
        },
        {
          question: "Why is the `c` node never visited?",
          answer: "The first letter is fixed as `b`, so the search takes one child at the root.",
          check: { kind: "judged" },
        },
        {
          question:
            "What is the worst case for a pattern made only of `?`, and how does it compare with a pattern with none?",
          answer:
            "Every node down to depth L is visited, which can be the whole trie. With no wildcard the walk is one path, O(L).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "first-child-only",
      type: "predict",
      title: "A wildcard that tries one child",
      subskills: ["wildcard"],
      prompt: [
        "`count_fits` should count the stored words that fit the pattern, where `?` stands for any one letter.",
        "Give the output without running the code.",
      ],
      program: py`
        class Node:
            def __init__(self):
                self.kids = {}
                self.end = False


        def add(root, word):
            node = root
            for ch in word:
                if ch not in node.kids:
                    node.kids[ch] = Node()
                node = node.kids[ch]
            node.end = True


        def count_fits(node, pattern, i):
            if i == len(pattern):
                return 1 if node.end else 0
            ch = pattern[i]
            if ch == "?":
                total = 0
                for letter in sorted(node.kids):
                    return count_fits(node.kids[letter], pattern, i + 1)
                return total
            if ch not in node.kids:
                return 0
            return count_fits(node.kids[ch], pattern, i + 1)


        root = Node()
        for w in ["lamp", "limb", "lime", "lump"]:
            add(root, w)
        print(count_fits(root, "l?mp", 0), count_fits(root, "l?mb", 0))
      `,
      expected: { kind: "prints", stdout: "1 0\n" },
      explanation: [
        "At the `?` the loop returns the count from its first branch, `a`, and never reaches `total`. `l?mp` finds `lamp` down the `a` branch but never tries `u`, so it prints 1 instead of 2.",
        "`l?mb` finds nothing down the `a` branch, and the `i` branch, where `limb` is, is never tried, so it prints 0 instead of 1.",
      ],
      followUps: [
        {
          question: "Change line 23 so that every child is tried and the counts are added up.",
          line: 23,
          replacement: "total += count_fits(node.kids[letter], pattern, i + 1)",
          expected: { kind: "prints", stdout: "2 1\n" },
        },
      ],
    },
    {
      id: "set-or-trie",
      type: "trace",
      title: "Completions from a set and from a trie",
      subskills: ["vs-set", "ops"],
      prompt: [
        "An address bar suggests the words that start with what has been typed. `complete_from_set` asks a set of words; `complete_from_trie` asks a trie built from the same words.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        class Node:
            def __init__(self):
                self.kids = {}
                self.end = False


        def add(root, word):
            node = root
            for ch in word:
                if ch not in node.kids:
                    node.kids[ch] = Node()
                node = node.kids[ch]
            node.end = True


        def complete_from_set(words, prefix):
            found = []
            for w in words:
                if w.startswith(prefix):
                    found.append(w)
            return sorted(found)


        def collect(node, sofar, out):
            if node.end:
                out.append(sofar)
            for ch in sorted(node.kids):
                collect(node.kids[ch], sofar + ch, out)


        def complete_from_trie(root, prefix):
            node = root
            for ch in prefix:
                if ch not in node.kids:
                    return []
                node = node.kids[ch]
            out = []
            collect(node, prefix, out)
            return out


        words = {"sun", "sunny", "sunset", "sum", "salt", "sea", "seal", "sip"}
        root = Node()
        for w in sorted(words):
            add(root, w)
        print(complete_from_set(words, "sun"))
        print(complete_from_trie(root, "sun"))
        print("sum" in words, "su" in words)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`['sun', 'sunny', 'sunset']` twice, then `True False`.",
          check: {
            kind: "stdout",
            expected: "['sun', 'sunny', 'sunset']\n['sun', 'sunny', 'sunset']\nTrue False\n",
          },
        },
        {
          question: "How many times does line 19 run?",
          answer:
            "8: the set has to offer every word, because it has no idea which ones start with `sun`.",
          check: { kind: "runs", line: 19, expected: 8 },
        },
        {
          question: "How many calls to `collect` are made?",
          answer:
            "6: the `sun` node, n and y for `sunny`, and s, e and t for `sunset`. Nothing outside the `sun` subtree is visited.",
          check: { kind: "runs", line: 25, expected: 6 },
        },
        {
          question: "What does the set do as well as the trie, and what can it not do cheaply?",
          answer:
            'It answers whether a whole word is stored in O(L) on average, as `"sum" in words` shows. It cannot list completions, count words with a prefix, or find a common prefix without checking every word, O(n L).',
          check: { kind: "judged" },
        },
        {
          question:
            "Someone suggests also putting every prefix of every word into a second set. What does that fix, and what does it cost?",
          answer:
            "It makes `is this a prefix` O(L), but a word of length L adds L prefixes of up to L letters, O(L squared) space per word, and it still cannot list the completions.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "shared-start",
      type: "predict",
      title: "The longest common prefix",
      subskills: ["node", "ops"],
      prompt: [
        "`common_prefix` walks down from the root while there is only one way to go, to find the longest prefix shared by every stored word. `next(iter(d))` gives the first key of the dictionary `d`.",
        "Give the output without running the code.",
      ],
      program: py`
        class Node:
            def __init__(self):
                self.kids = {}
                self.end = False


        def add(root, word):
            node = root
            for ch in word:
                if ch not in node.kids:
                    node.kids[ch] = Node()
                node = node.kids[ch]
            node.end = True


        def common_prefix(root):
            node, out = root, ""
            while len(node.kids) == 1:
                ch = next(iter(node.kids))
                out += ch
                node = node.kids[ch]
            return out


        for words in (["plan", "plane", "planet"], ["dusk", "dust", "duet"]):
            root = Node()
            for w in words:
                add(root, w)
            print(common_prefix(root))
      `,
      expected: { kind: "prints", stdout: "planet\ndu\n" },
      explanation: [
        "Along `plan`, `plane` and `planet` every node has one child, so the walk runs to the end of `planet`. But `plan` is itself a stored word, so the shared prefix can be no longer than `plan`.",
        "For the second list the `u` node has two children, `s` and `e`, so the walk stops at `du`.",
        "The loop needs the flag as well as the child count: a node where a word ends is as far as every word goes.",
      ],
      followUps: [
        {
          question: "Change line 18 so the walk also stops where a word ends.",
          line: 18,
          replacement: "while len(node.kids) == 1 and not node.end:",
          expected: { kind: "prints", stdout: "plan\ndu\n" },
        },
      ],
    },
    {
      id: "many-prefixes",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["vs-set", "wildcard", "cost"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the structure or pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A search box shows up to five suggestions after every keystroke, drawn from 200,000 product names. Build the autocomplete.",
          answer: "Prefix trees",
          subconcept: "dsa.tries.prefix-trees",
          why: '"Autocomplete" asks for the words under a prefix once per keystroke: walk to the prefix node, then collect below it.',
        },
        {
          text: "A phone keeps a dictionary of words and, for each message typed, must flag every word in it that starts with a banned stem.",
          answer: "Prefix trees",
          subconcept: "dsa.tries.prefix-trees",
          why: '"Starts with" asked against many stems: put the stems in a trie and walk each word until a stem ends.',
        },
        {
          text: "A crossword app holds a dictionary of words. For a clue with some letters filled in and a wildcard character for each blank square, list every word that fits.",
          answer: "Prefix trees",
          subconcept: "dsa.tries.prefix-trees",
          why: '"Wildcard character" over a "dictionary of words": branch into every child at the wildcard and follow fixed letters directly.',
        },
        {
          text: "A file browser shortens a long list of paths by printing their common prefix once at the top.",
          answer: "Prefix trees",
          subconcept: "dsa.tries.prefix-trees",
          why: '"Common prefix": walk down from the root while there is one child and no word ends.',
        },
        {
          text: "A gym's door scanner must turn away a membership code if it is in the list of 50,000 cancelled codes.",
          answer: "Hash tracking",
          subconcept: "dsa.arrays.hash-tracking",
          why: '"Is in the list" is whole-name membership, which a set answers in O(L). No prefix question is asked, DSA-G2.1.',
        },
        {
          text: "Given two words, say whether one is an anagram of the other.",
          answer: "Frequency counting",
          subconcept: "dsa.arrays.frequency-counting",
          why: '"Anagram" compares letter counts, DSA-G2.2. Letter order does not matter, so a trie does not help.',
        },
        {
          text: "One password is hidden in a wall of carved runes laid out in rows. Can a player spell the word by moving through the grid, from rune to touching rune, using each rune once?",
          answer: "Backtracking",
          subconcept: "dsa.backtracking.subsets-and-combinations",
          why: '"Spell the word by moving through the grid" for one word is a grid search with marking and unmarking, DSA-M2.1. With one word to find, a trie adds nothing.',
        },
        {
          text: "A leaderboard must report the top k players by score after each round.",
          answer: "Heaps and top k",
          subconcept: "dsa.array-patterns.heap-basics",
          why: '"Top k" by a number is a heap of size k, DSA-P3.4. Nothing is matched by prefix.',
        },
        {
          text: "A spell checker keeps its 80,000 words in one sorted list and has no memory to spare. Say whether a typed word is in the list in O(log n) comparisons.",
          answer: "Binary search basics",
          subconcept: "dsa.searching-and-sorting.binary-search-basics",
          why: '"Sorted" and "O(log n)" for whole-word lookups: halve the list, DSA-G1.2. No prefix question is asked, and a trie would cost extra memory.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "trie", type: "tree" }],
    programs: [
      {
        id: "trie",
        code: py`
          class Node:
              def __init__(self, ch):
                  self.ch = ch
                  self.kids = {}
                  self.end = False


          def insert(root, word):
              node = root
              for ch in word:
                  if ch not in node.kids:
                      node.kids[ch] = Node(ch)
                  node = node.kids[ch]
              node.end = True


          def lookup(root, text):
              node = root
              for ch in text:
                  if ch not in node.kids:
                      return None
                  node = node.kids[ch]
              return node


          def demo(words, probe):
              root = Node("")
              for w in words:
                  insert(root, w)
              node = lookup(root, probe)
              return node is not None and node.end
        `,
        bind: [
          {
            type: "tree",
            shape: "nary",
            expr: "root",
            value: "ch",
            children: ["kids"],
            pointers: [{ name: "node", expr: "node" }],
            marks: "shade(root, node)",
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: 'insert "tea", "ten", "to", then look up "te"',
        program: "trie",
        setup: py`
          def every(n):
              yield n
              for k in n.kids.values():
                  yield from every(k)


          def shade(root, node):
              path = []
              if node is not None:
                  n = node
                  while n is not root:
                      path.append(n)
                      n = next(p for p in every(root) if n in p.kids.values())
                  path.append(root)
              out = {}
              for n in every(root):
                  if any(n is p for p in path):
                      out[n] = "found" if n.end else "active"
                  elif n.end:
                      out[n] = "done"
              return out
        `,
        call: 'demo(["tea", "ten", "to"], "te")',
        lines: "selected",
        steps: [
          {
            line: 12,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 12,
              },
            ],
            caption: "`t` is missing under the root, so create it.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: [],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t1",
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
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "Move down to `t`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 12,
              },
            ],
            caption: "Create `e` under `t`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: [],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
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
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "Move to `e`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 12,
              },
            ],
            caption: "Create `a` under `e`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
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
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "Move to `a`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 14,
              },
            ],
            caption: "Set the flag on `a`: `tea` is a word.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "found",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
            ],
            returns: null,
          },
          {
            line: 13,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "`t` is already there, so `ten` just moves down to it.",
            ask: {
              kind: "choice",
              prompt: "Does inserting `ten` create a second `t` node?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "len(root.kids)",
                expected: "1",
              },
            },
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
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
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "`e` is there too: move to it.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 12,
              },
            ],
            caption: "Create `n` under `e`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "n",
                    children: [],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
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
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "Move to `n`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "n",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 14,
              },
            ],
            caption: "Flag `n`: `ten` is a word.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "n",
                    children: [],
                    mark: "found",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
            returns: null,
          },
          {
            line: 13,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "`to` starts on the shared `t`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 12,
              },
            ],
            caption: "Create `o` under `t`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3", "t6"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "o",
                    children: [],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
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
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "Move to `o`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3", "t6"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "o",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 14,
              },
            ],
            caption: "Flag `o`: `to` is a word. The trie holds six nodes, root included.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3", "t6"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "o",
                    children: [],
                    mark: "found",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t6",
                  },
                ],
              },
            ],
            returns: null,
          },
          {
            line: 22,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "lookup",
                line: 22,
              },
            ],
            caption: "Look up `te`: move to `t`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3", "t6"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "o",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
          },
          {
            line: 22,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "lookup",
                line: 22,
              },
            ],
            caption: "Move to `e`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3", "t6"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "o",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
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
                function: "lookup",
                line: 23,
              },
            ],
            caption: "Every letter was found, so `te` is a prefix. Return its node.",
            ask: {
              kind: "choice",
              prompt: "Is `te` a stored word?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "node.end",
                expected: "False",
              },
            },
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3", "t6"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "o",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
            ],
            returns: "<Node object>",
          },
          {
            line: 31,
            caption: "`e` carries no flag, so `te` is a prefix but not a word: return False.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "t",
                    children: ["t3", "t6"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "e",
                    children: ["t4", "t5"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "a",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t6",
                    value: "o",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
            ],
            returns: false,
          },
        ],
      },
      {
        id: "B",
        label: 'insert "inn", "in", "ink", then look up "in"',
        program: "trie",
        setup: py`
          def every(n):
              yield n
              for k in n.kids.values():
                  yield from every(k)


          def shade(root, node):
              path = []
              if node is not None:
                  n = node
                  while n is not root:
                      path.append(n)
                      n = next(p for p in every(root) if n in p.kids.values())
                  path.append(root)
              out = {}
              for n in every(root):
                  if any(n is p for p in path):
                      out[n] = "found" if n.end else "active"
                  elif n.end:
                      out[n] = "done"
              return out
        `,
        call: 'demo(["inn", "in", "ink"], "in")',
        lines: "selected",
        steps: [
          {
            line: 12,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 12,
              },
            ],
            caption: "Create `i` under the root.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: [],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t1",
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
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "Move to `i`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 12,
              },
            ],
            caption: "Create `n` under `i`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: [],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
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
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "Move to `n`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 12,
              },
            ],
            caption: "Create a second `n` under the first.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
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
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "Move to the second `n`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 14,
              },
            ],
            caption: "Flag it: `inn` is a word.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "found",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t4",
                  },
                ],
              },
            ],
            returns: null,
          },
          {
            line: 13,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "`in` moves to the existing `i`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4"],
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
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
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "Then to the existing first `n`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4"],
                    mark: "active",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 14,
              },
            ],
            caption: "Flag the first `n`: `in` is a word, even though the node has a child.",
            ask: {
              kind: "choice",
              prompt: "Did inserting `in` create any node?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "sum(1 for _ in every(root))",
                expected: "4",
              },
            },
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4"],
                    mark: "found",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
            ],
            returns: null,
          },
          {
            line: 13,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "`ink` moves to `i`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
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
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "Then to the first `n`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4"],
                    mark: "found",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 12,
              },
            ],
            caption: "`k` is missing, so create it beside the second `n`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4", "t5"],
                    mark: "found",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "k",
                    children: [],
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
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
                line: 29,
              },
              {
                function: "insert",
                line: 13,
              },
            ],
            caption: "Move to `k`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4", "t5"],
                    mark: "found",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "k",
                    children: [],
                    mark: "active",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
          },
          {
            line: 14,
            stack: [
              {
                function: "demo",
                line: 29,
              },
              {
                function: "insert",
                line: 14,
              },
            ],
            caption: "Flag `k`: `ink` is a word.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4", "t5"],
                    mark: "found",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "k",
                    children: [],
                    mark: "found",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t5",
                  },
                ],
              },
            ],
            returns: null,
          },
          {
            line: 22,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "lookup",
                line: 22,
              },
            ],
            caption: "Look up `in`: move to `i`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4", "t5"],
                    mark: "done",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "k",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t2",
                  },
                ],
              },
            ],
          },
          {
            line: 22,
            stack: [
              {
                function: "demo",
                line: 30,
              },
              {
                function: "lookup",
                line: 22,
              },
            ],
            caption: "Move to the first `n`.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4", "t5"],
                    mark: "found",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "k",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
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
                function: "lookup",
                line: 23,
              },
            ],
            caption: "Every letter was found. Return the node.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4", "t5"],
                    mark: "found",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "k",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
            ],
            returns: "<Node object>",
          },
          {
            line: 31,
            caption: "The `n` node carries the flag, so `in` is a stored word: return True.",
            views: [
              {
                type: "tree",
                root: "t1",
                nodes: [
                  {
                    id: "t1",
                    value: "",
                    children: ["t2"],
                    mark: "active",
                  },
                  {
                    id: "t2",
                    value: "i",
                    children: ["t3"],
                    mark: "active",
                  },
                  {
                    id: "t3",
                    value: "n",
                    children: ["t4", "t5"],
                    mark: "found",
                  },
                  {
                    id: "t4",
                    value: "n",
                    children: [],
                    mark: "done",
                  },
                  {
                    id: "t5",
                    value: "k",
                    children: [],
                    mark: "done",
                  },
                ],
                pointers: [
                  {
                    name: "node",
                    node: "t3",
                  },
                ],
              },
            ],
            returns: true,
          },
        ],
      },
    ],
  },

  problems: [
    {
      order: 1,
      number: 208,
      title: "Implement Trie (Prefix Tree)",
      url: "https://leetcode.com/problems/implement-trie-prefix-tree/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Insert, search and prefix search.",
    },
    {
      order: 2,
      number: 211,
      title: "Design Add and Search Words Data Structure",
      url: "https://leetcode.com/problems/design-add-and-search-words-data-structure/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A wildcard that branches into every child.",
    },
  ],

  defence: [
    '"Why a trie and not a set of words?"',
    '"What does each operation cost, and why does the number of stored words not appear?"',
    '"Give me a word that is a prefix of another stored word. How does your search tell the two apart?"',
    '"The interviewer adds a wildcard that matches any letter. What changes, and what is the worst case now?"',
  ],
} satisfies SubconceptInput;
