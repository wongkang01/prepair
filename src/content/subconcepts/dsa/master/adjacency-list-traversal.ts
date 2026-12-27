// DSA-M1.1 Graph Traversal and Connectivity: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.graphs.adjacency-list-traversal",
  code: "DSA-M1.1",
  track: "dsa",
  tier: "master",
  subtier: 1,
  pattern: "Graphs",
  name: "Graph Traversal and Connectivity",
  summary:
    "Turn a statement into nodes and edges, then search it with a visited set: breadth-first search for the fewest moves, a traversal per component to count groups, and union-find when edges arrive one at a time.",
  buildsOn: ["dsa.binary-trees.level-order-bfs", "dsa.grids.grid-flood-fill"],
  followedBy: ["dsa.graphs.topological-sort", "dsa.graphs.weighted-shortest-paths"],

  triggers: [
    "connected",
    "is there a path",
    "number of groups",
    "clone the graph",
    "minimum number of moves",
    "connections arrive one at a time",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A graph is a set of nodes joined by edges. Most statements hand you the edges as a list of pairs, so the first step is an adjacency list: a dictionary or a list from each node to its neighbours. An undirected edge goes into both nodes' lists, a directed edge into one.",
      },
      {
        kind: "text",
        text: "Depth-first search uses a stack or recursion, and breadth-first search uses a queue. Both keep a visited set and mark a node the moment it is first discovered, so it enters the stack or queue once.",
      },
      {
        kind: "text",
        text: "To count connected components, loop over the nodes and start a traversal from each one that is still unvisited; the number of starts is the answer.",
      },
      {
        kind: "text",
        text: "Some graphs are never given. In a puzzle, each state is a node and each legal move is an edge, and you generate a state's neighbours only when you take it from the queue. Breadth-first search takes states in order of moves made.",
      },
      {
        kind: "text",
        text: "When edges arrive one at a time and the only question is whether two nodes are connected, use union-find. Each node has a parent pointer and each group has a root. `find` walks to the root and then points every node it passed straight at it, which is path compression. `union` hangs one root under the other.",
      },
    ],
    links: [
      {
        title: "Depth-First Search: Graphs Overview",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/graphs-overview",
      },
      {
        title: "Adjacency List",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/adjacency-list",
      },
      {
        title: "Copy Graph",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/copy-graph",
        note: "the dictionary from each old node to its copy",
      },
      {
        title: "Graph Valid Tree",
        url: "https://www.hellointerview.com/learn/code/depth-first-search/graph-valid-tree",
        note: "the cycle check and the edge count",
      },
      {
        title: "Bus Routes",
        url: "https://www.hellointerview.com/learn/code/breadth-first-search/bus-routes",
        note: "how the nodes are chosen before the search starts",
      },
      {
        title: "CP-Algorithms: Disjoint Set Union",
        url: "https://cp-algorithms.com/data_structures/disjoint_set_union.html",
        note: "the opening sections, up to path compression and union by size",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "adjacency",
        title: "Adjacency list",
        statement: "Build an adjacency list from an edge list, for directed and undirected graphs.",
        opening:
          '"I hand you a list of pairs of friends. Before any search, what do you build, and what changes if the pairs say who follows whom?"',
        level4:
          '"An adjacency list: a dictionary or a list from each person to the people they are joined to. Friendship goes both ways, so each pair adds two entries. Following goes one way, so each pair adds one entry, from the follower. I create an entry for every person first, so someone with no pairs still appears, otherwise a count of groups misses them. Building it is O(V + E) time and space. A matrix would cost V squared space and only pays off when the graph is dense."',
        belowLevel4:
          "The player adds only one direction for an undirected graph, or forgets nodes that have no edges.",
      },
      {
        id: "visited-set",
        title: "Visited set",
        statement: "Traverse with a visited set and explain what breaks without it.",
        opening: '"Why does a graph traversal need a visited set when a tree traversal does not?"',
        level4:
          '"A tree has no cycles and one path to each node, so a traversal never meets a node twice. A graph can have cycles and several paths to a node. Without a record of visited nodes the search goes round a cycle forever, and even without a cycle it repeats work for every extra path. I add a node to the set when I first discover it, before it goes on the queue, so it goes on the queue once. If I marked it only when I took it off, it could sit in the queue several times."',
        belowLevel4:
          "The player marks nodes only when they are taken off the queue, or cannot say what goes wrong on a cycle.",
        followUps: [
          {
            when: "The player says marking on discovery and marking on removal are the same.",
            ask: '"Run breadth-first search from a on the square a-b, b-c, c-d, d-a, marking a node only when it comes off the queue. How many times does c go on the queue?"',
          },
        ],
      },
      {
        id: "components-and-cycles",
        title: "Components and cycles",
        statement: "Count connected components, and detect a cycle in an undirected graph.",
        opening:
          '"Seven depots, Ely, Ripon, Wells, Truro, Derby, Perth and Bath, are joined by the two-way roads Ely-Ripon, Ripon-Wells, Wells-Ely, Truro-Derby and Derby-Perth. Count the separate groups, then tell me whether the network has a cycle."',
        level4:
          '"I build the adjacency list with an entry for all seven depots, then loop over every depot, and each time I meet one that is not visited I start a traversal from it and add one to the count. That gives three groups: Ely, Ripon and Wells; Truro, Derby and Perth; and Bath on its own, which a loop over the roads alone would miss. The whole loop is O(V + E) because each depot is visited once. For a cycle I run depth-first search and pass down the depot I came from. From Ely to Ripon to Wells, Wells sees Ely, which is visited and is not its parent, so Ely, Ripon and Wells form a cycle. I have to skip the parent, because every two-way road also points back. With union-find, the road Wells-Ely finds both ends already share a root. A quick count agrees: a graph with no cycle and 3 groups over 7 nodes has exactly 4 edges, and this one has 5."',
        belowLevel4:
          "The player loops only over nodes that appear in edges, or treats the edge back to the parent as a cycle.",
      },
      {
        id: "state-space-bfs",
        title: "State-space search",
        statement:
          "Treat a puzzle as a graph: define a state, generate its neighbours on the fly, and use breadth-first search for the fewest moves.",
        opening:
          '"A robot starts at 0 and can jump forward 3 or back 1. What is the fewest number of jumps to reach 11, and how do you find it when nobody gives you a graph?"',
        level4:
          '"Each position is a node and each jump is an edge, but I never build the graph. When I take a position off the queue I generate its two neighbours. Breadth-first search takes positions in order of jumps made, so the first time 11 comes off the queue its distance is the fewest: five, four jumps forward to 12 and one back. I keep a visited set over positions, and a bound on the positions, because without it an unreachable target would keep the search running forever. The cost is the number of states times the moves from each. Depth-first search would find some path, not the shortest."',
        belowLevel4:
          "The player tries to build the whole graph first, or uses depth-first search and returns the first path found.",
      },
      {
        id: "union-find",
        title: "Union-find",
        statement:
          "Implement union-find with path compression, and choose it when edges arrive over time and only connectivity matters.",
        opening:
          '"Roads between villages open one at a time. After each one, say how many villages can now reach the capital."',
        level4:
          '"Union-find, with a size kept at each root. Each village has a parent pointer and a root is its own parent. `find` follows the pointers to the root, then points every node on the way straight at the root, which is path compression. For a new road I find both roots. If they are equal, the road joins villages that were already connected and nothing changes. Otherwise I hang the smaller group\'s root under the larger one and add the sizes, and the answer is the size at the root of the capital. With compression, and union by size added, each operation is close to constant on average. Searching the graph again after every road would cost O(V + E) each time. Union-find cannot give a path or remove a road, so it only fits when connectivity is all that is asked."',
        belowLevel4:
          "The player rebuilds and searches the graph after every edge, or writes `find` without compression.",
      },
      {
        id: "traversal-cost",
        title: "Traversal cost",
        statement: "Give O(V + E) for a traversal.",
        opening:
          '"What does a breadth-first search over an adjacency list cost, and why is it not V times E?"',
        level4:
          '"O(V + E) time. The visited set lets each node onto the queue once, and when I take a node off I read its adjacency list once, so over the whole run I read every list once: E entries for a directed graph and 2E for an undirected one. Space is O(V) for the visited set and the queue. With an adjacency matrix, finding one node\'s neighbours costs V, so the same search becomes O(V squared)."',
        belowLevel4:
          "The player multiplies V by E, or leaves out the space for the visited set and the queue.",
      },
    ],
  },

  drills: [
    {
      id: "roads-bfs",
      type: "trace",
      title: "Breadth-first search over six roads",
      subskills: ["adjacency", "visited-set", "traversal-cost"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:algorithm",
      program: py`
        from collections import deque


        def build(edges):
            adj = {}
            for a, b in edges:
                adj.setdefault(a, []).append(b)
                adj.setdefault(b, []).append(a)
            return adj


        def bfs(adj, start):
            dist = {start: 0}
            queue = deque([start])
            order = []
            while queue:
                node = queue.popleft()
                order.append(node)
                for nxt in adj.get(node, []):
                    if nxt not in dist:
                        dist[nxt] = dist[node] + 1
                        queue.append(nxt)
            return order, dist


        roads = [("a", "b"), ("a", "c"), ("b", "d"), ("c", "d"), ("d", "e"), ("f", "g")]
        adj = build(roads)
        order, dist = bfs(adj, "a")
        print(order)
        print(dist["e"], "g" in dist)
      `,
      checkpoints: [
        {
          question: 'What is `adj["d"]` once `build` has run?',
          answer: '`["b", "c", "e"]`',
          check: { kind: "value", expr: 'adj["d"]', expected: '["b", "c", "e"]' },
        },
        {
          question: "What is in the queue just after `b` is taken off it?",
          answer: '`["c"]`',
          check: {
            kind: "value",
            expr: "list(queue)",
            expected: '["c"]',
            accept: ["'c'"],
            at: { line: 18, when: 'node == "b"' },
          },
        },
        {
          question: "What is in the queue just after `d` is taken off it?",
          answer: "Nothing. `e` is only added once `d`'s neighbours are read.",
          check: {
            kind: "value",
            expr: "list(queue)",
            expected: "[]",
            at: { line: 18, when: 'node == "d"' },
          },
        },
        {
          question: "Which nodes are given a distance on line 21, in order?",
          answer:
            "`b`, `c`, `d` and `e`. When `c` reaches `d`, `d` already has a distance from `b`.",
          check: {
            kind: "value",
            expr: "nxt",
            expected: '["b", "c", "d", "e"]',
            at: { line: 21, hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`['a', 'b', 'c', 'd', 'e']`, then `3 False`.",
          check: { kind: "stdout", expected: "['a', 'b', 'c', 'd', 'e']\n3 False\n" },
        },
        {
          question: "What does `bfs` cost in terms of V nodes and E edges, and why not V times E?",
          answer:
            "O(V + E). Each node enters the queue once, and its list is read once when it leaves, so every list is read once over the whole run.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "cables-union-find",
      type: "trace",
      title: "Union-find over five cables",
      subskills: ["union-find", "components-and-cycles"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:algorithm",
      program: py`
        def find(parent, x):
            if parent[x] != x:
                parent[x] = find(parent, parent[x])
            return parent[x]


        def union(parent, a, b):
            ra, rb = find(parent, a), find(parent, b)
            if ra == rb:
                return False
            parent[ra] = rb
            return True


        parent = list(range(5))
        networks = 5
        for a, b in [(0, 1), (2, 3), (1, 3), (0, 2), (3, 4)]:
            if union(parent, a, b):
                networks -= 1
            print(networks)
        print(parent)
      `,
      checkpoints: [
        {
          question: "What is `parent` once the cable `(1, 3)` has been joined?",
          answer: "`[1, 3, 3, 3, 4]`",
          check: {
            kind: "value",
            expr: "parent",
            expected: "[1, 3, 3, 3, 4]",
            at: { line: 17, when: "(a, b) == (1, 3)" },
          },
        },
        {
          question: "During the cable `(0, 2)`, what does `find(parent, 0)` return?",
          answer: "`3`, by way of 1.",
          check: {
            kind: "value",
            expr: "returning",
            expected: "3",
            at: { line: 4, moment: "after", when: "x == 0 and (a, b) == (0, 2)" },
          },
        },
        {
          question: "What is `parent` once the cable `(0, 2)` has been handled?",
          answer: "`[3, 3, 3, 3, 4]`. Path compression pointed 0 straight at 3.",
          check: {
            kind: "value",
            expr: "parent",
            expected: "[3, 3, 3, 3, 4]",
            at: { line: 17, when: "(a, b) == (0, 2)" },
          },
        },
        {
          question: "What is printed?",
          answer: "`4`, `3`, `2`, `2` and `1`, one per line, then `[3, 3, 3, 4, 4]`.",
          check: { kind: "stdout", expected: "4\n3\n2\n2\n1\n[3, 3, 3, 4, 4]\n" },
        },
        {
          question: "Which cable `(a, b)` leaves the count unchanged?",
          answer:
            "`(0, 2)`. Both ends already have the root 3, so the cable joins two machines that were already connected, and it closes a cycle.",
          check: {
            kind: "value",
            expr: "(a, b)",
            expected: "(0, 2)",
            at: { line: 10 },
          },
        },
        {
          question:
            "At the end, 0 points at 3 and not at the root 4. Is the structure broken? Why not?",
          answer:
            "No. `find(parent, 0)` still reaches 4 through 3. Compression only happens during a `find`, and no `find` on 0 ran after 3 was hung under 4.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "button-presses",
      type: "trace",
      title: "Fewest presses from 1 to 10",
      subskills: ["state-space-bfs"],
      prompt: [
        "A display shows a number. One button adds 1 and another multiplies by 3, and the display cannot go above 30.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        from collections import deque


        def fewest_presses(start, target, limit):
            dist = {start: 0}
            parent = {start: None}
            queue = deque([start])
            while queue:
                x = queue.popleft()
                if x == target:
                    break
                for y in (x + 1, x * 3):
                    if y <= limit and y not in dist:
                        dist[y] = dist[x] + 1
                        parent[y] = x
                        queue.append(y)
            path = []
            node = target
            while node is not None:
                path.append(node)
                node = parent[node]
            return dist[target], path[::-1]


        print(fewest_presses(1, 10, 30))
      `,
      checkpoints: [
        {
          question: "What is in the queue just after 6 is taken off it?",
          answer: "`[4, 9]`",
          check: {
            kind: "value",
            expr: "list(queue)",
            expected: "[4, 9]",
            at: { line: 10, when: "x == 6" },
          },
        },
        {
          question: "How many states have a distance when 10 is taken off the queue?",
          answer: "17.",
          check: {
            kind: "value",
            expr: "len(dist)",
            expected: "17",
            at: { line: 10, when: "x == 10" },
          },
        },
        {
          question: "What are `dist[10]` and `parent[10]`?",
          answer: "3 and 9: 10 was discovered from 9.",
          check: {
            kind: "value",
            expr: "(dist[10], parent[10])",
            expected: "(3, 9)",
            at: { line: 17 },
          },
        },
        {
          question: "What is printed?",
          answer: "`(3, [1, 3, 9, 10])`",
          check: { kind: "stdout", expected: "(3, [1, 3, 9, 10])\n" },
        },
        {
          question:
            "Why is the first time 10 comes off the queue guaranteed to be the fewest presses?",
          answer:
            "The queue holds states in order of distance, so every state at distance 2 leaves before any at distance 3. A shorter route to 10 would have put it in the queue earlier.",
          check: { kind: "judged" },
        },
        {
          question: "What could go wrong if the `y <= limit` test were removed?",
          answer:
            "Multiplying by 3 makes ever larger states, so the search explores far more of them. If the target could not be reached, the loop would never end.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "no-visited-check",
      type: "predict",
      title: "A visited set that is never read",
      subskills: ["visited-set"],
      prompt: ["Give the output without running the code."],
      program: py`
        graph = {"a": ["b"], "b": ["c"], "c": ["a"]}
        seen = set()


        def visit(node):
            seen.add(node)
            for nxt in graph[node]:
                visit(nxt)


        print("start")
        visit("a")
        print(len(seen))
      `,
      expected: { kind: "raises", exception: "RecursionError", stdout: "start\n" },
      explanation: [
        "The set is filled but never checked, so the search goes a, b, c, a, b, c and so on until the call stack runs out.",
        "`start` is printed first, and `RecursionError` ends the run before the last line.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints `start` and then `3`.",
          line: 8,
          replacement: "if nxt not in seen: visit(nxt)",
          expected: { kind: "prints", stdout: "start\n3\n" },
        },
      ],
    },
    {
      id: "isolated-nodes",
      type: "predict",
      title: "Counting groups from the edge list",
      subskills: ["components-and-cycles", "adjacency"],
      prompt: ["Give the output without running the code."],
      program: py`
        from collections import defaultdict


        def count_groups(n, pairs):
            adj = defaultdict(list)
            for a, b in pairs:
                adj[a].append(b)
                adj[b].append(a)
            seen = set()
            groups = 0
            for node in adj:
                if node not in seen:
                    groups += 1
                    stack = [node]
                    seen.add(node)
                    while stack:
                        cur = stack.pop()
                        for nxt in adj[cur]:
                            if nxt not in seen:
                                seen.add(nxt)
                                stack.append(nxt)
            return groups


        print(count_groups(6, [(0, 1), (1, 2), (3, 4)]))
      `,
      expected: { kind: "prints", stdout: "2\n" },
      explanation: [
        "The groups are {0, 1, 2}, {3, 4} and {5}, but node 5 is in no pair, so it never becomes a key of `adj`.",
        "The outer loop walks the keys of `adj`, so it counts only the two groups that have an edge.",
      ],
      followUps: [
        {
          question: "Change one line so that the program counts all three groups.",
          line: 11,
          replacement: "for node in range(n):",
          expected: { kind: "prints", stdout: "3\n" },
        },
      ],
    },
    {
      id: "parent-edge",
      type: "predict",
      title: "Cycle check that skips the wrong node",
      subskills: ["components-and-cycles"],
      prompt: ["Give the output without running the code."],
      program: py`
        def has_cycle(adj):
            seen = set()

            def dfs(node, parent):
                seen.add(node)
                for nxt in adj[node]:
                    if nxt == node:
                        continue
                    if nxt in seen or dfs(nxt, node):
                        return True
                return False

            return any(dfs(start, None) for start in adj if start not in seen)


        line = {"a": ["b"], "b": ["a", "c"], "c": ["b"]}
        loop = {"a": ["b", "c"], "b": ["a", "c"], "c": ["a", "b"]}
        print(has_cycle(line), has_cycle(loop))
      `,
      expected: { kind: "prints", stdout: "True True\n" },
      explanation: [
        "`line` is a path a-b-c with no cycle. From b, the edge back to a finds a node that is already seen, and the check skips only `node` itself, not the node it came from.",
        "Every undirected edge points back to the parent, so this version reports a cycle in any graph with an edge.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints `False True`.",
          line: 7,
          replacement: "if nxt == parent:",
          expected: { kind: "prints", stdout: "False True\n" },
        },
      ],
    },
    {
      id: "build-adjacency",
      type: "implement",
      title: "adjacency(n, edges, directed)",
      subskills: ["adjacency"],
      prompt: [
        "Write `adjacency(n, edges, directed)`. The nodes are the numbers 0 to n - 1, and `edges` is a list of `[a, b]` pairs.",
        "Return a list of n lists, where list i holds the neighbours of node i in the order the edges give them. When `directed` is false, each edge joins both ways. A node with no edges gets an empty list.",
      ],
      starter: py`
        def adjacency(n, edges, directed):
            pass
      `,
      tests: [
        {
          call: "adjacency(4, [[0, 1], [1, 2], [2, 0]], False)",
          expected: "[[1, 2], [0, 2], [1, 0], []]",
        },
        { call: "adjacency(3, [[0, 1], [1, 2], [2, 0]], True)", expected: "[[1], [2], [0]]" },
        { call: "adjacency(3, [[2, 0]], True)", expected: "[[], [], [0]]" },
        { call: "adjacency(2, [], False)", expected: "[[], []]" },
      ],
      reference: py`
        def adjacency(n, edges, directed):
            adj = [[] for _ in range(n)]
            for a, b in edges:
                adj[a].append(b)
                if not directed:
                    adj[b].append(a)
            return adj
      `,
      wrong: [
        {
          why: "Builds the outer list with `[[]] * n`, so every node shares one list and each edge lands in all of them.",
          code: py`
            def adjacency(n, edges, directed):
                adj = [[]] * n
                for a, b in edges:
                    adj[a].append(b)
                    if not directed:
                        adj[b].append(a)
                return adj
          `,
        },
        {
          why: "Adds only one direction, so an undirected edge can be followed from one end and not the other.",
          code: py`
            def adjacency(n, edges, directed):
                adj = [[] for _ in range(n)]
                for a, b in edges:
                    adj[a].append(b)
                return adj
          `,
        },
        {
          why: "Creates entries only for nodes that appear in an edge, so a node with no edges is missing.",
          code: py`
            def adjacency(n, edges, directed):
                adj = {}
                for a, b in edges:
                    adj.setdefault(a, []).append(b)
                    if not directed:
                        adj.setdefault(b, []).append(a)
                return [adj[i] for i in sorted(adj)]
          `,
        },
      ],
    },
    {
      id: "find-with-compression",
      type: "implement",
      title: "UnionFind.find with path compression",
      subskills: ["union-find"],
      prompt: [
        "`UnionFind` keeps a parent pointer for each node, and a root is its own parent. `union` is written for you.",
        "Write `find(x)`. It returns the root of x's group, and before it returns it points every node on the path from x straight at the root.",
      ],
      starter: py`
        class UnionFind:
            def __init__(self, n):
                self.parent = list(range(n))

            def find(self, x):
                pass

            def union(self, a, b):
                ra, rb = self.find(a), self.find(b)
                if ra == rb:
                    return False
                self.parent[ra] = rb
                return True
      `,
      tests: [
        {
          setup: py`
            uf = UnionFind(5)
            uf.parent = [0, 0, 1, 2, 3]
          `,
          call: "uf.find(4)",
          expected: "0",
        },
        {
          setup: py`
            uf = UnionFind(5)
            uf.parent = [0, 0, 1, 2, 3]
            uf.find(4)
          `,
          call: "uf.parent",
          expected: "[0, 0, 0, 0, 0]",
        },
        {
          setup: "uf = UnionFind(4)\n",
          call: "[uf.union(0, 1), uf.union(2, 3), uf.union(1, 3), uf.union(0, 2)]",
          expected: "[True, True, True, False]",
        },
        {
          setup: "uf = UnionFind(3)\n",
          call: "(uf.find(2), uf.parent)",
          expected: "(2, [0, 1, 2])",
        },
      ],
      reference: py`
        class UnionFind:
            def __init__(self, n):
                self.parent = list(range(n))

            def find(self, x):
                if self.parent[x] != x:
                    self.parent[x] = self.find(self.parent[x])
                return self.parent[x]

            def union(self, a, b):
                ra, rb = self.find(a), self.find(b)
                if ra == rb:
                    return False
                self.parent[ra] = rb
                return True
      `,
      alsoAccepted: [
        py`
          class UnionFind:
              def __init__(self, n):
                  self.parent = list(range(n))

              def find(self, x):
                  root = x
                  while self.parent[root] != root:
                      root = self.parent[root]
                  while self.parent[x] != root:
                      self.parent[x], x = root, self.parent[x]
                  return root

              def union(self, a, b):
                  ra, rb = self.find(a), self.find(b)
                  if ra == rb:
                      return False
                  self.parent[ra] = rb
                  return True
        `,
      ],
      wrong: [
        {
          why: "Finds the root but leaves every pointer as it was, so long chains stay long.",
          code: py`
            class UnionFind:
                def __init__(self, n):
                    self.parent = list(range(n))

                def find(self, x):
                    while self.parent[x] != x:
                        x = self.parent[x]
                    return x

                def union(self, a, b):
                    ra, rb = self.find(a), self.find(b)
                    if ra == rb:
                        return False
                    self.parent[ra] = rb
                    return True
          `,
        },
        {
          why: "Follows one pointer and returns, so it gives the parent instead of the root.",
          code: py`
            class UnionFind:
                def __init__(self, n):
                    self.parent = list(range(n))

                def find(self, x):
                    return self.parent[x]

                def union(self, a, b):
                    ra, rb = self.find(a), self.find(b)
                    if ra == rb:
                        return False
                    self.parent[ra] = rb
                    return True
          `,
        },
      ],
    },
    {
      id: "list-or-matrix",
      type: "trace",
      title: "The same search over a list and a matrix",
      subskills: ["traversal-cost", "adjacency"],
      prompt: [
        "Both functions run breadth-first search over the same six nodes joined in a line. One reads an adjacency list, the other an adjacency matrix.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        from collections import deque


        def bfs_list(adj, start):
            seen = {start}
            queue = deque([start])
            while queue:
                node = queue.popleft()
                for nxt in adj[node]:
                    if nxt not in seen:
                        seen.add(nxt)
                        queue.append(nxt)
            return len(seen)


        def bfs_matrix(matrix, start):
            seen = {start}
            queue = deque([start])
            while queue:
                node = queue.popleft()
                for nxt in range(len(matrix)):
                    if matrix[node][nxt] and nxt not in seen:
                        seen.add(nxt)
                        queue.append(nxt)
            return len(seen)


        edges = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5)]
        adj = {v: [] for v in range(6)}
        matrix = [[0] * 6 for _ in range(6)]
        for a, b in edges:
            adj[a].append(b)
            adj[b].append(a)
            matrix[a][b] = matrix[b][a] = 1
        print(bfs_list(adj, 0), bfs_matrix(matrix, 0))
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`6 6`: both searches reach every node.",
          check: { kind: "stdout", expected: "6 6\n" },
        },
        {
          question: "How many times does the test on line 10 run in `bfs_list`?",
          answer:
            "10: each of the 5 edges sits in two lists, and each list is read once, when its node leaves the queue.",
          check: { kind: "runs", line: 10, expected: 10 },
        },
        {
          question: "How many times does the test on line 22 run in `bfs_matrix`?",
          answer: "36: each of the 6 nodes reads a whole row of 6 cells.",
          check: { kind: "runs", line: 22, expected: 36 },
        },
        {
          question:
            "Turn the two counts into bounds for V nodes and E edges. When would the matrix not cost more?",
          answer:
            "The list version is O(V + E): every node leaves the queue once and every list is read once, 2E entries for an undirected graph. The matrix version is O(V squared), because each node reads a row of V cells. They match only when the graph is dense, with E close to V squared.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "hidden-graphs",
      type: "trigger",
      title: "Nine unlabelled statements",
      subskills: ["adjacency", "state-space-bfs", "union-find"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A messaging app records mutual friendships as pairs of user ids. Give the number of groups of friends that have no link to each other.",
          answer: "Graph traversal and connectivity",
          subconcept: "dsa.graphs.adjacency-list-traversal",
          why: '"Number of groups" is a count of connected components: users are nodes, friendships are undirected edges.',
        },
        {
          text: "A museum lists which rooms share a doorway. Is there a path a visitor can walk from the entrance hall to the roof garden?",
          answer: "Graph traversal and connectivity",
          subconcept: "dsa.graphs.adjacency-list-traversal",
          why: '"Is there a path": rooms are nodes and doorways are edges.',
        },
        {
          text: "A frog on a number line starts at 2 and can jump 4 forward or 1 back. Find the minimum number of moves that land it on 9.",
          answer: "Graph traversal and connectivity",
          subconcept: "dsa.graphs.adjacency-list-traversal",
          why: '"Minimum number of moves" between positions is breadth-first search over states, with each jump generating an edge.',
        },
        {
          text: "Network connections arrive one at a time. After each one, report how many separate networks there are.",
          answer: "Graph traversal and connectivity",
          subconcept: "dsa.graphs.adjacency-list-traversal",
          why: '"Connections arrive one at a time" with only a connectivity question is union-find: each join of two roots removes one network.',
        },
        {
          text: "Clone the graph of a test network for a staging copy, but leave out every link to a server marked retired.",
          answer: "Graph traversal and connectivity",
          subconcept: "dsa.graphs.adjacency-list-traversal",
          why: '"Clone the graph": a traversal with a dictionary from each original node to its copy, which also serves as the visited set, skipping retired servers as it goes.',
        },
        {
          text: "Each module of a build must come before the modules that import it. Give an order that works.",
          answer: "Topological sort",
          subconcept: "dsa.graphs.topological-sort",
          why: '"Must come before" is an ordering constraint on directed edges, DSA-M1.2.',
        },
        {
          text: "Flights between cities each have a price. Find the cheapest route from Leeds to Lisbon.",
          answer: "Weighted shortest paths",
          subconcept: "dsa.graphs.weighted-shortest-paths",
          why: '"Cheapest route" over priced edges needs Dijkstra, DSA-M1.3. Breadth-first search would count flights, not money.',
        },
        {
          text: "A satellite photo is a grid of land and water cells. Give the number of islands, where land touches land along a side.",
          answer: "Grid traversal",
          accept: ["Graph traversal and connectivity"],
          subconcept: "dsa.grids.grid-flood-fill",
          why: '"Number of islands": the graph is the grid itself, with up to four neighbours per cell, DSA-D7.1. No adjacency list is built.',
        },
        {
          text: "An org chart is a tree. Report the staff level by level, from the chief executive down.",
          answer: "Level-order BFS",
          subconcept: "dsa.binary-trees.level-order-bfs",
          why: '"Level by level" in a tree is level-order search, DSA-P2.6. A tree needs no visited set.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "graph", type: "graph" },
      { id: "frontier", type: "sequence" },
    ],
    programs: [
      {
        id: "bfs",
        code: py`
          from collections import deque


          def bfs(adj, start):
              dist = {start: 0}
              queue = deque([start])
              while queue:
                  node = queue.popleft()
                  for nxt in adj[node]:
                      if nxt not in dist:
                          dist[nxt] = dist[node] + 1
                          queue.append(nxt)
              return dist
        `,
        bind: [
          { type: "graph", edges: "adj", directed: false, values: "dist" },
          {
            type: "sequence",
            arrays: [{ expr: "queue" }],
            vars: [
              { name: "node", expr: "node" },
              { name: "nxt", expr: "nxt" },
            ],
          },
        ],
      },
      {
        id: "fewest-moves",
        code: py`
          from collections import deque


          def fewest_moves(start, target, limit):
              dist = {start: 0}
              parent = {start: None}
              queue = deque([start])
              while queue:
                  x = queue.popleft()
                  if x == target:
                      return dist[x]
                  for y in (x * 2, x - 1):
                      if 0 <= y <= limit and y not in dist:
                          dist[y] = dist[x] + 1
                          parent[y] = x
                          queue.append(y)
              return -1
        `,
        bind: [
          {
            type: "graph",
            edges: "{p: [c for c in parent if parent[c] == p] for p in parent}",
            values: "dist",
          },
          { type: "sequence", arrays: [{ expr: "queue" }], vars: [{ name: "x", expr: "x" }] },
        ],
      },
      {
        id: "union-find",
        code: py`
          def find(parent, x):
              if parent[x] != x:
                  parent[x] = find(parent, parent[x])
              return parent[x]


          def count_networks(n, cables):
              parent = list(range(n))
              networks = n
              for a, b in cables:
                  ra, rb = find(parent, a), find(parent, b)
                  if ra != rb:
                      parent[ra] = rb
                      networks -= 1
              return networks
        `,
        bind: [
          {
            type: "graph",
            edges: "{i: ([p] if p != i else []) for i, p in enumerate(parent)}",
          },
          {
            type: "sequence",
            arrays: [
              {
                expr: "parent",
                pointers: [
                  { name: "x", expr: "x" },
                  { name: "a", expr: "a" },
                  { name: "b", expr: "b" },
                ],
              },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "Breadth-first search from a",
        program: "bfs",
        setup: py`
          adj = {
              "a": ["b", "c"],
              "b": ["a", "d"],
              "c": ["a", "d"],
              "d": ["b", "c", "e"],
              "e": ["d"],
              "f": [],
          }
        `,
        call: 'bfs(adj, "a")',
        lines: "selected",
        steps: [
          {
            line: 6,
            caption: "Give a distance 0 and put it in the queue.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "b",
                  },
                  {
                    id: "c",
                  },
                  {
                    id: "d",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["a"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: null,
                  },
                  {
                    name: "nxt",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Take a from the front of the queue.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "b",
                  },
                  {
                    id: "c",
                  },
                  {
                    id: "d",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "a",
                  },
                  {
                    name: "nxt",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Follow the edge a-b. b has no distance yet, so it is new.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "b",
                  },
                  {
                    id: "c",
                  },
                  {
                    id: "d",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "a",
                  },
                  {
                    name: "nxt",
                    value: "b",
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Give b distance 1 and add it to the back of the queue.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "c",
                  },
                  {
                    id: "d",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["b"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "a",
                  },
                  {
                    name: "nxt",
                    value: "b",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Follow the edge a-c. c has no distance yet, so it is new.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "c",
                  },
                  {
                    id: "d",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["b"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "a",
                  },
                  {
                    name: "nxt",
                    value: "c",
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Give c distance 1 and add it to the back of the queue.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "d",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["b", "c"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "a",
                  },
                  {
                    name: "nxt",
                    value: "c",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Take b from the front of the queue.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "d",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["c"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "b",
                  },
                  {
                    name: "nxt",
                    value: "c",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Follow the edge b-a. a already has a distance, so skip it.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "d",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["c"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "b",
                  },
                  {
                    name: "nxt",
                    value: "a",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Follow the edge b-d. d has no distance yet, so it is new.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "d",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["c"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "b",
                  },
                  {
                    name: "nxt",
                    value: "d",
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Give d distance 2 and add it to the back of the queue.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "d",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["c", "d"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "b",
                  },
                  {
                    name: "nxt",
                    value: "d",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Take c from the front of the queue.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "d",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["d"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "c",
                  },
                  {
                    name: "nxt",
                    value: "d",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Follow the edge c-a. a already has a distance, so skip it.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "d",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["d"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "c",
                  },
                  {
                    name: "nxt",
                    value: "a",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Follow the edge c-d. b already gave d a distance, so d is not queued twice.",
            ask: {
              kind: "choice",
              prompt: "c's neighbour d: is it new?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "nxt in dist",
                expected: "True",
              },
            },
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "d",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["d"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "c",
                  },
                  {
                    name: "nxt",
                    value: "d",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Take d from the front of the queue.",
            ask: {
              kind: "value",
              prompt: "Which node comes off the queue now?",
              answer: "d",
              check: {
                expr: "node",
                expected: "'d'",
              },
            },
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "d",
                  },
                  {
                    name: "nxt",
                    value: "d",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Follow the edge d-b. b already has a distance, so skip it.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "d",
                  },
                  {
                    name: "nxt",
                    value: "b",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Follow the edge d-c. c already has a distance, so skip it.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "d",
                  },
                  {
                    name: "nxt",
                    value: "c",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Follow the edge d-e. e has no distance yet, so it is new.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "e",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "d",
                  },
                  {
                    name: "nxt",
                    value: "e",
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Give e distance 3 and add it to the back of the queue.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "e",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: ["e"],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "d",
                  },
                  {
                    name: "nxt",
                    value: "e",
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Take e from the front of the queue.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "e",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "e",
                  },
                  {
                    name: "nxt",
                    value: "e",
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Follow the edge e-d. d already has a distance, so skip it.",
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "e",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "e",
                  },
                  {
                    name: "nxt",
                    value: "d",
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "The queue is empty, so return the distances. f was never reached.",
            ask: {
              kind: "value",
              prompt: "What distance does e end with?",
              answer: "3",
              check: {
                expr: "dist['e']",
                expected: "3",
              },
            },
            returns: [
              ["a", 0],
              ["b", 1],
              ["c", 1],
              ["d", 2],
              ["e", 3],
            ],
            views: [
              {
                type: "graph",
                directed: false,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "e",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "f",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "a",
                    to: "c",
                  },
                  {
                    from: "b",
                    to: "d",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "node",
                    value: "e",
                  },
                  {
                    name: "nxt",
                    value: "d",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Fewest moves from 2 to 7 by doubling or subtracting 1",
        program: "fewest-moves",
        call: "fewest_moves(2, 7, 16)",
        lines: "selected",
        steps: [
          {
            line: 7,
            caption: "Start from 2 with distance 0. No graph exists yet.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "active",
                  },
                ],
                edges: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [2],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: null,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Take 2 off the queue. Its moves lead to 4 and 1.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "active",
                  },
                ],
                edges: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "4 is new: give it distance 1, record 2 as its parent, and queue it.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [4],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "1 is new: give it distance 1, record 2 as its parent, and queue it.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [4, 1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 2,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Take 4 off the queue. Its moves lead to 8 and 3.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [1],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "8 is new: give it distance 2, record 4 as its parent, and queue it.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [1, 8],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "3 is new: give it distance 2, record 4 as its parent, and queue it.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [1, 8, 3],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 4,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Take 1 off the queue. Its moves lead to 2 and 0. 2 is already known.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [8, 3],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "0 is new: give it distance 2, record 1 as its parent, and queue it.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "0",
                    value: 2,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "1",
                    to: "0",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [8, 3, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 1,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Take 8 off the queue. Its moves lead to 16 and 7.",
            ask: {
              kind: "value",
              prompt: "Which two states can 8 move to?",
              answer: "16 and 7",
              check: {
                expr: "(x * 2, x - 1)",
                expected: "(16, 7)",
              },
            },
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "0",
                    value: 2,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "1",
                    to: "0",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [3, 0],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 8,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "16 is new: give it distance 3, record 8 as its parent, and queue it.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "0",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "16",
                    value: 3,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "1",
                    to: "0",
                  },
                  {
                    from: "8",
                    to: "16",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [3, 0, 16],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 8,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "7 is new: give it distance 3, record 8 as its parent, and queue it.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "0",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "16",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "7",
                    value: 3,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "1",
                    to: "0",
                  },
                  {
                    from: "8",
                    to: "16",
                  },
                  {
                    from: "8",
                    to: "7",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [3, 0, 16, 7],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 8,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Take 3 off the queue. Its moves lead to 6 and 2. 2 is already known.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "0",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "16",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "7",
                    value: 3,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "1",
                    to: "0",
                  },
                  {
                    from: "8",
                    to: "16",
                  },
                  {
                    from: "8",
                    to: "7",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [0, 16, 7],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "6 is new: give it distance 3, record 3 as its parent, and queue it.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "0",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "16",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "7",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "6",
                    value: 3,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "1",
                    to: "0",
                  },
                  {
                    from: "8",
                    to: "16",
                  },
                  {
                    from: "8",
                    to: "7",
                  },
                  {
                    from: "3",
                    to: "6",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [0, 16, 7, 6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 3,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption:
              "Take 0 off the queue. Its moves lead to 0 and -1. 0 is already known and -1 is below 0.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "0",
                    value: 2,
                    mark: "active",
                  },
                  {
                    id: "16",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "7",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "6",
                    value: 3,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "1",
                    to: "0",
                  },
                  {
                    from: "8",
                    to: "16",
                  },
                  {
                    from: "8",
                    to: "7",
                  },
                  {
                    from: "3",
                    to: "6",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [16, 7, 6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 0,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Take 16 off the queue. Its moves lead to 32 and 15. 32 is past the limit.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "0",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "16",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "7",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "6",
                    value: 3,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "1",
                    to: "0",
                  },
                  {
                    from: "8",
                    to: "16",
                  },
                  {
                    from: "8",
                    to: "7",
                  },
                  {
                    from: "3",
                    to: "6",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [7, 6],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 16,
                  },
                ],
              },
            ],
          },
          {
            line: 16,
            caption: "15 is new: give it distance 4, record 16 as its parent, and queue it.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "0",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "16",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "7",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "6",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "15",
                    value: 4,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "1",
                    to: "0",
                  },
                  {
                    from: "8",
                    to: "16",
                  },
                  {
                    from: "8",
                    to: "7",
                  },
                  {
                    from: "3",
                    to: "6",
                  },
                  {
                    from: "16",
                    to: "15",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [7, 6, 15],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 16,
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Take 7 off the queue.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "0",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "16",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "7",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "6",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "15",
                    value: 4,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "1",
                    to: "0",
                  },
                  {
                    from: "8",
                    to: "16",
                  },
                  {
                    from: "8",
                    to: "7",
                  },
                  {
                    from: "3",
                    to: "6",
                  },
                  {
                    from: "16",
                    to: "15",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [6, 15],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 7,
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "7 is the target, so return its distance, 3: 2 to 4 to 8 to 7.",
            ask: {
              kind: "value",
              prompt: "What does the function return?",
              answer: "3",
              check: {
                expr: "returning",
                expected: "3",
              },
            },
            returns: 3,
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "2",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "4",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "1",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "8",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "3",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "0",
                    value: 2,
                    mark: "done",
                  },
                  {
                    id: "16",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "7",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "6",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "15",
                    value: 4,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "2",
                    to: "4",
                  },
                  {
                    from: "2",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "8",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "1",
                    to: "0",
                  },
                  {
                    from: "8",
                    to: "16",
                  },
                  {
                    from: "8",
                    to: "7",
                  },
                  {
                    from: "3",
                    to: "6",
                  },
                  {
                    from: "16",
                    to: "15",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "queue",
                    cells: [6, 15],
                    pointers: [],
                  },
                ],
                vars: [
                  {
                    name: "x",
                    value: 7,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "Counting networks as five cables arrive",
        program: "union-find",
        call: "count_networks(6, [(5, 4), (4, 3), (5, 1), (3, 1), (0, 2)])",
        lines: "selected",
        steps: [
          {
            line: 8,
            caption: "Each machine starts as its own root: six networks.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [0, 1, 2, 3, 4, 5],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                      {
                        name: "a",
                        index: null,
                      },
                      {
                        name: "b",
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
            caption: "Cable (5, 4): the roots are 5 and 4.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [0, 1, 2, 3, 4, 5],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                      {
                        name: "a",
                        index: 5,
                      },
                      {
                        name: "b",
                        index: 4,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "They differ, so hang root 5 under root 4. Five networks.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [
                  {
                    from: "5",
                    to: "4",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [0, 1, 2, 3, 4, 4],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                      {
                        name: "a",
                        index: 5,
                      },
                      {
                        name: "b",
                        index: 4,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 11,
            caption: "Cable (4, 3): the roots are 4 and 3.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [
                  {
                    from: "5",
                    to: "4",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [0, 1, 2, 3, 4, 4],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                      {
                        name: "a",
                        index: 4,
                      },
                      {
                        name: "b",
                        index: 3,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Hang root 4 under root 3. Four networks.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "5",
                    to: "4",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [0, 1, 2, 3, 3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                      {
                        name: "a",
                        index: 4,
                      },
                      {
                        name: "b",
                        index: 3,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "count_networks",
                line: 11,
              },
              {
                function: "find",
                line: 3,
              },
              {
                function: "find",
                line: 3,
              },
            ],
            caption: "Cable (5, 1): find(5) walks 5, 4, 3, and 4 already points at the root 3.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "5",
                    to: "4",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [0, 1, 2, 3, 3, 4],
                    pointers: [
                      {
                        name: "x",
                        index: 4,
                      },
                      {
                        name: "a",
                        index: null,
                      },
                      {
                        name: "b",
                        index: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "count_networks",
                line: 11,
              },
              {
                function: "find",
                line: 3,
              },
            ],
            caption: "Path compression: 5 now points straight at the root 3.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "5",
                    to: "3",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [0, 1, 2, 3, 3, 3],
                    pointers: [
                      {
                        name: "x",
                        index: 5,
                      },
                      {
                        name: "a",
                        index: null,
                      },
                      {
                        name: "b",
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
            caption: "The roots of 5 and 1 are 3 and 1.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "5",
                    to: "3",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [0, 1, 2, 3, 3, 3],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                      {
                        name: "a",
                        index: 5,
                      },
                      {
                        name: "b",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Hang root 3 under root 1. Three networks.",
            ask: {
              kind: "value",
              prompt: "How many networks are left after this cable?",
              answer: "3",
              check: {
                expr: "networks - 1",
                expected: "3",
              },
            },
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [
                  {
                    from: "3",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "5",
                    to: "3",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [0, 1, 2, 1, 3, 3],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                      {
                        name: "a",
                        index: 5,
                      },
                      {
                        name: "b",
                        index: 1,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 3,
            stack: [
              {
                function: "count_networks",
                line: 11,
              },
              {
                function: "find",
                line: 3,
              },
            ],
            caption: "Cable (3, 1): find(3) walks to 1, and 3 already points there.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [
                  {
                    from: "3",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "5",
                    to: "3",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [0, 1, 2, 1, 3, 3],
                    pointers: [
                      {
                        name: "x",
                        index: 3,
                      },
                      {
                        name: "a",
                        index: null,
                      },
                      {
                        name: "b",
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
            caption:
              "Both ends have the root 1, so this cable joins machines that were already connected. The count stays at 3.",
            ask: {
              kind: "choice",
              prompt: "Does this cable change the number of networks?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "ra == rb",
                expected: "True",
              },
            },
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [
                  {
                    from: "3",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "5",
                    to: "3",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [0, 1, 2, 1, 3, 3],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                      {
                        name: "a",
                        index: 3,
                      },
                      {
                        name: "b",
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
            caption: "Cable (0, 2): the roots are 0 and 2.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [
                  {
                    from: "3",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "5",
                    to: "3",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [0, 1, 2, 1, 3, 3],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                      {
                        name: "a",
                        index: 0,
                      },
                      {
                        name: "b",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "Hang root 0 under root 2. Two networks.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [
                  {
                    from: "0",
                    to: "2",
                  },
                  {
                    from: "3",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "5",
                    to: "3",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [2, 1, 2, 1, 3, 3],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                      {
                        name: "a",
                        index: 0,
                      },
                      {
                        name: "b",
                        index: 2,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "Return 2: the networks are {0, 2} and {1, 3, 4, 5}.",
            returns: 2,
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "0",
                  },
                  {
                    id: "2",
                  },
                  {
                    id: "1",
                  },
                  {
                    id: "3",
                  },
                  {
                    id: "4",
                  },
                  {
                    id: "5",
                  },
                ],
                edges: [
                  {
                    from: "0",
                    to: "2",
                  },
                  {
                    from: "3",
                    to: "1",
                  },
                  {
                    from: "4",
                    to: "3",
                  },
                  {
                    from: "5",
                    to: "3",
                  },
                ],
              },
              {
                type: "sequence",
                arrays: [
                  {
                    name: "parent",
                    cells: [2, 1, 2, 1, 3, 3],
                    pointers: [
                      {
                        name: "x",
                        index: null,
                      },
                      {
                        name: "a",
                        index: 0,
                      },
                      {
                        name: "b",
                        index: 2,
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
      number: 133,
      title: "Clone Graph",
      url: "https://leetcode.com/problems/clone-graph/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "A traversal with a dictionary from each old node to its copy.",
    },
    {
      order: 2,
      number: 433,
      title: "Minimum Genetic Mutation",
      url: "https://leetcode.com/problems/minimum-genetic-mutation/",
      difficulty: "medium",
      lists: ["TI"],
      reason: "A graph whose nodes are strings and whose edges are generated on the fly.",
    },
    {
      order: 3,
      number: 684,
      title: "Redundant Connection",
      url: "https://leetcode.com/problems/redundant-connection/",
      difficulty: "medium",
      lists: ["NC"],
      reason:
        "Edges arriving one at a time, where union-find finds the first edge that closes a cycle.",
    },
  ],

  defence: [
    '"Why breadth-first search here and not depth-first search?"',
    '"What is the time and space complexity, in terms of nodes and edges?"',
    '"Where exactly do you mark a node as visited, and what happens if you move that line?"',
    '"The edges now arrive one at a time and you must answer after each one. What changes?"',
  ],
} satisfies SubconceptInput;
